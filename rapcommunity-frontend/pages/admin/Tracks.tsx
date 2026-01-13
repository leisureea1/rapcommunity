import React, { useState, useEffect } from 'react';
import { Icon } from '../../components/Icon';
import { adminService } from '../../services';
import type { Track } from '../../services/types';

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const AdminTracks: React.FC = () => {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 12;

  const fetchTracks = async () => {
    setLoading(true);
    try {
      const params: { page: number; limit: number; search?: string; status?: string } = { page, limit };
      if (search) params.search = search;
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await adminService.tracks.getAll(params);
      setTracks(res.data);
      setTotal(res.total);
    } catch (err) {
      console.error('Failed to fetch tracks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTracks();
  }, [page, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchTracks();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleRecommend = async (track: Track) => {
    try {
      await adminService.tracks.setRecommended(String(track.id), !track.isRecommended);
      fetchTracks();
    } catch (err) {
      console.error('Failed to recommend track:', err);
    }
  };

  const handleDelete = async (trackId: number) => {
    if (!confirm('确定要删除这个作品吗？')) return;
    try {
      await adminService.tracks.delete(String(trackId));
      fetchTracks();
    } catch (err) {
      console.error('Failed to delete track:', err);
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
              placeholder="搜索作品标题或作者..."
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

      {/* Tracks Grid */}
      {loading ? (
        <div className="p-8 text-center text-text-secondary">加载中...</div>
      ) : tracks.length === 0 ? (
        <div className="p-8 text-center text-text-secondary">暂无作品</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {tracks.map((track) => (
            <div key={track.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden group">
              <div className="relative aspect-square">
                <img src={track.coverUrl || '/default-cover.png'} alt={track.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                    <Icon name="play_arrow" className="text-2xl text-primary" />
                  </button>
                </div>
                <div className="absolute top-2 left-2 flex gap-1">
                  {track.isRecommended && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-primary text-white">推荐</span>
                  )}
                  {getStatusBadge(track.status)}
                </div>
                <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/70 rounded text-[10px] font-medium text-white">
                  {formatDuration(track.duration || 0)}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-text-main dark:text-white truncate">{track.title}</h3>
                <div className="flex items-center gap-2 mt-2">
                  <img src={track.author?.avatar || '/default-avatar.png'} alt={track.author?.nickname} className="w-6 h-6 rounded-full object-cover" />
                  <span className="text-sm text-text-secondary truncate">{track.author?.nickname}</span>
                </div>
                <div className="flex items-center gap-4 mt-3 text-xs text-text-secondary">
                  <span className="flex items-center gap-1"><Icon name="play_circle" className="text-sm" /> {(track.playCount || 0).toLocaleString()}</span>
                  <span className="flex items-center gap-1"><Icon name="thumb_up" className="text-sm" /> {track.likeCount || 0}</span>
                </div>
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                  <button 
                    onClick={() => handleRecommend(track)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${track.isRecommended ? 'bg-primary/10 text-primary' : 'bg-gray-100 dark:bg-gray-800 text-text-secondary hover:text-primary'}`}
                  >
                    <Icon name="recommend" className="text-sm mr-1" />
                    {track.isRecommended ? '取消推荐' : '推荐'}
                  </button>
                  <button onClick={() => handleDelete(track.id)} className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-text-secondary hover:text-red-600 transition-colors">
                    <Icon name="delete" className="text-lg" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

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
