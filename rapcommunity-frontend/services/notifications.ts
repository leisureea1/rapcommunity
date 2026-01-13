// 通知相关 API
import { api } from './api';
import type { Notification, PaginatedResponse } from './types';

export const notificationsService = {
  // 获取通知列表
  getAll: async (params?: {
    page?: number;
    limit?: number;
    type?: string;
  }): Promise<PaginatedResponse<Notification>> => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.type) query.set('type', params.type);
    return api.get<PaginatedResponse<Notification>>(`/notifications?${query.toString()}`);
  },

  // 获取未读数量
  getUnreadCount: async (): Promise<{ count: number }> => {
    return api.get<{ count: number }>('/notifications/unread-count');
  },

  // 标记单条已读
  markAsRead: async (id: string): Promise<void> => {
    await api.patch(`/notifications/${id}/read`);
  },

  // 全部标记已读
  markAllAsRead: async (): Promise<void> => {
    await api.patch('/notifications/read-all');
  },

  // 删除通知
  delete: async (id: string): Promise<void> => {
    await api.delete(`/notifications/${id}`);
  },

  // 清空所有通知
  clearAll: async (): Promise<void> => {
    await api.delete('/notifications');
  },
};
