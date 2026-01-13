// 发现/搜索相关 API
import { api } from './api';
import type { User, Track, SearchResult } from './types';

export const discoveryService = {
  // 热门音乐人
  getTrendingArtists: async (limit?: number): Promise<User[]> => {
    const query = limit ? `?limit=${limit}` : '';
    return api.get<User[]>(`/discovery/trending-artists${query}`);
  },

  // 热门作品
  getTrendingTracks: async (limit?: number): Promise<Track[]> => {
    const query = limit ? `?limit=${limit}` : '';
    return api.get<Track[]>(`/discovery/trending-tracks${query}`);
  },

  // 最新内容
  getLatest: async (params?: {
    type?: 'all' | 'posts' | 'tracks';
    limit?: number;
  }): Promise<{ posts: unknown[]; tracks: Track[] }> => {
    const query = new URLSearchParams();
    if (params?.type) query.set('type', params.type);
    if (params?.limit) query.set('limit', String(params.limit));
    return api.get(`/discovery/latest?${query.toString()}`);
  },

  // 推荐内容
  getRecommended: async (): Promise<{ posts: unknown[]; tracks: Track[]; users: User[] }> => {
    return api.get('/discovery/recommended');
  },

  // 全局搜索
  search: async (params: {
    q: string;
    type?: 'all' | 'users' | 'posts' | 'tracks';
    page?: number;
    limit?: number;
  }): Promise<SearchResult> => {
    const query = new URLSearchParams();
    query.set('q', params.q);
    if (params.type) query.set('type', params.type);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    return api.get<SearchResult>(`/search?${query.toString()}`);
  },

  // 搜索建议
  getSearchSuggestions: async (q: string): Promise<string[]> => {
    return api.get<string[]>(`/search/suggestions?q=${encodeURIComponent(q)}`);
  },

  // 热门搜索词
  getHotKeywords: async (): Promise<string[]> => {
    return api.get<string[]>('/search/hot');
  },
};
