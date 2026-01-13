// 作品相关 API
import { api } from './api';
import type { Track, CreateTrackDto, Comment, CreateCommentDto, PaginatedResponse } from './types';

export const tracksService = {
  // 获取作品列表
  getAll: async (params?: {
    page?: number;
    limit?: number;
    genre?: string;
    sort?: 'latest' | 'hot' | 'plays';
    search?: string;
  }): Promise<PaginatedResponse<Track>> => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.genre) query.set('genre', params.genre);
    if (params?.sort) query.set('sort', params.sort);
    if (params?.search) query.set('search', params.search);
    return api.get<PaginatedResponse<Track>>(`/tracks?${query.toString()}`);
  },

  // 获取推荐作品
  getRecommended: async (limit?: number): Promise<Track[]> => {
    const query = limit ? `?limit=${limit}` : '';
    return api.get<Track[]>(`/tracks/recommended${query}`);
  },

  // 获取用户作品
  getByUser: async (userId: string, params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Track>> => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    return api.get<PaginatedResponse<Track>>(`/tracks/user/${userId}?${query.toString()}`);
  },

  // 获取作品详情
  getById: async (id: string): Promise<Track> => {
    return api.get<Track>(`/tracks/${id}`);
  },

  // 创建作品
  create: async (data: CreateTrackDto): Promise<Track> => {
    return api.post<Track>('/tracks', data);
  },

  // 更新作品
  update: async (id: string, data: Partial<CreateTrackDto>): Promise<Track> => {
    return api.patch<Track>(`/tracks/${id}`, data);
  },

  // 删除作品
  delete: async (id: string): Promise<void> => {
    await api.delete(`/tracks/${id}`);
  },

  // 记录播放
  play: async (id: string): Promise<void> => {
    await api.post(`/tracks/${id}/play`);
  },

  // 点赞作品
  like: async (id: string): Promise<void> => {
    await api.post(`/tracks/${id}/like`);
  },

  // 取消点赞
  unlike: async (id: string): Promise<void> => {
    await api.delete(`/tracks/${id}/like`);
  },

  // 收藏作品
  favorite: async (id: string): Promise<void> => {
    await api.post(`/tracks/${id}/favorite`);
  },

  // 取消收藏
  unfavorite: async (id: string): Promise<void> => {
    await api.delete(`/tracks/${id}/favorite`);
  },

  // 获取作品评论
  getComments: async (trackId: string, params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Comment>> => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    return api.get<PaginatedResponse<Comment>>(`/tracks/${trackId}/comments?${query.toString()}`);
  },

  // 发表评论
  createComment: async (trackId: string, data: CreateCommentDto): Promise<Comment> => {
    return api.post<Comment>(`/tracks/${trackId}/comments`, data);
  },
};
