import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from './Icon';
import { useAuth } from '../contexts/AuthContext';

export const Layout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const navItems = [
    { label: '首页', path: '/', icon: 'home' },
    { label: '发现', path: '/discovery', icon: 'explore' },
    { label: 'AI工具', path: '/tools', icon: 'auto_awesome' },
    { label: '消息', path: '/chat', icon: 'chat' },
    { label: '我的', path: '/profile', icon: 'person' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen flex flex-col font-display text-text-main">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#0f172a]/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-4">
            <div className="flex items-center gap-4 sm:gap-8">
              <div 
                className="flex items-center gap-2 sm:gap-3 text-primary cursor-pointer"
                onClick={() => navigate('/')}
              >
                <Icon name="graphic_eq" className="text-2xl sm:text-3xl icon-filled" />
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-text-main dark:text-white">RapCommunity</h1>
              </div>
              <nav className="hidden md:flex items-center gap-6">
                {navItems.slice(0, 4).map((item) => (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={`text-sm font-medium transition-colors ${
                      isActive(item.path)
                        ? 'text-primary font-bold' 
                        : 'text-text-main dark:text-gray-200 hover:text-primary'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            </div>
            
            <div className="flex flex-1 justify-end items-center gap-2 sm:gap-4">
              {/* Mobile search button */}
              <button className="sm:hidden p-2 rounded-full hover:bg-gray-100">
                <Icon name="search" className="text-text-secondary text-xl" />
              </button>
              
              {/* Desktop search */}
              <div className="hidden sm:flex max-w-xs w-full relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Icon name="search" className="text-text-secondary text-[20px]" />
                </div>
                <input 
                  type="text" 
                  className="block w-full pl-10 pr-3 py-2 border-none rounded-lg leading-5 bg-gray-100 dark:bg-gray-800 text-text-main dark:text-white placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/50 sm:text-sm transition-shadow" 
                  placeholder="搜索艺术家、作品..." 
                />
              </div>
              
              <div className="flex items-center gap-2 sm:gap-3">
                {isAuthenticated ? (
                  <>
                    <button 
                      onClick={() => navigate('/upload')}
                      className="hidden sm:flex items-center justify-center h-9 px-4 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-bold shadow-sm transition-colors gap-1"
                    >
                      <Icon name="upload" className="text-[18px]" />
                      <span>上传</span>
                    </button>
                    <div className="relative group">
                      <button 
                        className="hidden sm:block relative rounded-full p-1 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        onClick={() => navigate('/profile')}
                      >
                        <div 
                          className="size-9 rounded-full bg-cover bg-center border border-gray-200 dark:border-gray-700 bg-gray-200" 
                          style={{backgroundImage: user?.avatar ? `url("${user.avatar}")` : undefined}}
                        >
                          {!user?.avatar && (
                            <div className="w-full h-full rounded-full flex items-center justify-center text-gray-400">
                              <Icon name="person" className="text-lg" />
                            </div>
                          )}
                        </div>
                      </button>
                      {/* Dropdown menu */}
                      <div className="hidden group-hover:block absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-800 py-2 z-50">
                        <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                          <p className="text-sm font-bold text-text-main dark:text-white truncate">
                            {user?.nickname || user?.username}
                          </p>
                          <p className="text-xs text-text-secondary truncate">@{user?.username}</p>
                        </div>
                        <button 
                          onClick={() => navigate('/profile')}
                          className="w-full px-4 py-2 text-left text-sm text-text-main dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2"
                        >
                          <Icon name="person" className="text-lg" /> 个人主页
                        </button>
                        {user?.role === 'admin' && (
                          <button 
                            onClick={() => navigate('/admin')}
                            className="w-full px-4 py-2 text-left text-sm text-text-main dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2"
                          >
                            <Icon name="admin_panel_settings" className="text-lg" /> 管理后台
                          </button>
                        )}
                        <button 
                          onClick={handleLogout}
                          className="w-full px-4 py-2 text-left text-sm text-red-500 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2"
                        >
                          <Icon name="logout" className="text-lg" /> 退出登录
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <button 
                    onClick={() => navigate('/login')}
                    className="hidden sm:flex items-center justify-center h-9 px-4 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-bold shadow-sm transition-colors"
                  >
                    登录
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow w-full mx-auto pb-16 md:pb-0">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 safe-area-pb">
        <div className="flex items-center justify-around h-14">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center flex-1 h-full gap-0.5 transition-colors ${
                isActive(item.path)
                  ? 'text-primary' 
                  : 'text-text-secondary'
              }`}
            >
              <Icon name={item.icon} className={`text-xl ${isActive(item.path) ? 'icon-filled' : ''}`} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
};
