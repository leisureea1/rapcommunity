import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/auth';
import type { User, LoginDto, RegisterDto } from '../services/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginDto) => Promise<void>;
  register: (data: RegisterDto) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const userData = await authService.getMe();
      setUser(transformUser(userData));
    } catch (error) {
      console.error('Failed to refresh user:', error);
      // 只有在 token 无效时才清除用户状态
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // 转换后端用户数据为前端格式
  const transformUser = (userData: any): User => ({
    ...userData,
    nickname: userData.nickname ?? userData.displayName ?? userData.username,
    followersCount: userData.followersCount ?? userData.followerCount ?? 0,
    followingCount: userData.followingCount ?? 0,
    status: userData.status ?? 'active',
    identities: userData.identities ?? [],
    tracksCount: userData.tracksCount ?? 0,
    postsCount: userData.postsCount ?? 0,
  });

  const login = async (data: LoginDto) => {
    const response = await authService.login(data);
    setUser(transformUser(response.user));
  };

  const register = async (data: RegisterDto) => {
    const response = await authService.register(data);
    setUser(transformUser(response.user));
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
