import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { useAuth } from '../contexts/AuthContext';
import { tracksService, uploadService } from '../services';

const genres = ['Old School', 'Trap', 'Boombap', 'Drill', 'Jazz Rap', 'Melodic', 'Lo-Fi'];

export const CreatePostPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const audioInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [bpm, setBpm] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [audioFileName, setAudioFileName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleGenreToggle = (genre: string) => {
    setSelectedGenres(prev => 
      prev.includes(genre) 
        ? prev.filter(g => g !== genre)
        : [...prev, genre]
    );
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await uploadService.uploadImage(file);
      setCoverUrl(result.url);
    } catch (err) {
      setError('封面上传失败');
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setAudioFileName(file.name);
    try {
      const result = await uploadService.uploadAudio(file);
      setAudioUrl(result.url);
    } catch (err) {
      setError('音频上传失败');
      setAudioFileName('');
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!title.trim()) {
      setError('请输入作品标题');
      return;
    }
    if (!audioUrl) {
      setError('请上传音频文件');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await tracksService.create({
        title: title.trim(),
        description: description.trim() || undefined,
        coverUrl: coverUrl || undefined,
        audioUrl,
        bpm: bpm ? parseInt(bpm) : undefined,
        genre: selectedGenres[0] || undefined,
        tags: selectedGenres,
        lyrics: lyrics.trim() || undefined,
      });
      navigate('/profile');
    } catch (err) {
      setError(err instanceof Error ? err.message : '发布失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4 sm:mb-6">
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-primary/10 flex items-center justify-center">
          <Icon name="upload" className="text-primary text-lg sm:text-xl" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-text-main">上传作品</h1>
          <p className="text-xs sm:text-sm text-text-secondary">Upload Your Track</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 text-red-600 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:gap-8 lg:grid-cols-12">
        {/* Main Content Form */}
        <div className="flex flex-col gap-4 sm:gap-6 lg:col-span-8">
          {/* Title & Tags */}
          <div className="rounded-xl bg-white p-4 sm:p-6 shadow-sm border border-gray-100">
            <input 
              className="w-full border-0 border-b-2 border-transparent bg-transparent px-0 py-2 text-xl sm:text-2xl lg:text-3xl font-black placeholder:text-gray-300 focus:border-primary focus:ring-0 text-text-main" 
              placeholder="给你的作品起个狠名字..." 
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="mt-4 sm:mt-6">
              <h3 className="mb-2 sm:mb-3 text-xs sm:text-sm font-bold text-gray-500 uppercase tracking-wider">风格标签</h3>
              <div className="flex flex-wrap gap-2">
                {genres.map(genre => (
                  <button 
                    key={genre}
                    onClick={() => handleGenreToggle(genre)}
                    className={`rounded-full border px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                      selectedGenres.includes(genre)
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-primary hover:text-primary'
                    }`}
                  >
                    {genre}
                    {selectedGenres.includes(genre) && <Icon name="check" className="ml-1 text-sm" />}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <label className="text-xs sm:text-sm font-bold text-gray-500 uppercase tracking-wider">BPM (可选)</label>
              <input 
                type="number"
                placeholder="例如: 140"
                value={bpm}
                onChange={(e) => setBpm(e.target.value)}
                className="mt-2 w-32 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>

          {/* Cover Image - Mobile */}
          <div className="lg:hidden rounded-xl bg-white p-4 shadow-sm border border-gray-100">
            <label className="block text-sm font-bold text-gray-700 mb-2">封面图片</label>
            <div 
              onClick={() => coverInputRef.current?.click()}
              className="aspect-video sm:aspect-[3/2] w-full rounded-lg bg-gray-50 border-2 border-dashed border-gray-200 flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-primary/5 transition group overflow-hidden"
            >
              {coverUrl ? (
                <img src={coverUrl} alt="Cover" className="w-full h-full object-cover" />
              ) : (
                <>
                  <div className="mb-2 h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition">
                    <Icon name="add_a_photo" className="text-gray-400 group-hover:text-primary" />
                  </div>
                  <span className="text-xs text-gray-400 group-hover:text-primary font-medium">
                    {isUploading ? '上传中...' : '点击上传封面'}
                  </span>
                </>
              )}
            </div>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverUpload}
              className="hidden"
            />
          </div>

          {/* Media Upload */}
          <div className="rounded-xl bg-white p-4 sm:p-6 shadow-sm border border-gray-100">
            <h3 className="mb-3 sm:mb-4 text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
              <Icon name="music_note" className="text-primary" /> 音频文件
            </h3>
            <div 
              onClick={() => audioInputRef.current?.click()}
              className="relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-4 sm:px-6 py-8 sm:py-10 transition hover:border-primary hover:bg-primary/5 cursor-pointer"
            >
              {audioUrl ? (
                <div className="text-center">
                  <Icon name="audio_file" className="text-4xl text-primary mb-2" />
                  <p className="text-sm font-medium text-gray-900">{audioFileName}</p>
                  <p className="text-xs text-green-500 mt-1">上传成功</p>
                </div>
              ) : (
                <>
                  <div className="rounded-full bg-white p-2.5 sm:p-3 shadow-sm">
                    <Icon name="cloud_upload" className="text-2xl sm:text-3xl text-primary" />
                  </div>
                  <div className="mt-3 sm:mt-4 text-center">
                    <p className="text-xs sm:text-sm font-medium text-gray-900">
                      {isUploading ? '上传中...' : '点击上传或拖拽文件至此'}
                    </p>
                    <p className="text-[10px] sm:text-xs text-gray-500 mt-1">支持 MP3, WAV (最大 50MB)</p>
                  </div>
                </>
              )}
            </div>
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/*"
              onChange={handleAudioUpload}
              className="hidden"
            />
          </div>

          {/* Description */}
          <div className="rounded-xl bg-white p-4 sm:p-6 shadow-sm border border-gray-100">
            <h3 className="mb-3 text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
              <Icon name="description" className="text-primary" /> 作品简介
            </h3>
            <textarea 
              className="w-full h-32 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none" 
              placeholder="介绍一下你的作品..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Lyrics Editor */}
          <div className="flex flex-col rounded-xl bg-white shadow-sm border border-gray-100 overflow-hidden h-[300px] sm:h-[400px] lg:h-[500px]">
            <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 px-3 sm:px-6 py-2.5 sm:py-3">
              <h3 className="text-sm sm:text-lg font-bold text-gray-900 flex items-center gap-2">
                <Icon name="lyrics" className="text-primary text-base sm:text-xl" /> 歌词 (可选)
              </h3>
            </div>
            <div className="relative flex-1 bg-white">
              <textarea 
                className="h-full w-full resize-none border-0 bg-transparent p-3 sm:p-6 font-body text-sm sm:text-base leading-relaxed text-gray-700 placeholder:text-gray-300 focus:ring-0" 
                placeholder="在这里写下你的 Flow...&#10;[Verse 1]&#10;麦克风握在手里..."
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value)}
              />
            </div>
          </div>

          {/* Mobile Publish Actions */}
          <div className="lg:hidden rounded-xl bg-white p-4 shadow-sm border border-gray-100">
            <div className="flex gap-3">
              <button 
                onClick={() => navigate(-1)}
                className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-gray-100 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-200"
              >
                <Icon name="arrow_back" className="text-lg" /> 取消
              </button>
              <button 
                onClick={handleSubmit}
                disabled={isSubmitting || isUploading}
                className="flex-[2] flex items-center justify-center gap-2 rounded-lg bg-primary py-3 text-sm font-bold text-white shadow-md shadow-primary/20 transition hover:bg-primary/90 disabled:opacity-50"
              >
                <Icon name="send" className="text-lg" /> {isSubmitting ? '发布中...' : '发布作品'}
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar - Desktop Only */}
        <div className="hidden lg:block lg:col-span-4 space-y-6">
          <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-100">
            <label className="block text-sm font-bold text-gray-700 mb-2">封面图片 (Cover)</label>
            <div 
              onClick={() => coverInputRef.current?.click()}
              className="aspect-square w-full rounded-lg bg-gray-50 border-2 border-dashed border-gray-200 flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-primary/5 transition group overflow-hidden"
            >
              {coverUrl ? (
                <img src={coverUrl} alt="Cover" className="w-full h-full object-cover" />
              ) : (
                <>
                  <div className="mb-2 h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition">
                    <Icon name="add_a_photo" className="text-gray-400 group-hover:text-primary" />
                  </div>
                  <span className="text-xs text-gray-400 group-hover:text-primary font-medium">
                    {isUploading ? '上传中...' : '点击上传封面'}
                  </span>
                </>
              )}
            </div>
          </div>
          
          <div className="rounded-xl bg-gradient-to-br from-primary/5 to-blue-100/30 p-5 border border-primary/10">
            <div className="flex items-center gap-2 mb-3 text-primary">
              <Icon name="lightbulb" />
              <h4 className="font-bold text-sm">发布贴士 (Tips)</h4>
            </div>
            <ul className="space-y-3">
              {[
                {i: 'format_quote', t: '使用 [Verse] 和 [Hook] 标记段落。'},
                {i: 'copyright', t: '请尊重版权，使用原创或已授权伴奏。'},
                {i: 'sentiment_satisfied', t: '保持社区友善，拒绝仇恨言论。'}
              ].map((tip, idx) => (
                <li key={idx} className="flex gap-3 text-sm text-gray-600">
                  <Icon name={tip.i} className="text-[18px] text-primary/60 shrink-0" />
                  <span>{tip.t}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-100 sticky top-24">
            <div className="space-y-4">
              <div className="pt-4 border-t border-gray-100 flex flex-col gap-3">
                <button 
                  onClick={handleSubmit}
                  disabled={isSubmitting || isUploading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-white shadow-md shadow-primary/20 transition hover:bg-primary/90 hover:shadow-lg disabled:opacity-50"
                >
                  <Icon name="send" className="text-[20px]" /> {isSubmitting ? '发布中...' : '发布作品 (Publish)'}
                </button>
                <button 
                  onClick={() => navigate(-1)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gray-100 px-4 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-200"
                >
                  <Icon name="arrow_back" className="text-[20px]" /> 取消
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
