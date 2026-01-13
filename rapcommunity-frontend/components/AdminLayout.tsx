import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from './Icon';

export const AdminLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { label: '仪表盘', path: '/admin', icon: 'dashboard' },
    { label: '用户管理', path: '/admin/users', icon: 'group' },
    { label: '帖子管理', path: '/admin/posts', icon: 'article' },
    { label: '作品管理', path: '/admin/tracks', icon: 'library_music' },
    { label: '评论管理', path: '/admin/comments', icon: 'chat' },
    { label: '举报管理', path: '/admin/reports', icon: 'flag' },
  ];

  const isActive = (path: string) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen flex font-display text-text-main">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white dark:bg-[#0f172a] border-r border-gray-200 dark:border-gray-800 transform transition-transform duration-300 lg:transform-none ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 h-16 border-b border-gray-200 dark:border-gray-800">
            <Icon name="admin_panel_settings" className="text-2xl text-primary" />
            <div>
              <h1 className="text-lg font-bold text-text-main dark:text-white">管理后台</h1>
              <p className="text-xs text-text-secondary">RapCommunity</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                  isActive(item.path)
                    ? 'bg-primary/10 text-primary'
                    : 'text-text-secondary hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-text-main dark:hover:text-white'
                }`}
              >
                <Icon name={item.icon} className={`text-xl ${isActive(item.path) ? 'icon-filled' : ''}`} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          {/* Back to Site */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-800">
            <button
              onClick={() => navigate('/')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-text-secondary hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-text-main dark:hover:text-white transition-colors"
            >
              <Icon name="arrow_back" className="text-xl" />
              <span>返回前台</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-[#0f172a]/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <Icon name="menu" className="text-xl" />
              </button>
              <h2 className="text-lg font-bold text-text-main dark:text-white">
                {navItems.find(item => isActive(item.path))?.label || '管理后台'}
              </h2>
            </div>
            
            <div className="flex items-center gap-3">
              <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 relative">
                <Icon name="notifications" className="text-xl text-text-secondary" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="flex items-center gap-2">
                <div 
                  className="size-9 rounded-full bg-cover bg-center border border-gray-200 dark:border-gray-700" 
                  style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAp2GUQ2AY9ocm7Ga7673pJHFICBzlj5JAQwA_FuIjGXMNzj3b6uG8c0dkQoTMJG1Xdup8Z1-lEzL8XAncPyivGfJO-BT7Bmk8YrK33JB-gutzQNF4fCEdDsofJ9wfj5452uRRizYtw4SM4eqYc-zdvaDcikjgD_6AdHjtuByFswEz8mdPTZbow0Sk0l7VtqTXH6z_G6Mqedxs4paJZDgmtWjxg3t1kxNYvoCtzyagNJs8ZuepQ02EVvjbG6-DcYKC5gQnrLRsb7w")'}}
                />
                <span className="hidden sm:block text-sm font-medium text-text-main dark:text-white">Admin</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
