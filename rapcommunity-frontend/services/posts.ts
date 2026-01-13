// 帖子相关 API
import { api } from './api';
import type { Post, CreatePostDto, Comment, CreateCommentDto, PaginatedResponse, Category } from './types';

export const postsService = {
  // 获取帖子列表
  getAll: async (params?: {
    page?: number;
    limit?: number;
    categoryId?: string;
    sort?: 'latest' | 'hot';
    search?: string;
  }): Promise<PaginatedResponse<Post>> => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.categoryId) query.set('categoryId', params.categoryId);
    if (params?.sort) query.set('sort', params.sort);
    if (params?.search) query.set('search', params.search);
    return api.get<PaginatedResponse<Post>>(`/posts?${query.toString()}`);
  },

  // 获取帖子详情
  getById: async (id: string): Promise<Post> => {
    return api.get<Post>(`/posts/${id}`);
  },

  // 创建帖子
  create: async (data: CreatePostDto): Promise<Post> => {
    return api.post<Post>('/posts', data);
  },

  // 更新帖子
  update: async (id: string, data: Partial<CreatePostDto>): Promise<Post> => {
    return api.patch<Post>(`/posts/${id}`, data);
  },

  // 删除帖子
  delete: async (id: string): Promise<void> => {
    await api.delete(`/posts/${id}`);
  },

  // 点赞帖子
  like: async (id: string): Promise<void> => {
    await api.post(`/posts/${id}/like`);
  },

  // 取消点赞
  unlike: async (id: string): Promise<void> => {
    await api.delete(`/posts/${id}/like`);
  },

  // 收藏帖子
  favorite: async (id: string): Promise<void> => {
    await api.post(`/posts/${id}/favorite`);
  },

  // 取消收藏
  unfavorite: async (id: string): Promise<void> => {
    await api.delete(`/posts/${id}/favorite`);
  },

  // 获取帖子评论
  getComments: async (postId: string, params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Comment>> => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    return api.get<PaginatedResponse<Comment>>(`/posts/${postId}/comments?${query.toString()}`);
  },

  // 发表评论
  createComment: async (postId: string, data: CreateCommentDto): Promise<Comment> => {
    return api.post<Comment>(`/posts/${postId}/comments`, data);
  },
};

// 分类相关
export const categoriesService = {
  // 获取所有分类
  getAll: async (): Promise<Category[]> => {
    return api.get<Category[]>('/categories');
  },
};
