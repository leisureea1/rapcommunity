import React, { useState, useEffect } from 'react';
import { Icon } from '../../components/Icon';
import { adminService } from '../../services';
import type { Post } from '../../services/types';

export const AdminPosts: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params: { page: number; limit: number; search?: string; status?: string } = { page, limit };
      if (search) params.search = search;
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await adminService.posts.getAll(params);
      setPosts(res.data);
      setTotal(res.total);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [page, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchPosts();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handlePin = async (post: Post) => {
    try {
      await adminService.posts.setPinned(String(post.id), !post.isPinned);
      fetchPosts();
    } catch (err) {
      console.error('Failed to pin post:', err);
    }
  };

  const handleFeature = async (post: Post) => {
    try {
      await adminService.posts.setFeatured(String(post.id), !post.isFeatured);
      fetchPosts();
    } catch (err) {
      console.error('Failed to feature post:', err);
    }
  };

  const handleStatusChange = async (post: Post, newStatus: string) => {
    try {
      await adminService.posts.updateStatus(String(post.id), newStatus);
      fetchPosts();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleDelete = async (postId: number) => {
    if (!confirm('确定要删除这篇帖子吗？')) return;
    try {
      await adminService.posts.delete(String(postId));
      fetchPosts();
    } catch (err) {
      console.error('Failed to delete post:', err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published': return <span className="px-2 py-0.5 text-xs font-bold rounded bg-green-100 text-green-700">已发布</span>;
      case 'pending': return <span className="px-2 py-0.5 text-xs font-bold rounded bg-yellow-100 text-yellow-700">待审核</span>;
      case 'hidden': return <span className="px-2 py-0.5 text-xs font-bold rounded bg-red-100 text-red-700">已隐藏</span>;
      default: return null;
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
              placeholder="搜索帖子标题或作者..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <option value="all">全部状态</option>
            <option value="published">已发布</option>
            <option value="pending">待审核</option>
            <option value="hidden">已隐藏</option>
          </select>
        </div>
      </div>

      {/* Posts Table */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-text-secondary">加载中...</div>
        ) : posts.length === 0 ? (
          <div className="p-8 text-center text-text-secondary">暂无帖子</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-bold text-text-secondary uppercase">帖子</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-text-secondary uppercase hidden md:table-cell">分类</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-text-secondary uppercase">状态</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-text-secondary uppercase hidden lg:table-cell">数据</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-text-secondary uppercase hidden sm:table-cell">发布时间</th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-text-secondary uppercase">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {posts.map((post) => (
                  <tr key={post.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-start gap-3">
                        <img src={post.author?.avatar || '/default-avatar.png'} alt={post.author?.nickname} className="w-10 h-10 rounded-full object-cover shrink-0" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            {post.isPinned && <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-primary text-white">置顶</span>}
                            {post.isFeatured && <span className="px-1.5 py-0.5 text-[10px] font-bold rounded border border-primary/30 text-primary">精华</span>}
                          </div>
                          <p className="font-medium text-text-main dark:text-white line-clamp-1 mt-1">{post.title}</p>
                          <p className="text-xs text-text-secondary">@{post.author?.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-text-secondary hidden md:table-cell">{post.category?.name || '-'}</td>
                    <td className="px-4 py-3">{getStatusBadge(post.status)}</td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="flex items-center gap-4 text-xs text-text-secondary">
                        <span className="flex items-center gap-1"><Icon name="visibility" className="text-sm" /> {post.viewCount || 0}</span>
                        <span className="flex items-center gap-1"><Icon name="thumb_up" className="text-sm" /> {post.likeCount || 0}</span>
                        <span className="flex items-center gap-1"><Icon name="chat" className="text-sm" /> {post.commentCount || 0}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-text-secondary hidden sm:table-cell">{new Date(post.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button 
                          onClick={() => handlePin(post)}
                          className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${post.isPinned ? 'text-primary' : 'text-text-secondary hover:text-primary'}`}
                          title={post.isPinned ? '取消置顶' : '置顶'}
                        >
                          <Icon name="push_pin" className="text-lg" />
                        </button>
                        <button 
                          onClick={() => handleFeature(post)}
                          className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${post.isFeatured ? 'text-yellow-500' : 'text-text-secondary hover:text-yellow-500'}`}
                          title={post.isFeatured ? '取消精华' : '设为精华'}
                        >
                          <Icon name="star" className="text-lg" />
                        </button>
                        {post.status === 'hidden' ? (
                          <button onClick={() => handleStatusChange(post, 'published')} className="p-2 rounded-lg hover:bg-green-50 text-text-secondary hover:text-green-600 transition-colors" title="恢复">
                            <Icon name="visibility" className="text-lg" />
                          </button>
                        ) : (
                          <button onClick={() => handleStatusChange(post, 'hidden')} className="p-2 rounded-lg hover:bg-red-50 text-text-secondary hover:text-red-600 transition-colors" title="隐藏">
                            <Icon name="visibility_off" className="text-lg" />
                          </button>
                        )}
                        <button onClick={() => handleDelete(post.id)} className="p-2 rounded-lg hover:bg-red-50 text-text-secondary hover:text-red-600 transition-colors" title="删除">
                          <Icon name="delete" className="text-lg" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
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
    </div>
  );
};
