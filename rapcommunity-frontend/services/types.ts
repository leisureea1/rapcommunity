// API 类型定义

// 用户相关
export interface User {
  id: string;
  username: string;
  nickname: string;
  avatar?: string;
  bio?: string;
  location?: string;
  role: 'user' | 'moderator' | 'admin';
  status: 'active' | 'banned';
  isVerified: boolean;
  identities: string[];
  followersCount: number;
  followingCount: number;
  tracksCount: number;
  postsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface LoginDto {
  account: string; // 邮箱或手机号
  password: string;
}

export interface RegisterDto {
  username: string;
  password: string;
  email?: string;
  phone?: string;
  code?: string; // 验证码
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

// 帖子相关
export interface Post {
  id: string;
  title: string;
  content: string;
  images?: string[];
  audioUrl?: string;
  videoUrl?: string;
  categoryId?: string;
  category?: Category;
  author: User;
  authorId: string;
  likesCount: number;
  commentsCount: number;
  viewsCount: number;
  isPinned: boolean;
  isFeatured: boolean;
  isLiked?: boolean;
  isFavorited?: boolean;
  status: 'active' | 'hidden' | 'deleted';
  createdAt: string;
  updatedAt: string;
}

export interface CreatePostDto {
  title: string;
  content: string;
  categoryId?: string;
  images?: string[];
  audioUrl?: string;
  videoUrl?: string;
}

// 作品相关
export interface Track {
  id: string;
  title: string;
  description?: string;
  coverUrl?: string;
  audioUrl: string;
  videoUrl?: string;
  duration?: number;
  bpm?: number;
  genre?: string;
  tags: string[];
  lyrics?: string;
  author: User;
  authorId: string;
  playsCount: number;
  likesCount: number;
  commentsCount: number;
  favoritesCount: number;
  isRecommended: boolean;
  isLiked?: boolean;
  isFavorited?: boolean;
  status: 'active' | 'hidden' | 'deleted';
  createdAt: string;
  updatedAt: string;
}

export interface CreateTrackDto {
  title: string;
  description?: string;
  coverUrl?: string;
  audioUrl: string;
  videoUrl?: string;
  duration?: number;
  bpm?: number;
  genre?: string;
  tags?: string[];
  lyrics?: string;
}

// 评论相关
export interface Comment {
  id: string;
  content: string;
  author: User;
  authorId: string;
  postId?: string;
  trackId?: string;
  parentId?: string;
  likesCount: number;
  repliesCount: number;
  isLiked?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentDto {
  content: string;
  postId?: string;
  trackId?: string;
  parentId?: string;
}

// 分类
export interface Category {
  id: string;
  name: string;
  icon?: string;
  description?: string;
  postsCount: number;
}

// 私信相关
export interface Conversation {
  id: string;
  participants: User[];
  lastMessage?: Message;
  unreadCount: number;
  updatedAt: string;
}

export interface Message {
  id: string;
  content: string;
  type: 'text' | 'image' | 'audio';
  sender: User;
  senderId: string;
  conversationId: string;
  isRead: boolean;
  isRecalled: boolean;
  createdAt: string;
}

// 通知
export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'mention' | 'system';
  content: string;
  fromUser?: User;
  targetType?: 'post' | 'track' | 'comment';
  targetId?: string;
  isRead: boolean;
  createdAt: string;
}

// 举报
export interface Report {
  id: string;
  reason: string;
  description?: string;
  targetType: 'user' | 'post' | 'track' | 'comment';
  targetId: string;
  reporter: User;
  status: 'pending' | 'resolved' | 'ignored';
  createdAt: string;
  resolvedAt?: string;
}

// 分页响应
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// 搜索结果
export interface SearchResult {
  users: User[];
  posts: Post[];
  tracks: Track[];
}

// 统计数据
export interface DashboardStats {
  users: { total: number; today: number };
  posts: { total: number; today: number };
  tracks: { total: number; today: number };
  pendingReports: number;
}
