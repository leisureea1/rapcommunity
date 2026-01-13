import React, { useState, useEffect } from 'react';
import { discoveryService, tracksService } from '../services';
import type { User, Track } from '../services/types';

export const DiscoveryPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [hotKeywords, setHotKeywords] = useState<string[]>([]);
  const [trendingArtists, setTrendingArtists] = useState<User[]>([]);
  const [trendingTracks, setTrendingTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [artists, tracks, keywords] = await Promise.all([
        discoveryService.getTrendingArtists(10).catch(() => []),
        discoveryService.getTrendingTracks(12).catch(() => []),
        discoveryService.getHotKeywords().catch(() => ['Freestyle', 'ChengduCypher', 'Drill', 'TypeBeat', 'NeedMixing']),
      ]);
      setTrendingArtists(artists);
      setTrendingTracks(tracks);
      setHotKeywords(keywords);
    } catch (err) {
      console.error('Failed to load discovery data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    // TODO: Navigate to search results page
    console.log('Search:', searchQuery);
  };

  const handleLike = async (trackId: string, isLiked: boolean) => {
    try {
      if (isLiked) {
        await tracksService.unlike(trackId);
      } else {
        await tracksService.like(trackId);
      }
      // Update local state
      setTrendingTracks(prev => 
        prev.map(t => t.id === trackId ? { ...t, isLiked: !isLiked, likesCount: t.likesCount + (isLiked ? -1 : 1) } : t)
      );
    } catch (err) {
      console.error('Failed to toggle like:', err);
    }
  };

  return (
    <div className="bg-white text-text-main font-body antialiased flex flex-col min-h-screen pb-24 transition-colors duration-200">
      <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl space-y-10">
        {/* Search Section */}
        <section className="flex flex-col items-center justify-center space-y-8 pt-4 pb-8">
          <div className="text-center space-y-3">
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900">发现 <span className="text-primary">Discovery</span></h2>
            <p className="text-text-secondary text-lg font-medium">探索最新的地下说唱、伴奏和社区话题</p>
          </div>
          <div className="w-full max-w-3xl relative group z-20">
            <div className="absolute inset-0 bg-primary/10 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative flex items-center bg-gray-100 rounded-2xl shadow-sm border border-transparent overflow-hidden transition-all focus-within:ring-2 focus-within:ring-primary/50 focus-within:bg-white focus-within:shadow-soft">
              <div className="pl-6 text-gray-400">
                <span className="material-symbols-outlined text-3xl">search</span>
              </div>
              <input 
                className="w-full h-16 px-4 bg-transparent border-none text-lg placeholder:text-gray-400 focus:ring-0 text-slate-900" 
                placeholder="搜索 beats, rapper, 或话题..." 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button 
                onClick={handleSearch}
                className="mr-2 px-8 py-3 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl shadow-lg shadow-primary/30 transition-all transform active:scale-[0.98]"
              >
                搜索
              </button>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 max-w-4xl">
            <span className="text-sm font-medium text-gray-400 py-1.5">热门搜索:</span>
            {hotKeywords.map((keyword, idx) => (
              <button 
                key={idx}
                onClick={() => setSearchQuery(keyword)}
                className="px-4 py-1.5 rounded-full bg-gray-100 hover:bg-primary/10 hover:text-primary text-sm font-medium text-slate-600 transition-colors"
              >
                #{keyword}
              </button>
            ))}
          </div>
        </section>

        <div className="flex flex-col lg:flex-row gap-10">
          <div className="w-full lg:w-3/4 space-y-10">
            {/* Filters */}
            <div className="space-y-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <span className="text-sm font-bold text-gray-400 w-20 uppercase tracking-wider">Style</span>
                <div className="flex flex-wrap gap-2 flex-1">
                  <button className="px-4 py-1.5 rounded-lg bg-primary text-white text-sm font-medium shadow-md shadow-primary/20">All</button>
                  {['Boom Bap', 'Trap', 'Drill', 'Old School', 'Melodic'].map(style => (
                    <button key={style} className="px-4 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-slate-600 text-sm font-medium transition-colors">{style}</button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center border-t border-gray-100 pt-4">
                <span className="text-sm font-bold text-gray-400 w-20 uppercase tracking-wider">Role</span>
                <div className="flex flex-wrap gap-2 flex-1">
                  <button className="group flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-primary text-slate-600 hover:text-primary text-sm font-medium transition-all bg-white hover:bg-primary/5">
                    <span className="material-symbols-outlined text-lg">mic</span> Rapper
                  </button>
                  <button className="group flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-primary text-slate-600 hover:text-primary text-sm font-medium transition-all bg-white hover:bg-primary/5">
                    <span className="material-symbols-outlined text-lg">piano</span> Beatmaker
                  </button>
                  <button className="group flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-primary text-slate-600 hover:text-primary text-sm font-medium transition-all bg-white hover:bg-primary/5">
                    <span className="material-symbols-outlined text-lg">equalizer</span> Mixing Engineer
                  </button>
                </div>
              </div>
            </div>

            {/* Trending Artists */}
            <div className="space-y-5">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xl font-bold flex items-center gap-2 text-slate-900">
                  <span className="material-symbols-outlined text-primary">trending_up</span> 
                  热门音乐人 (Trending Artists)
                </h3>
                <a className="text-sm text-primary hover:text-primary-hover font-medium" href="#">查看全部 &gt;</a>
              </div>
              <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar snap-x">
                {isLoading ? (
                  Array(6).fill(0).map((_, idx) => (
                    <div key={idx} className="snap-start flex flex-col items-center gap-2 min-w-[100px] animate-pulse">
                      <div className="w-24 h-24 rounded-full bg-gray-200"></div>
                      <div className="w-16 h-4 bg-gray-200 rounded"></div>
                    </div>
                  ))
                ) : trendingArtists.length > 0 ? (
                  trendingArtists.map((artist, idx) => (
                    <div key={artist.id} className="snap-start flex flex-col items-center gap-2 min-w-[100px] cursor-pointer group">
                      <div className={`w-24 h-24 rounded-full p-[2px] ${idx === 0 ? 'bg-gradient-to-tr from-primary to-sky-400 shadow-lg shadow-primary/20' : 'bg-slate-200 group-hover:bg-primary'} transition-colors`}>
                        <img 
                          alt={artist.nickname} 
                          className="w-full h-full rounded-full object-cover border-4 border-white" 
                          src={artist.avatar || 'https://via.placeholder.com/96'}
                        />
                      </div>
                      <span className="text-sm font-bold text-center truncate w-24 text-slate-800">{artist.nickname || artist.username}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-text-secondary">暂无热门音乐人</p>
                )}
              </div>
            </div>

            {/* Trending Tracks */}
            <div className="space-y-5">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xl font-bold flex items-center gap-2 text-slate-900">
                  <span className="material-symbols-outlined text-primary">grid_view</span> 
                  热门作品 (Trending Tracks)
                </h3>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <span>Sort by:</span>
                  <span className="font-bold text-primary cursor-pointer">Recommended</span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {isLoading ? (
                  Array(6).fill(0).map((_, idx) => (
                    <div key={idx} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 animate-pulse">
                      <div className="aspect-square bg-gray-200"></div>
                      <div className="p-4 space-y-2">
                        <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  ))
                ) : trendingTracks.length > 0 ? (
                  trendingTracks.map((track) => (
                    <div key={track.id} className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 border border-gray-100">
                      <div className="relative aspect-square overflow-hidden">
                        <img 
                          alt={track.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                          src={track.coverUrl || 'https://via.placeholder.com/300'}
                        />
                        {track.createdAt && new Date(track.createdAt).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000 && (
                          <div className="absolute top-2 left-2 bg-primary text-white text-xs font-bold px-2 py-1 rounded shadow-lg">NEW</div>
                        )}
                        <button className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <span className="material-symbols-outlined text-white text-5xl drop-shadow-lg scale-90 group-hover:scale-100 transition-transform">play_circle</span>
                        </button>
                      </div>
                      <div className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-bold text-lg leading-tight truncate text-slate-900 group-hover:text-primary transition-colors">{track.title}</h4>
                            <p className="text-sm text-gray-500">By {track.author?.nickname || track.author?.username}</p>
                          </div>
                          <button 
                            onClick={() => handleLike(track.id, !!track.isLiked)}
                            className={`material-symbols-outlined cursor-pointer hover:text-primary ${track.isLiked ? 'text-red-500' : 'text-gray-400'}`}
                          >
                            {track.isLiked ? 'favorite' : 'favorite_border'}
                          </button>
                        </div>
                        <div className="flex items-center gap-2 mt-3">
                          {track.genre && (
                            <span className="text-xs font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-600">{track.genre}</span>
                          )}
                          {track.bpm && (
                            <span className="text-xs font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-600">{track.bpm} BPM</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm">play_arrow</span> {track.playsCount || 0}
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm">thumb_up</span> {track.likesCount || 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-text-secondary col-span-3 text-center py-8">暂无热门作品</p>
                )}
              </div>

              <div className="flex justify-center mt-8">
                <button className="px-6 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 hover:text-primary transition-colors">Load More</button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="hidden lg:block w-1/4 space-y-8">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-900">
                <span className="material-symbols-outlined text-primary">local_fire_department</span>
                Trending Now
              </h3>
              <ul className="space-y-4">
                {trendingTracks.slice(0, 5).map((track, idx) => (
                  <li key={track.id} className="flex items-center gap-3 group cursor-pointer">
                    <span className="text-xl font-bold text-gray-200 group-hover:text-primary w-4">{idx + 1}</span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-700 group-hover:text-primary transition-colors truncate">{track.title}</h4>
                      <p className="text-xs text-gray-400">{track.playsCount || 0} plays</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};
