import React, { useState, useEffect } from 'react';
import { Icon } from '../../components/Icon';
import { adminService } from '../../services';
import type { Comment } from '../../services/types';

export const AdminComments: React.FC = () => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const fetchComments = async () => {
    setLoading(true);
    try {
      const params: { page: number; limit: number; search?: string } = { page, limit };
      if (search) params.search = search;
      const res = await adminService.comments.getAll(params);
      setComments(res.data);
      setTotal(res.total);
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchComments();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleDelete = async (commentId: number) => {
    if (!confirm('确定要删除这条评论吗？')) return;
    try {
      await adminService.comments.delete(String(commentId));
      fetchComments();
    } catch (err) {
      console.error('Failed to delete comment:', err);
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
            <input
              type="text"
              placeholder="搜索评论内容或作者..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>
      </div>

      {/* Comments List */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 divide-y divide-gray-100 dark:divide-gray-800">
        {loading ? (
          <div className="p-8 text-center text-text-secondary">加载中...</div>
        ) : comments.length === 0 ? (
          <div className="p-8 text-center text-text-secondary">暂无评论</div>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
              <div className="flex gap-4">
                <img src={comment.author?.avatar || '/default-avatar.png'} alt={comment.author?.nickname} className="w-10 h-10 rounded-full object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-text-main dark:text-white">{comment.author?.nickname}</span>
                    <span className="text-xs text-text-secondary">@{comment.author?.username}</span>
                  </div>
                  <p className="mt-1 text-sm text-text-main dark:text-white">
                    {comment.content}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-text-secondary">
                    <span className="flex items-center gap-1">
                      <Icon name={comment.postId ? 'article' : 'music_note'} className="text-sm" />
                      {comment.postId ? '帖子评论' : '作品评论'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Icon name="thumb_up" className="text-sm" />
                      {comment.likeCount || 0}
                    </span>
                    <span>{new Date(comment.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex items-start gap-1">
                  <button onClick={() => handleDelete(comment.id)} className="p-2 rounded-lg hover:bg-red-50 text-text-secondary hover:text-red-600 transition-colors" title="删除">
                    <Icon name="delete" className="text-lg" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-text-secondary">显示 {(page - 1) * limit + 1}-{Math.min(page * limit, total)} 共 {total} 条</span>
        <div className="flex gap-2">
          <button 
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1 rounded border border-gray-200 dark:border-gray-700 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
          >上一页</button>
          <button 
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="px-3 py-1 rounded border border-gray-200 dark:border-gray-700 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
          >下一页</button>
        </div>
      </div>
    </div>
  );
};
