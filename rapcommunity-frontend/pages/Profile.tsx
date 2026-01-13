import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { useAuth } from '../contexts/AuthContext';
import { usersService, tracksService } from '../services';
import type { User, Track, Post } from '../services/types';

export const ProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: currentUser, isAuthenticated } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState<'tracks' | 'posts' | 'favorites' | 'about'>('tracks');
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  // 判断是否是自己的主页
  const isOwnProfile = !id || (isAuthenticated && currentUser && id === currentUser.id);
  const profileUserId = id || currentUser?.id;

  useEffect(() => {
    if (profileUserId) {
      loadProfile();
    }
  }, [profileUserId, id]);

  const loadProfile = async () => {
    if (!profileUserId) return;
    
    setIsLoading(true);
    try {
      // 如果是查看他人主页，从 API 获取用户信息
      if (id && (!currentUser || id !== currentUser.id)) {
        const userData = await usersService.getById(id) as any;
        setUser(userData);
        // 后端已经返回 isFollowing 状态
        setIsFollowing(userData.isFollowing || false);
      } else if (currentUser) {
        setUser(currentUser);
      }
      
      // 获取该用户的作品
      const tracksResponse = await usersService.getUserTracks(profileUserId, { limit: 10 });
      const tracksData = (tracksResponse as any).items || tracksResponse.data || [];
      setTracks(tracksData);

      // 获取该用户的帖子
      const postsResponse = await usersService.getUserPosts(profileUserId, { limit: 10 });
      const postsData = (postsResponse as any).items || postsResponse.data || [];
      setPosts(postsData);
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!profileUserId) return;
    
    try {
      if (isFollowing) {
        await usersService.unfollow(profileUserId);
        setIsFollowing(false);
        if (user) {
          setUser({ ...user, followersCount: user.followersCount - 1 });
        }
      } else {
        await usersService.follow(profileUserId);
        setIsFollowing(true);
        if (user) {
          setUser({ ...user, followersCount: user.followersCount + 1 });
        }
      }
    } catch (err) {
      console.error('Failed to toggle follow:', err);
    }
  };

  const handleMessage = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    // TODO: 跳转到私信页面
    navigate(`/chat?user=${profileUserId}`);
  };

  const formatCount = (count: number) => {
    if (count >= 10000) return `${(count / 10000).toFixed(1)}万`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
    return count.toString();
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / 86400000);
    
    if (days < 1) return '今天';
    if (days < 7) return `${days}天前`;
    if (days < 30) return `${Math.floor(days / 7)}周前`;
    if (days < 365) return `${Math.floor(days / 30)}个月前`;
    return date.toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="bg-gray-200 rounded-2xl h-64 mb-6"></div>
          <div className="grid grid-cols-4 gap-6">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="bg-gray-200 rounded-xl h-48"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
        <Icon name="person_off" className="text-6xl text-gray-300 mb-4" />
        <p className="text-text-secondary">用户不存在</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Header */}
      <div className="bg-card-light dark:bg-[#0f172a] rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-200 dark:border-gray-800 mb-6">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <div className="relative shrink-0 mx-auto md:mx-0">
            <div 
              className="size-32 sm:size-40 rounded-full border-4 border-white dark:border-[#1e293b] shadow-lg bg-cover bg-center bg-gray-200" 
              style={{backgroundImage: user.avatar ? `url("${user.avatar}")` : undefined}}
            >
              {!user.avatar && (
                <div className="w-full h-full rounded-full flex items-center justify-center text-4xl text-gray-400">
                  <Icon name="person" />
                </div>
              )}
            </div>
            {user.status === 'active' && (
              <div className="absolute bottom-2 right-2 size-5 bg-green-500 border-4 border-white dark:border-[#0f172a] rounded-full" title="Online"></div>
            )}
          </div>
          <div className="flex-1 w-full flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row justify-between items-center sm:items-start gap-4">
              <div className="text-center sm:text-left">
                <div className="flex items-center gap-3 justify-center sm:justify-start flex-wrap">
                  <h1 className="text-3xl font-bold text-text-main dark:text-white">{user.nickname || user.username}</h1>
                  {user.isVerified && <Icon name="verified" className="text-blue-500 text-[24px] icon-filled" />}
                  <div className="flex gap-2">
                    {user.identities?.map((identity, idx) => (
                      <span key={idx} className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-primary/10 text-primary uppercase tracking-wide border border-primary/20">
                        {identity}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-1 mt-1 text-text-secondary dark:text-gray-400 text-sm">
                  {user.location && (
                    <>
                      <Icon name="location_on" className="text-[16px]" />
                      <span>{user.location}</span>
                    </>
                  )}
                </div>
              </div>
              {!isOwnProfile && (
                <div className="flex gap-3 w-full sm:w-auto">
                  <button 
                    onClick={handleFollow}
                    className={`flex-1 sm:flex-none h-10 px-6 rounded-lg text-sm font-bold transition-all shadow-sm flex items-center justify-center gap-2 ${
                      isFollowing 
                        ? 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-text-main dark:text-white'
                        : 'bg-primary hover:bg-primary-hover text-white'
                    }`}
                  >
                    <Icon name={isFollowing ? 'check' : 'add'} className="text-[20px]" />
                    {isFollowing ? '已关注' : '关注'}
                  </button>
                  <button 
                    onClick={handleMessage}
                    className="flex-1 sm:flex-none h-10 px-6 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-text-main dark:text-white rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <Icon name="mail" className="text-[20px]" /> 私信
                  </button>
                </div>
              )}
              {isOwnProfile && (
                <button className="h-10 px-6 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-text-main dark:text-white rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2">
                  <Icon name="edit" className="text-[20px]" /> 编辑资料
                </button>
              )}
            </div>
            {user.bio && (
              <p className="text-text-main/80 dark:text-gray-300 text-center sm:text-left text-base leading-relaxed max-w-2xl">
                {user.bio}
              </p>
            )}
            <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-end justify-between border-t border-gray-200 dark:border-gray-800 pt-5 mt-1">
              <div className="flex gap-8">
                {[
                  { count: formatCount(user.tracksCount || 0), label: "作品" },
                  { count: formatCount(user.followersCount || 0), label: "粉丝" },
                  { count: formatCount(user.followingCount || 0), label: "关注" }
                ].map((stat, idx) => (
                  <div key={idx} className="flex flex-col items-center sm:items-start cursor-pointer hover:text-primary transition-colors">
                    <span className="text-xl font-bold text-text-main dark:text-white">{stat.count}</span>
                    <span className="text-xs text-text-secondary dark:text-gray-500 uppercase font-medium">{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-800 mb-8 sticky top-16 z-30 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm pt-2">
        <div className="flex gap-8 overflow-x-auto no-scrollbar">
          {[
            { key: 'tracks', label: isOwnProfile ? "我的作品" : "TA的作品", icon: "library_music" },
            { key: 'posts', label: "帖子", icon: "forum" },
            { key: 'favorites', label: "收藏", icon: "bookmarks" },
            { key: 'about', label: "关于", icon: "info" },
          ].map((tab) => (
            <button 
              key={tab.key} 
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`flex items-center gap-2 border-b-[3px] pb-3 px-1 cursor-pointer group transition-colors ${
                activeTab === tab.key ? 'border-primary' : 'border-transparent hover:border-primary/30'
              }`}
            >
              <Icon name={tab.icon} className={`text-[20px] transition-colors ${activeTab === tab.key ? 'text-primary' : 'text-text-secondary group-hover:text-primary'}`} />
              <span className={`text-sm font-bold whitespace-nowrap ${activeTab === tab.key ? 'text-text-main dark:text-white' : 'text-text-secondary dark:text-gray-400 group-hover:text-text-main'}`}>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {activeTab === 'tracks' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {tracks.length > 0 ? (
            tracks.map((track) => (
              <div key={track.id} className="group bg-card-light dark:bg-[#0f172a] rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="relative aspect-video overflow-hidden bg-gray-100">
                  <div 
                    className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500"
                    style={{backgroundImage: track.coverUrl ? `url("${track.coverUrl}")` : undefined}}
                  >
                    {!track.coverUrl && (
                      <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <Icon name="music_note" className="text-4xl" />
                      </div>
                    )}
                  </div>
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                    <button className="size-12 rounded-full bg-primary text-white flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
                      <Icon name="play_arrow" className="text-3xl ml-1" />
                    </button>
                  </div>
                  {track.duration && (
                    <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/70 rounded text-[10px] font-medium text-white">
                      {Math.floor(track.duration / 60)}:{String(track.duration % 60).padStart(2, '0')}
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-base font-bold text-text-main dark:text-white truncate mb-1 group-hover:text-primary transition-colors">{track.title}</h3>
                  <p className="text-xs text-text-secondary dark:text-gray-500 mb-3 truncate">{track.description || track.genre || 'Original'}</p>
                  <div className="flex items-center justify-between text-xs text-text-secondary dark:text-gray-500">
                    <div className="flex items-center gap-1">
                      <Icon name="play_circle" className="text-[16px]" />
                      <span>{formatCount(track.playsCount || 0)}</span>
                    </div>
                    <span>{formatTime(track.createdAt)}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12 text-text-secondary">
              <Icon name="library_music" className="text-4xl mb-2" />
              <p>暂无作品</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'posts' && (
        <div className="space-y-4">
          {posts.length > 0 ? (
            posts.map((post: any) => (
              <div 
                key={post.id} 
                onClick={() => navigate(`/post/${post.id}`)}
                className="bg-card-light dark:bg-[#0f172a] rounded-xl p-5 border border-gray-200 dark:border-gray-800 hover:shadow-md transition-all cursor-pointer"
              >
                <h3 className="text-lg font-bold text-text-main dark:text-white mb-2 hover:text-primary transition-colors">
                  {post.title}
                </h3>
                <p className="text-text-secondary dark:text-gray-400 text-sm line-clamp-2 mb-3">
                  {post.content}
                </p>
                <div className="flex items-center gap-4 text-xs text-text-secondary dark:text-gray-500">
                  <span className="flex items-center gap-1">
                    <Icon name="visibility" className="text-[14px]" />
                    {post.viewCount || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <Icon name="thumb_up" className="text-[14px]" />
                    {post.likeCount || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <Icon name="chat_bubble" className="text-[14px]" />
                    {post.commentCount || 0}
                  </span>
                  <span>{formatTime(post.createdAt)}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-text-secondary">
              <Icon name="forum" className="text-4xl mb-2" />
              <p>暂无帖子</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'favorites' && (
        <div className="text-center py-12 text-text-secondary">
          <Icon name="bookmarks" className="text-4xl mb-2" />
          <p>暂无收藏</p>
        </div>
      )}

      {activeTab === 'about' && (
        <div className="bg-card-light dark:bg-[#0f172a] rounded-xl p-6 border border-gray-200 dark:border-gray-800">
          <h3 className="font-bold text-lg mb-4 text-text-main dark:text-white">关于</h3>
          <div className="space-y-4 text-text-secondary">
            {user.bio && <p>{user.bio}</p>}
            {user.location && (
              <div className="flex items-center gap-2">
                <Icon name="location_on" className="text-primary" />
                <span>{user.location}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Icon name="calendar_today" className="text-primary" />
              <span>加入于 {new Date(user.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
