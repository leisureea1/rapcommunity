// 管理后台相关 API
import { api } from './api';
import type { User, Post, Track, Comment, Report, PaginatedResponse, DashboardStats } from './types';

export const adminService = {
  // 获取统计概览
  getDashboardStats: async (): Promise<DashboardStats> => {
    return api.get<DashboardStats>('/admin/dashboard/stats');
  },

  // 用户管理
  users: {
    // 获取用户列表
    getAll: async (params?: {
      page?: number;
      limit?: number;
      search?: string;
      role?: string;
      status?: string;
    }): Promise<PaginatedResponse<User>> => {
      const query = new URLSearchParams();
      if (params?.page) query.set('page', String(params.page));
      if (params?.limit) query.set('limit', String(params.limit));
      if (params?.search) query.set('search', params.search);
      if (params?.role) query.set('role', params.role);
      if (params?.status) query.set('status', params.status);
      return api.get<PaginatedResponse<User>>(`/admin/users?${query.toString()}`);
    },

    // 修改用户角色
    updateRole: async (userId: string, role: string): Promise<void> => {
      await api.patch(`/admin/users/${userId}/role`, { role });
    },

    // 封禁用户
    ban: async (userId: string, reason?: string): Promise<void> => {
      await api.post(`/admin/users/${userId}/ban`, { reason });
    },

    // 解封用户
    unban: async (userId: string): Promise<void> => {
      await api.post(`/admin/users/${userId}/unban`);
    },

    // 设置/取消官方认证
    setVerified: async (userId: string, verified: boolean): Promise<void> => {
      await api.patch(`/admin/users/${userId}/verify`, { verified });
    },
  },

  // 帖子管理
  posts: {
    // 获取帖子列表
    getAll: async (params?: {
      page?: number;
      limit?: number;
      search?: string;
      status?: string;
    }): Promise<PaginatedResponse<Post>> => {
      const query = new URLSearchParams();
      if (params?.page) query.set('page', String(params.page));
      if (params?.limit) query.set('limit', String(params.limit));
      if (params?.search) query.set('search', params.search);
      if (params?.status) query.set('status', params.status);
      return api.get<PaginatedResponse<Post>>(`/admin/posts?${query.toString()}`);
    },

    // 修改帖子状态
    updateStatus: async (postId: string, status: string): Promise<void> => {
      await api.patch(`/admin/posts/${postId}/status`, { status });
    },

    // 置顶/取消置顶
    setPinned: async (postId: string, pinned: boolean): Promise<void> => {
      await api.patch(`/admin/posts/${postId}/pin`, { pinned });
    },

    // 设为精华/取消精华
    setFeatured: async (postId: string, featured: boolean): Promise<void> => {
      await api.patch(`/admin/posts/${postId}/feature`, { featured });
    },

    // 删除帖子
    delete: async (postId: string): Promise<void> => {
      await api.delete(`/admin/posts/${postId}`);
    },
  },

  // 作品管理
  tracks: {
    // 获取作品列表
    getAll: async (params?: {
      page?: number;
      limit?: number;
      search?: string;
      status?: string;
    }): Promise<PaginatedResponse<Track>> => {
      const query = new URLSearchParams();
      if (params?.page) query.set('page', String(params.page));
      if (params?.limit) query.set('limit', String(params.limit));
      if (params?.search) query.set('search', params.search);
      if (params?.status) query.set('status', params.status);
      return api.get<PaginatedResponse<Track>>(`/admin/tracks?${query.toString()}`);
    },

    // 推荐/取消推荐
    setRecommended: async (trackId: string, recommended: boolean): Promise<void> => {
      await api.patch(`/admin/tracks/${trackId}/recommend`, { recommended });
    },

    // 删除作品
    delete: async (trackId: string): Promise<void> => {
      await api.delete(`/admin/tracks/${trackId}`);
    },
  },

  // 评论管理
  comments: {
    // 获取评论列表
    getAll: async (params?: {
      page?: number;
      limit?: number;
      search?: string;
    }): Promise<PaginatedResponse<Comment>> => {
      const query = new URLSearchParams();
      if (params?.page) query.set('page', String(params.page));
      if (params?.limit) query.set('limit', String(params.limit));
      if (params?.search) query.set('search', params.search);
      return api.get<PaginatedResponse<Comment>>(`/admin/comments?${query.toString()}`);
    },

    // 删除评论
    delete: async (commentId: string): Promise<void> => {
      await api.delete(`/admin/comments/${commentId}`);
    },
  },

  // 举报管理
  reports: {
    // 获取举报列表
    getAll: async (params?: {
      page?: number;
      limit?: number;
      status?: string;
      targetType?: string;
    }): Promise<PaginatedResponse<Report>> => {
      const query = new URLSearchParams();
      if (params?.page) query.set('page', String(params.page));
      if (params?.limit) query.set('limit', String(params.limit));
      if (params?.status) query.set('status', params.status);
      if (params?.targetType) query.set('targetType', params.targetType);
      return api.get<PaginatedResponse<Report>>(`/admin/reports?${query.toString()}`);
    },

    // 处理举报
    handle: async (reportId: string, data: { action: string; note?: string }): Promise<void> => {
      await api.patch(`/admin/reports/${reportId}`, data);
    },

    // 忽略举报
    ignore: async (reportId: string): Promise<void> => {
      await api.patch(`/admin/reports/${reportId}/ignore`);
    },
  },
};
