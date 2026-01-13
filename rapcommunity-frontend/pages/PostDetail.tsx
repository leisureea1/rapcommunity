import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { useAuth } from '../contexts/AuthContext';
import { postsService } from '../services';
import { api } from '../services/api';

interface PostData {
  id: string;
  title: string;
  content: string;
  user?: {
    id: string;
    username: string;
    displayName?: string;
    avatarUrl?: string;
    isVerified?: boolean;
  };
  category?: { id: string; name: string };
  likeCount: number;
  commentCount: number;
  viewCount: number;
  isPinned: boolean;
  isFeatured: boolean;
  createdAt: string;
}

interface CommentData {
  id: string;
  content: string;
  user?: {
    id: string;
    username: string;
    displayName?: string;
    avatarUrl?: string;
  };
  replyToUser?: {
    id: string;
    username: string;
    displayName?: string;
  };
  likeCount: number;
  isLiked?: boolean;
  createdAt: string;
  replies?: CommentData[];
  replyCount?: number;
}

export const PostDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [post, setPost] = useState<PostData | null>(null);
  const [comments, setComments] = useState<CommentData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    if (id) {
      loadPost();
      loadComments();
    }
  }, [id]);

  const loadPost = async () => {
    setIsLoading(true);
    try {
      const data = await postsService.getById(id!) as any;
      setPost(data);
      setLikeCount(data.likeCount || 0);
      setIsLiked(data.isLiked || false);
    } catch {
      setError('帖子不存在或已被删除');
    } finally {
      setIsLoading(false);
    }
  };

  const loadComments = async () => {
    try {
      const res = await api.get<{ items: CommentData[] }>(`/comments/post/${id}`);
      setComments(res.items || []);
    } catch {}
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      if (isLiked) {
        await api.delete(`/posts/${id}/like`);
        setIsLiked(false);
        setLikeCount(prev => Math.max(0, prev - 1));
      } else {
        await api.post(`/posts/${id}/like`);
        setIsLiked(true);
        setLikeCount(prev => prev + 1);
      }
    } catch (err) {
      console.error('点赞失败', err);
    }
  };

  const handleSubmitComment = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!commentText.trim()) return;

    setIsSubmitting(true);
    try {
      await api.post('/comments', {
        targetType: 'post',
        targetId: id,
        content: commentText.trim(),
      });
      setCommentText('');
      loadComments();
      if (post) {
        setPost({ ...post, commentCount: post.commentCount + 1 });
      }
    } catch (err) {
      console.error('评论失败', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCommentLike = async (commentId: string, currentlyLiked: boolean) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      if (currentlyLiked) {
        await api.delete(`/comments/${commentId}/like`);
      } else {
        await api.post(`/comments/${commentId}/like`);
      }
      setComments(prev => prev.map(c => 
        c.id === commentId 
          ? { ...c, isLiked: !currentlyLiked, likeCount: currentlyLiked ? c.likeCount - 1 : c.likeCount + 1 }
          : c
      ));
    } catch (err) {
      console.error('评论点赞失败', err);
    }
  };

  const handleReply = async (commentId: string) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!replyText.trim()) return;

    try {
      await api.post(`/comments/${commentId}/reply`, {
        content: replyText.trim(),
      });
      setReplyText('');
      setReplyingTo(null);
      loadComments();
      if (post) {
        setPost({ ...post, commentCount: post.commentCount + 1 });
      }
    } catch (err) {
      console.error('回复失败', err);
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 30) return `${days}天前`;
    return date.toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-text-secondary">
        <Icon name="error" className="text-5xl mb-4" />
        <p className="text-lg">{error || '帖子不存在'}</p>
        <button onClick={() => navigate('/forum')} className="mt-4 text-primary hover:underline">返回论坛</button>
      </div>
    );
  }

  const author = post.user;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-text-secondary hover:text-primary mb-4">
        <Icon name="arrow_back" /><span>返回</span>
      </button>

      <article className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-start gap-4">
            <img 
              src={author?.avatarUrl || 'https://via.placeholder.com/48'} 
              alt="" 
              className="w-12 h-12 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => author && navigate(`/profile/${author.id}`)}
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                {post.isPinned && <span className="bg-primary text-white text-xs px-2 py-0.5 rounded">置顶</span>}
                {post.isFeatured && <span className="text-primary text-xs border border-primary/30 px-2 py-0.5 rounded">精华</span>}
                <h1 className="text-xl font-bold text-text-main">{post.title}</h1>
              </div>
              <div className="flex items-center gap-2 mt-1 text-sm text-text-secondary">
                <span 
                  className="font-medium text-text-main hover:text-primary cursor-pointer" 
                  onClick={() => author && navigate(`/profile/${author.id}`)}
                >
                  {author?.displayName || author?.username || '匿名用户'}
                </span>
                {author?.isVerified && <Icon name="verified" className="text-blue-500" />}
                <span>·</span>
                <span>{formatTime(post.createdAt)}</span>
                {post.category && <><span>·</span><span className="text-primary">{post.category.name}</span></>}
              </div>
            </div>
          </div>
        </div>

        <div className="p-5">
          <div className="prose prose-sm max-w-none text-text-main whitespace-pre-wrap">{post.content}</div>
        </div>

        <div className="px-5 py-4 border-t border-gray-100 flex items-center gap-6">
          <button onClick={handleLike} className={`flex items-center gap-1.5 transition-colors ${isLiked ? 'text-primary' : 'text-text-secondary hover:text-primary'}`}>
            <Icon name={isLiked ? 'thumb_up' : 'thumb_up'} className="text-xl" />
            <span>{likeCount}</span>
          </button>
          <div className="flex items-center gap-1.5 text-text-secondary">
            <Icon name="chat_bubble" className="text-xl" />
            <span>{post.commentCount}</span>
          </div>
          <div className="flex items-center gap-1.5 text-text-secondary">
            <Icon name="visibility" className="text-xl" />
            <span>{post.viewCount}</span>
          </div>
        </div>
      </article>

      {/* 评论区 */}
      <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-bold text-text-main mb-4">评论 ({post.commentCount})</h3>
        
        {/* 评论输入框 */}
        <div className="flex gap-3 mb-6">
          <img src={user?.avatar || 'https://via.placeholder.com/40'} alt="" className="w-10 h-10 rounded-full" />
          <div className="flex-1">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={isAuthenticated ? "写下你的评论..." : "登录后发表评论"}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
              rows={3}
              disabled={!isAuthenticated}
            />
            <div className="flex justify-end mt-2">
              <button
                onClick={handleSubmitComment}
                disabled={isSubmitting || !commentText.trim()}
                className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium disabled:opacity-50 hover:bg-primary/90"
              >
                {isSubmitting ? '发送中...' : '发表评论'}
              </button>
            </div>
          </div>
        </div>

        {/* 评论列表 */}
        {comments.length === 0 ? (
          <div className="text-center py-8 text-text-secondary">
            <Icon name="chat" className="text-4xl mb-2" />
            <p>暂无评论，来抢沙发吧</p>
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <img 
                  src={comment.user?.avatarUrl || 'https://via.placeholder.com/40'} 
                  alt="" 
                  className="w-10 h-10 rounded-full flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => comment.user && navigate(`/profile/${comment.user.id}`)}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-sm">
                    <span 
                      className="font-medium text-text-main hover:text-primary cursor-pointer"
                      onClick={() => comment.user && navigate(`/profile/${comment.user.id}`)}
                    >
                      {comment.user?.displayName || comment.user?.username}
                    </span>
                    <span className="text-text-secondary text-xs">{formatTime(comment.createdAt)}</span>
                  </div>
                  <p className="text-text-main mt-1">{comment.content}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-text-secondary">
                    <button 
                      onClick={() => handleCommentLike(comment.id, comment.isLiked || false)}
                      className={`flex items-center gap-1 hover:text-primary ${comment.isLiked ? 'text-primary' : ''}`}
                    >
                      <Icon name="thumb_up" className="text-sm" />
                      <span>{comment.likeCount || 0}</span>
                    </button>
                    <button 
                      onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                      className="hover:text-primary"
                    >
                      回复
                    </button>
                  </div>
                  
                  {/* 回复列表 */}
                  {comment.replies && comment.replies.length > 0 && (
                    <div className="mt-3 space-y-3 pl-2 border-l-2 border-gray-100">
                      {comment.replies.map((reply) => (
                        <div key={reply.id} className="flex gap-2">
                          <img 
                            src={reply.user?.avatarUrl || 'https://via.placeholder.com/32'} 
                            alt="" 
                            className="w-8 h-8 rounded-full flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() => reply.user && navigate(`/profile/${reply.user.id}`)}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 text-sm flex-wrap">
                              <span 
                                className="font-medium text-text-main hover:text-primary cursor-pointer"
                                onClick={() => reply.user && navigate(`/profile/${reply.user.id}`)}
                              >
                                {reply.user?.displayName || reply.user?.username}
                              </span>
                              {reply.replyToUser && (
                                <>
                                  <span className="text-text-secondary">回复</span>
                                  <span 
                                    className="text-primary cursor-pointer hover:underline"
                                    onClick={() => reply.replyToUser && navigate(`/profile/${reply.replyToUser.id}`)}
                                  >
                                    @{reply.replyToUser.displayName || reply.replyToUser.username}
                                  </span>
                                </>
                              )}
                              <span className="text-text-secondary text-xs">{formatTime(reply.createdAt)}</span>
                            </div>
                            <p className="text-text-main text-sm mt-1">{reply.content}</p>
                            <div className="flex items-center gap-4 mt-1 text-xs text-text-secondary">
                              <button 
                                onClick={() => handleCommentLike(reply.id, reply.isLiked || false)}
                                className={`flex items-center gap-1 hover:text-primary ${reply.isLiked ? 'text-primary' : ''}`}
                              >
                                <Icon name="thumb_up" className="text-xs" />
                                <span>{reply.likeCount || 0}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                      {(comment.replyCount || 0) > (comment.replies?.length || 0) && (
                        <button className="text-xs text-primary hover:underline ml-10">
                          查看全部 {comment.replyCount} 条回复
                        </button>
                      )}
                    </div>
                  )}
                  
                  {/* 回复输入框 */}
                  {replyingTo === comment.id && (
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={`回复 ${comment.user?.displayName || comment.user?.username}...`}
                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                        onKeyDown={(e) => e.key === 'Enter' && handleReply(comment.id)}
                      />
                      <button
                        onClick={() => handleReply(comment.id)}
                        disabled={!replyText.trim()}
                        className="px-3 py-2 bg-primary text-white rounded-lg text-sm disabled:opacity-50"
                      >
                        发送
                      </button>
                      <button
                        onClick={() => { setReplyingTo(null); setReplyText(''); }}
                        className="px-3 py-2 text-text-secondary hover:text-text-main text-sm"
                      >
                        取消
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
