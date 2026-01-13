// 认证相关 API
import { api, setTokens, clearTokens } from './api';
import type { AuthResponse, LoginDto, RegisterDto, User } from './types';

export const authService = {
  // 登录
  login: async (data: LoginDto): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data);
    setTokens(response.accessToken, response.refreshToken);
    return response;
  },

  // 注册
  register: async (data: RegisterDto): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data);
    setTokens(response.accessToken, response.refreshToken);
    return response;
  },

  // 退出登录
  logout: async (): Promise<void> => {
    try {
      await api.post('/auth/logout');
    } finally {
      clearTokens();
    }
  },

  // 获取当前用户信息
  getMe: async (): Promise<User> => {
    return api.get<User>('/auth/me');
  },

  // 发送验证码
  sendCode: async (data: { type: 'email' | 'phone'; target: string; purpose: string }): Promise<void> => {
    await api.post('/auth/send-code', data);
  },

  // 忘记密码
  forgotPassword: async (data: { email?: string; phone?: string }): Promise<void> => {
    await api.post('/auth/forgot-password', data);
  },

  // 重置密码
  resetPassword: async (data: { token: string; password: string }): Promise<void> => {
    await api.post('/auth/reset-password', data);
  },

  // 修改密码
  changePassword: async (data: { oldPassword: string; newPassword: string }): Promise<void> => {
    await api.post('/auth/change-password', data);
  },

  // 检查是否已登录
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('accessToken');
  },
};
