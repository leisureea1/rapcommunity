import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { postsService, categoriesService } from '../services';
import type { Post, Category } from '../services/types';

const defaultCategories = [
  { id: '', name: "全部", icon: "grid_view" },
  { id: "new-release", name: "新歌发布", icon: "music_note" },
  { id: "lyrics", name: "歌词研习", icon: "edit_note" },
  { id: "flow", name: "Flow押韵", icon: "waves" },
  { id: "equipment", name: "设备录音", icon: "mic" },
  { id: "history", name: "嘻哈历史", icon: "history_edu" },
  { id: "events", name: "演出活动", icon: "campaign" },
  { id: "trade", name: "闲置交易", icon: "shopping_bag" }
];

export const ForumPage: React.FC = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [sortBy, setSortBy] = useState<'hot' | 'latest'>('hot');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadPosts();
  }, [activeCategory, sortBy]);

  const loadCategories = async () => {
    try {
      const data = await categoriesService.getAll();
      setCategories(data.length > 0 ? data : []);
    } catch {
      // 使用默认分类
      setCategories([]);
    }
  };

  const loadPosts = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await postsService.getAll({
        categoryId: activeCategory || undefined,
        sort: sortBy,
        limit: 20,
      });
      // 后端返回 items，转换字段名
      const items = (response as any).items || response.data || [];
      setPosts(items.map((post: any) => ({
        ...post,
        author: post.user ? {
          id: post.user.id,
          username: post.user.username,
          nickname: post.user.displayName || post.user.username,
          avatar: post.user.avatarUrl,
          isVerified: post.user.isVerified,
        } : null,
        likesCount: post.likeCount ?? 0,
        commentsCount: post.commentCount ?? 0,
        viewsCount: post.viewCount ?? 0,
      })));
    } catch (err) {
      setError('加载帖子失败');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const displayCategories = categories.length > 0 
    ? [{ id: '', name: '全部', icon: 'grid_view' }, ...categories.map(c => ({ ...c, icon: c.icon || 'tag' }))]
    : defaultCategories;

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

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      {/* Mobile Category Scroll */}
      <div className="lg:hidden mb-4 -mx-4 px-4">
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {displayCategories.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveCategory(item.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors shrink-0 ${
                activeCategory === item.id 
                  ? 'bg-primary text-white' 
                  : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
              }`}
            >
              <Icon name={item.icon || 'tag'} className="text-base" />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mobile New Post Button */}
      <button 
        onClick={() => navigate('/new-post')}
        className="lg:hidden fixed right-4 bottom-20 z-40 w-14 h-14 flex items-center justify-center bg-primary hover:bg-primary-hover text-white rounded-full shadow-lg shadow-primary/30"
      >
        <Icon name="edit_square" className="text-2xl" />
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Sidebar - Desktop Only */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24">
          <div className="bg-card-light dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-4">
            <div className="flex items-center gap-3 mb-6 px-2">
              <Icon name="grid_view" className="text-primary text-[28px]" />
              <div className="flex flex-col">
                <h2 className="font-bold text-text-main dark:text-white text-lg">板块目录</h2>
                <span className="text-xs text-text-secondary">Explore Topics</span>
              </div>
            </div>
            <nav className="space-y-1">
              {displayCategories.map((item) => (
                <button 
                  key={item.id} 
                  onClick={() => setActiveCategory(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg font-medium transition-colors ${
                    activeCategory === item.id 
                      ? 'bg-primary/10 text-primary' 
                      : 'text-text-secondary hover:bg-gray-50 hover:text-text-main'
                  }`}
                >
                  <Icon name={item.icon || 'tag'} className="text-[22px]" />
                  <span>{item.name}</span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Feed */}
        <section className="col-span-1 lg:col-span-6 flex flex-col gap-4 sm:gap-5">
          <div className="flex items-end justify-between mb-1 sm:mb-2 px-1">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-text-main dark:text-white">最新讨论</h2>
              <p className="text-xs sm:text-sm text-text-secondary mt-0.5 sm:mt-1">连接中文说唱社区，分享创作与观点</p>
            </div>
            <div className="flex gap-1 sm:gap-2">
              <button 
                onClick={() => setSortBy('hot')}
                className={`text-xs sm:text-sm font-medium px-2 sm:px-3 py-1 rounded-md transition-colors ${
                  sortBy === 'hot' ? 'text-primary bg-primary/10' : 'text-text-secondary hover:bg-gray-100'
                }`}
              >
                热门
              </button>
              <button 
                onClick={() => setSortBy('latest')}
                className={`text-xs sm:text-sm font-medium px-2 sm:px-3 py-1 rounded-md transition-colors ${
                  sortBy === 'latest' ? 'text-primary bg-primary/10' : 'text-text-secondary hover:bg-gray-100'
                }`}
              >
                最新
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : error ? (
            <div className="text-center py-12 text-text-secondary">
              <Icon name="error" className="text-4xl mb-2" />
              <p>{error}</p>
              <button onClick={loadPosts} className="mt-2 text-primary hover:underline">重试</button>
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-12 text-text-secondary">
              <Icon name="forum" className="text-4xl mb-2" />
              <p>暂无帖子</p>
            </div>
          ) : (
            posts.map((post) => (
              <article 
                key={post.id}
                onClick={() => navigate(`/post/${post.id}`)}
                className={`bg-card-light dark:bg-gray-900 p-4 sm:p-5 rounded-xl shadow-sm border hover:shadow-md transition-shadow cursor-pointer group ${
                  post.isPinned ? 'border-primary/20 relative overflow-hidden' : 'border-gray-100 dark:border-gray-800'
                }`}
              >
                {post.isPinned && <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>}
                <div className="flex gap-3 sm:gap-4">
                  <div className="flex-shrink-0">
                    <img 
                      src={post.author?.avatar || 'https://via.placeholder.com/48'} 
                      alt={post.author?.nickname || 'User'} 
                      className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover bg-gray-100 ${
                        post.isPinned ? 'border-2 border-primary p-0.5' : ''
                      }`}
                    />
                  </div>
                  <div className="flex-grow min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {post.isPinned && (
                        <span className="bg-primary text-white text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">置顶</span>
                      )}
                      {post.isFeatured && (
                        <span className="text-primary text-[10px] border border-primary/30 px-1.5 py-0.5 rounded font-medium">精华</span>
                      )}
                      <h3 className="text-base sm:text-lg font-bold text-text-main dark:text-white leading-tight group-hover:text-primary transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-text-secondary mb-2 sm:mb-3 flex-wrap">
                      <span className="font-medium text-text-main">{post.author?.nickname || post.author?.username}</span>
                      {post.author?.isVerified && (
                        <Icon name="verified" className="text-blue-500 text-sm" />
                      )}
                      {post.author?.identities?.[0] && (
                        <span className="bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded text-[10px]">
                          {post.author.identities[0]}
                        </span>
                      )}
                      <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                      <span>{formatTime(post.createdAt)}</span>
                    </div>
                    {post.content && (
                      <p className="text-sm text-text-secondary line-clamp-2 mb-2 sm:mb-3">
                        {post.content}
                      </p>
                    )}
                    {post.audioUrl && (
                      <div className="mt-2 mb-3 bg-gray-50 rounded-lg p-2 sm:p-3 flex items-center gap-2 sm:gap-3 border border-gray-100">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary/10 rounded flex items-center justify-center text-primary shrink-0">
                          <Icon name="play_circle" className="text-xl sm:text-2xl" />
                        </div>
                        <div className="flex-1 h-6 sm:h-8 flex items-center overflow-hidden">
                          <div className="w-full h-8 sm:h-10 bg-[url('https://upload.wikimedia.org/wikipedia/commons/2/21/Waveform.png')] bg-repeat-x bg-contain opacity-40 mix-blend-multiply"></div>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-4 text-text-secondary text-xs sm:text-sm">
                      <div className="flex items-center gap-1 hover:text-primary transition-colors">
                        <Icon name="chat_bubble" className="text-base sm:text-[18px]" /> {post.commentsCount || 0}
                      </div>
                      <div className="flex items-center gap-1 hover:text-primary transition-colors">
                        <Icon name="thumb_up" className="text-base sm:text-[18px]" /> {post.likesCount || 0}
                      </div>
                      <div className="flex items-center gap-1 hover:text-primary transition-colors">
                        <Icon name="visibility" className="text-base sm:text-[18px]" /> {post.viewsCount || 0}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

        {/* Right Sidebar - Desktop Only */}
        <aside className="hidden lg:block lg:col-span-3 space-y-6 sticky top-24">
          <button 
            onClick={() => navigate('/new-post')}
            className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-blue-700 text-white rounded-xl h-12 shadow-lg shadow-primary/30 transition-all transform hover:scale-[1.02] font-bold text-base"
          >
            <Icon name="edit_square" />
            发布新帖
          </button>
          
          <div className="bg-card-light dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="h-24 bg-cover bg-center relative grayscale" style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDlvFYIdpYlw5YoG5feKBDtld3ysstjG4E_AdM2S2aiAwidEP8yAk1yTZs8o5PuGY_UwQQ4AHRfZzuhV5C1hlRx8zvRyuw1VugYLO8PEXqztELxxP85YKSsrA8EpTpL0wPb5Czk0Enn3hk4pMBp3gMMd-iL6A629IP40ACeQ4QCmwcWSHRQLaxOKyFCTJ6hjcCqhTXud0HHfFYOxlYjT9HQO8w8M1Ex7wiUaU4AVwl8sJE9ePuzHtA3OqMVa-wxowvVoulAbyqKJg")'}}>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
              <div className="absolute bottom-3 left-4">
                <h3 className="text-white font-bold text-lg">社区版规</h3>
                <p className="text-white/80 text-xs">Community Rules</p>
              </div>
            </div>
            <div className="p-4 flex flex-col gap-3">
               {[
                 {title: "保持尊重", icon: "verified", desc: "文明交流，拒绝人身攻击。"},
                 {title: "原创内容", icon: "copyright", desc: "搬运请注明出处。"},
                 {title: "合规发帖", icon: "no_adult_content", desc: "遵守法律，维护环境。"},
               ].map((rule, idx) => (
                 <div key={idx} className="flex gap-3 items-start">
                   <Icon name={rule.icon} className="text-primary text-[20px] mt-0.5" />
                   <div>
                     <h4 className="text-sm font-bold text-text-main">{rule.title}</h4>
                     <p className="text-xs text-text-secondary mt-0.5">{rule.desc}</p>
                   </div>
                 </div>
               ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
