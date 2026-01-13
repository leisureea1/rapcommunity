import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { adminService } from '../../services';
import type { DashboardStats } from '../../services/types';

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await adminService.getDashboardStats();
      setStats(data);
    } catch (err) {
      setError('加载统计数据失败');
      console.error(err);
      // 使用默认数据
      setStats({
        users: { total: 0, today: 0 },
        posts: { total: 0, today: 0 },
        tracks: { total: 0, today: 0 },
        pendingReports: 0,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm animate-pulse">
              <div className="h-20 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-700 text-sm">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">总用户数</p>
              <p className="text-2xl font-bold text-text-main dark:text-white mt-1">{stats?.users.total.toLocaleString() || 0}</p>
              <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                <Icon name="trending_up" className="text-sm" />
                今日 +{stats?.users.today || 0}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <Icon name="group" className="text-2xl text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">总帖子数</p>
              <p className="text-2xl font-bold text-text-main dark:text-white mt-1">{stats?.posts.total.toLocaleString() || 0}</p>
              <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                <Icon name="trending_up" className="text-sm" />
                今日 +{stats?.posts.today || 0}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Icon name="article" className="text-2xl text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">总作品数</p>
              <p className="text-2xl font-bold text-text-main dark:text-white mt-1">{stats?.tracks.total.toLocaleString() || 0}</p>
              <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                <Icon name="trending_up" className="text-sm" />
                今日 +{stats?.tracks.today || 0}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <Icon name="library_music" className="text-2xl text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">待处理举报</p>
              <p className="text-2xl font-bold text-text-main dark:text-white mt-1">{stats?.pendingReports || 0}</p>
              {(stats?.pendingReports || 0) > 0 && (
                <p className="text-xs text-orange-500 mt-1 flex items-center gap-1">
                  <Icon name="warning" className="text-sm" />
                  需要处理
                </p>
              )}
            </div>
            <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
              <Icon name="flag" className="text-2xl text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
            <h3 className="font-bold text-text-main dark:text-white flex items-center gap-2">
              <Icon name="bolt" className="text-primary" />
              快捷操作
            </h3>
          </div>
          <div className="p-4 space-y-3">
            <button 
              onClick={() => navigate('/admin/reports')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            >
              <Icon name="flag" className="text-xl" />
              <span className="font-medium">处理举报</span>
              {(stats?.pendingReports || 0) > 0 && (
                <span className="ml-auto bg-primary text-white text-xs px-2 py-0.5 rounded-full">{stats?.pendingReports}</span>
              )}
            </button>
            <button 
              onClick={() => navigate('/admin/users')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-gray-100 dark:bg-gray-800 text-text-main dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <Icon name="person_add" className="text-xl" />
              <span className="font-medium">管理用户</span>
            </button>
            <button 
              onClick={() => navigate('/admin/posts')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-gray-100 dark:bg-gray-800 text-text-main dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <Icon name="article" className="text-xl" />
              <span className="font-medium">管理帖子</span>
            </button>
            <button 
              onClick={() => navigate('/admin/tracks')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-gray-100 dark:bg-gray-800 text-text-main dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <Icon name="library_music" className="text-xl" />
              <span className="font-medium">管理作品</span>
            </button>
            <button 
              onClick={() => navigate('/admin/comments')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-gray-100 dark:bg-gray-800 text-text-main dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <Icon name="chat" className="text-xl" />
              <span className="font-medium">管理评论</span>
            </button>
          </div>
        </div>

        {/* System Info */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
            <h3 className="font-bold text-text-main dark:text-white flex items-center gap-2">
              <Icon name="info" className="text-primary" />
              系统信息
            </h3>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm text-text-secondary mb-1">API 状态</p>
                <p className="font-bold text-green-500 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  正常运行
                </p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm text-text-secondary mb-1">数据库状态</p>
                <p className="font-bold text-green-500 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  正常连接
                </p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm text-text-secondary mb-1">API 文档</p>
                <a 
                  href="http://localhost:3000/api/docs" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="font-bold text-primary hover:underline flex items-center gap-1"
                >
                  Swagger UI
                  <Icon name="open_in_new" className="text-sm" />
                </a>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm text-text-secondary mb-1">版本</p>
                <p className="font-bold text-text-main dark:text-white">v1.0.0</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
