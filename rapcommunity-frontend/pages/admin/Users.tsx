import React, { useState, useEffect } from 'react';
import { Icon } from '../../components/Icon';
import { adminService } from '../../services';
import type { User } from '../../services/types';

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  useEffect(() => {
    loadUsers();
  }, [page, roleFilter, statusFilter]);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const response = await adminService.users.getAll({
        page,
        limit,
        search: search || undefined,
        role: roleFilter !== 'all' ? roleFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
      });
      setUsers(response.data || []);
      setTotal(response.total || 0);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = () => {
    setPage(1);
    loadUsers();
  };

  const handleBan = async (userId: string) => {
    if (!confirm('确定要封禁该用户吗？')) return;
    try {
      await adminService.users.ban(userId);
      loadUsers();
    } catch (err) {
      console.error('Failed to ban user:', err);
      alert('操作失败');
    }
  };

  const handleUnban = async (userId: string) => {
    try {
      await adminService.users.unban(userId);
      loadUsers();
    } catch (err) {
      console.error('Failed to unban user:', err);
      alert('操作失败');
    }
  };

  const handleUpdateRole = async (userId: string, role: string) => {
    try {
      await adminService.users.updateRole(userId, role);
      loadUsers();
      setShowModal(false);
    } catch (err) {
      console.error('Failed to update role:', err);
      alert('操作失败');
    }
  };

  const handleSetVerified = async (userId: string, verified: boolean) => {
    try {
      await adminService.users.setVerified(userId, verified);
      loadUsers();
      setShowModal(false);
    } catch (err) {
      console.error('Failed to set verified:', err);
      alert('操作失败');
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin': return <span className="px-2 py-0.5 text-xs font-bold rounded bg-red-100 text-red-700">管理员</span>;
      case 'moderator': return <span className="px-2 py-0.5 text-xs font-bold rounded bg-blue-100 text-blue-700">版主</span>;
      default: return <span className="px-2 py-0.5 text-xs font-bold rounded bg-gray-100 text-gray-700">用户</span>;
    }
  };

  const getStatusBadge = (status: string) => {
    return status === 'active' 
      ? <span className="px-2 py-0.5 text-xs font-bold rounded bg-green-100 text-green-700">正常</span>
      : <span className="px-2 py-0.5 text-xs font-bold rounded bg-red-100 text-red-700">封禁</span>;
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
            <input
              type="text"
              placeholder="搜索用户名、昵称或邮箱..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
            className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <option value="all">全部角色</option>
            <option value="user">用户</option>
            <option value="moderator">版主</option>
            <option value="admin">管理员</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <option value="all">全部状态</option>
            <option value="active">正常</option>
            <option value="banned">封禁</option>
          </select>
          <button
            onClick={handleSearch}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors"
          >
            搜索
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold text-text-secondary uppercase">用户</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-text-secondary uppercase hidden sm:table-cell">邮箱</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-text-secondary uppercase">角色</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-text-secondary uppercase">状态</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-text-secondary uppercase hidden md:table-cell">粉丝</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-text-secondary uppercase hidden lg:table-cell">注册时间</th>
                    <th className="px-4 py-3 text-right text-xs font-bold text-text-secondary uppercase">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {users.length > 0 ? users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img 
                            src={user.avatar || 'https://via.placeholder.com/40'} 
                            alt={user.nickname || user.username} 
                            className="w-10 h-10 rounded-full object-cover" 
                          />
                          <div>
                            <div className="flex items-center gap-1">
                              <span className="font-medium text-text-main dark:text-white">{user.nickname || user.username}</span>
                              {user.isVerified && <Icon name="verified" className="text-blue-500 text-sm" />}
                            </div>
                            <span className="text-xs text-text-secondary">@{user.username}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-text-secondary hidden sm:table-cell">-</td>
                      <td className="px-4 py-3">{getRoleBadge(user.role)}</td>
                      <td className="px-4 py-3">{getStatusBadge(user.status)}</td>
                      <td className="px-4 py-3 text-sm text-text-secondary hidden md:table-cell">{user.followersCount?.toLocaleString() || 0}</td>
                      <td className="px-4 py-3 text-sm text-text-secondary hidden lg:table-cell">{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => { setSelectedUser(user); setShowModal(true); }}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-text-secondary hover:text-primary transition-colors"
                            title="编辑"
                          >
                            <Icon name="edit" className="text-lg" />
                          </button>
                          {user.status === 'active' ? (
                            <button 
                              onClick={() => handleBan(user.id)}
                              className="p-2 rounded-lg hover:bg-red-50 text-text-secondary hover:text-red-600 transition-colors" 
                              title="封禁"
                            >
                              <Icon name="block" className="text-lg" />
                            </button>
                          ) : (
                            <button 
                              onClick={() => handleUnban(user.id)}
                              className="p-2 rounded-lg hover:bg-green-50 text-text-secondary hover:text-green-600 transition-colors" 
                              title="解封"
                            >
                              <Icon name="check_circle" className="text-lg" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-text-secondary">
                        暂无用户数据
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <span className="text-sm text-text-secondary">
                显示 {(page - 1) * limit + 1}-{Math.min(page * limit, total)} 共 {total} 条
              </span>
              <div className="flex gap-2">
                <button 
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1 rounded border border-gray-200 dark:border-gray-700 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
                >
                  上一页
                </button>
                <button 
                  onClick={() => setPage(p => p + 1)}
                  disabled={page * limit >= total}
                  className="px-3 py-1 rounded border border-gray-200 dark:border-gray-700 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
                >
                  下一页
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Edit Modal */}
      {showModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white dark:bg-gray-900 rounded-xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-text-main dark:text-white">编辑用户</h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
                <Icon name="close" className="text-xl" />
              </button>
            </div>
            
            <div className="flex items-center gap-4 mb-6">
              <img 
                src={selectedUser.avatar || 'https://via.placeholder.com/64'} 
                alt={selectedUser.nickname || selectedUser.username} 
                className="w-16 h-16 rounded-full object-cover" 
              />
              <div>
                <p className="font-bold text-text-main dark:text-white">{selectedUser.nickname || selectedUser.username}</p>
                <p className="text-sm text-text-secondary">@{selectedUser.username}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-main dark:text-white mb-1">角色</label>
                <select 
                  defaultValue={selectedUser.role}
                  onChange={(e) => handleUpdateRole(selectedUser.id, e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800"
                >
                  <option value="user">用户</option>
                  <option value="moderator">版主</option>
                  <option value="admin">管理员</option>
                </select>
              </div>
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    defaultChecked={selectedUser.isVerified} 
                    onChange={(e) => handleSetVerified(selectedUser.id, e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary" 
                  />
                  <span className="text-sm text-text-main dark:text-white">官方认证</span>
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button 
                onClick={() => setShowModal(false)} 
                className="flex-1 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-text-main dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
