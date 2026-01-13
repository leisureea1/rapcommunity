// 用户相关 API
import { api } from './api';
import type { User, Post, Track, PaginatedResponse } from './types';

export const usersService = {
  // 获取当前用户信息
  getMe: async (): Promise<User> => {
    return api.get<User>('/users/me');
  },

  // 更新当前用户信息
  updateMe: async (data: {
    nickname?: string;
    avatar?: string;
    bio?: string;
    location?: string;
  }): Promise<User> => {
    return api.patch<User>('/users/me', data);
  },

  // 更新身份标签
  updateIdentities: async (identities: string[]): Promise<User> => {
    return api.patch<User>('/users/me/identities', { identities });
  },

  // 获取用户列表/搜索
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
  }): Promise<PaginatedResponse<User>> => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.search) query.set('search', params.search);
    if (params?.role) query.set('role', params.role);
    return api.get<PaginatedResponse<User>>(`/users?${query.toString()}`);
  },

  // 获取用户公开信息
  getById: async (id: string): Promise<User> => {
    return api.get<User>(`/users/${id}`);
  },

  // 获取用户帖子
  getUserPosts: async (userId: string, params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Post>> => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    return api.get<PaginatedResponse<Post>>(`/users/${userId}/posts?${query.toString()}`);
  },

  // 获取用户作品
  getUserTracks: async (userId: string, params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Track>> => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    return api.get<PaginatedResponse<Track>>(`/users/${userId}/tracks?${query.toString()}`);
  },

  // 获取用户收藏
  getUserFavorites: async (userId: string, params?: {
    page?: number;
    limit?: number;
    type?: 'post' | 'track';
  }): Promise<PaginatedResponse<Post | Track>> => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.type) query.set('type', params.type);
    return api.get<PaginatedResponse<Post | Track>>(`/users/${userId}/favorites?${query.toString()}`);
  },

  // 获取粉丝列表
  getFollowers: async (userId: string, params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<User>> => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    return api.get<PaginatedResponse<User>>(`/users/${userId}/followers?${query.toString()}`);
  },

  // 获取关注列表
  getFollowing: async (userId: string, params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<User>> => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    return api.get<PaginatedResponse<User>>(`/users/${userId}/following?${query.toString()}`);
  },

  // 关注用户
  follow: async (userId: string): Promise<void> => {
    await api.post(`/users/${userId}/follow`);
  },

  // 取消关注
  unfollow: async (userId: string): Promise<void> => {
    await api.delete(`/users/${userId}/follow`);
  },

  // 检查是否已关注
  checkFollow: async (userId: string): Promise<{ isFollowing: boolean }> => {
    return api.get<{ isFollowing: boolean }>(`/users/${userId}/follow/check`);
  },

  // 屏蔽用户
  block: async (userId: string): Promise<void> => {
    await api.post(`/users/${userId}/block`);
  },

  // 取消屏蔽
  unblock: async (userId: string): Promise<void> => {
    await api.delete(`/users/${userId}/block`);
  },

  // 获取屏蔽列表
  getBlocks: async (): Promise<User[]> => {
    return api.get<User[]>('/users/me/blocks');
  },
};
