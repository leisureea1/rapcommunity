// 私信相关 API
import { api } from './api';
import type { Conversation, Message, PaginatedResponse } from './types';

export const messagesService = {
  // 获取会话列表
  getConversations: async (params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Conversation>> => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    return api.get<PaginatedResponse<Conversation>>(`/conversations?${query.toString()}`);
  },

  // 创建/获取会话
  createConversation: async (userId: string): Promise<Conversation> => {
    return api.post<Conversation>('/conversations', { userId });
  },

  // 获取未读消息数
  getUnreadCount: async (): Promise<{ count: number }> => {
    return api.get<{ count: number }>('/conversations/unread');
  },

  // 获取会话详情
  getConversation: async (id: string): Promise<Conversation> => {
    return api.get<Conversation>(`/conversations/${id}`);
  },

  // 删除会话
  deleteConversation: async (id: string): Promise<void> => {
    await api.delete(`/conversations/${id}`);
  },

  // 获取历史消息
  getMessages: async (conversationId: string, params?: {
    cursor?: string;
    limit?: number;
  }): Promise<{ data: Message[]; nextCursor?: string }> => {
    const query = new URLSearchParams();
    if (params?.cursor) query.set('cursor', params.cursor);
    if (params?.limit) query.set('limit', String(params.limit));
    return api.get(`/conversations/${conversationId}/messages?${query.toString()}`);
  },

  // 发送消息
  sendMessage: async (conversationId: string, data: {
    content: string;
    type?: 'text' | 'image' | 'audio';
  }): Promise<Message> => {
    return api.post<Message>(`/conversations/${conversationId}/messages`, {
      content: data.content,
      messageType: data.type || 'text',
    });
  },

  // 标记会话已读
  markAsRead: async (conversationId: string): Promise<void> => {
    await api.patch(`/conversations/${conversationId}/read`);
  },

  // 撤回消息
  recallMessage: async (conversationId: string, messageId: string): Promise<void> => {
    await api.post(`/conversations/${conversationId}/messages/${messageId}/recall`);
  },
};
