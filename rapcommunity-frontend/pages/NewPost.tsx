import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { useAuth } from '../contexts/AuthContext';
import { postsService, categoriesService, uploadService } from '../services';
import type { Category } from '../services/types';

export const NewPostPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadCategories();
  }, [isAuthenticated, navigate]);

  const loadCategories = async () => {
    try {
      const data = await categoriesService.getAll();
      setCategories(data);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      const uploadPromises = Array.from(files).map(file => uploadService.uploadImage(file));
      const results = await Promise.all(uploadPromises);
      setImages(prev => [...prev, ...results.map(r => r.url)]);
    } catch (err) {
      console.error('Failed to upload images:', err);
      setError('图片上传失败');
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('请输入标题');
      return;
    }
    if (!content.trim()) {
      setError('请输入内容');
      return;
    }
    
    // 检查是否选择了有效分类
    const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(selectedCategory);
    if (!isValidUUID) {
      setError('请选择一个板块分类');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await postsService.create({
        title: title.trim(),
        content: content.trim(),
        categoryId: selectedCategory,
      });
      navigate('/forum');
    } catch (err) {
      setError(err instanceof Error ? err.message : '发布失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const defaultCategories = [
    { id: "new-release", name: "新歌发布", icon: "music_note" },
    { id: "lyrics", name: "歌词研习", icon: "edit_note" },
    { id: "flow", name: "Flow押韵", icon: "waves" },
    { id: "equipment", name: "设备录音", icon: "mic" },
    { id: "history", name: "嘻哈历史", icon: "history_edu" },
    { id: "events", name: "演出活动", icon: "campaign" },
    { id: "trade", name: "闲置交易", icon: "shopping_bag" },
    { id: "chat", name: "灌水闲聊", icon: "chat" }
  ];

  const displayCategories = categories.length > 0 ? categories : defaultCategories;

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-4 sm:space-y-6">
          {/* Header */}
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Icon name="edit_square" className="text-primary text-lg sm:text-xl" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-text-main">发布新帖</h1>
              <p className="text-xs sm:text-sm text-text-secondary">New Post</p>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600 text-sm">
              {error}
            </div>
          )}

          {/* Title Input */}
          <div className="bg-card-light rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
            <label className="block text-sm font-bold text-text-main mb-2">
              帖子标题 <span className="text-text-secondary font-normal">(Title)</span>
            </label>
            <input
              type="text"
              placeholder="输入一个吸引眼球的标题..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg border border-gray-200 bg-white text-text-main placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all text-base sm:text-lg"
            />
          </div>

          {/* Category Selection */}
          <div className="bg-card-light rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
            <label className="block text-sm font-bold text-text-main mb-3">
              选择板块 <span className="text-text-secondary font-normal">(Category)</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
              {displayCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-lg border text-xs sm:text-sm font-medium transition-all ${
                    selectedCategory === cat.id
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-gray-200 bg-white text-text-secondary hover:border-primary/50 hover:text-primary'
                  }`}
                >
                  <Icon name={cat.icon || 'tag'} className="text-base sm:text-lg" />
                  <span className="truncate">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Content Editor */}
          <div className="bg-card-light rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 px-3 sm:px-4 py-2.5 sm:py-3">
              <span className="text-xs sm:text-sm font-bold text-text-main">
                正文内容 <span className="text-text-secondary font-normal">(Content)</span>
              </span>
              <div className="flex items-center gap-0.5 sm:gap-1">
                <button className="p-1 sm:p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-primary transition-colors">
                  <Icon name="format_bold" className="text-base sm:text-lg" />
                </button>
                <button className="p-1 sm:p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-primary transition-colors">
                  <Icon name="format_italic" className="text-base sm:text-lg" />
                </button>
                <button className="hidden sm:block p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-primary transition-colors">
                  <Icon name="format_list_bulleted" className="text-lg" />
                </button>
                <div className="w-px h-4 sm:h-5 bg-gray-200 mx-1"></div>
                <button className="p-1 sm:p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-primary transition-colors">
                  <Icon name="link" className="text-base sm:text-lg" />
                </button>
              </div>
            </div>
            <textarea
              placeholder="分享你的想法、问题或作品...&#10;&#10;支持 Markdown 格式"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full h-60 sm:h-80 px-3 sm:px-4 py-3 sm:py-4 bg-white text-text-main placeholder:text-gray-400 focus:outline-none resize-none text-sm sm:text-base leading-relaxed"
            />
          </div>

          {/* Attachments */}
          <div className="bg-card-light rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
            <label className="block text-sm font-bold text-text-main mb-3">
              附件 <span className="text-text-secondary font-normal">(可选)</span>
            </label>
            
            {images.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {images.map((url, idx) => (
                  <div key={idx} className="relative group">
                    <img src={url} alt={`Attachment ${idx + 1}`} className="w-20 h-20 object-cover rounded-lg" />
                    <button
                      onClick={() => setImages(prev => prev.filter((_, i) => i !== idx))}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Icon name="close" className="text-sm" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label className="border-2 border-dashed border-gray-200 rounded-lg p-6 sm:p-8 text-center hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer group block">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gray-100 group-hover:bg-white group-hover:shadow-sm flex items-center justify-center mx-auto mb-2 sm:mb-3 transition-all">
                <Icon name="attach_file" className="text-xl sm:text-2xl text-gray-400 group-hover:text-primary" />
              </div>
              <p className="text-xs sm:text-sm text-text-secondary">
                点击或拖拽上传图片
              </p>
              <p className="text-[10px] sm:text-xs text-gray-400 mt-1">
                支持 JPG, PNG (最大 20MB)
              </p>
            </label>
          </div>

          {/* Mobile Publish Actions */}
          <div className="lg:hidden bg-card-light rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex gap-3">
              <button 
                onClick={() => navigate(-1)}
                className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-text-main rounded-lg py-3 font-medium transition-colors"
              >
                <Icon name="arrow_back" className="text-lg" />
                取消
              </button>
              <button 
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-[2] flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white rounded-lg py-3 font-bold shadow-md shadow-primary/20 transition-all disabled:opacity-50"
              >
                <Icon name="send" className="text-lg" />
                {isSubmitting ? '发布中...' : '发布帖子'}
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar - Desktop Only */}
        <aside className="hidden lg:block lg:col-span-4 space-y-6">
          {/* Publish Actions */}
          <div className="bg-card-light rounded-xl shadow-sm border border-gray-200 p-5 sticky top-24">
            <div className="space-y-4">
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <button 
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white rounded-lg py-3 font-bold shadow-md shadow-primary/20 transition-all hover:shadow-lg disabled:opacity-50"
                >
                  <Icon name="send" className="text-lg" />
                  {isSubmitting ? '发布中...' : '发布帖子'}
                </button>
                <button 
                  onClick={() => navigate(-1)}
                  className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-text-main rounded-lg py-3 font-medium transition-colors"
                >
                  <Icon name="arrow_back" className="text-lg" />
                  取消
                </button>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-gradient-to-br from-primary/5 to-blue-100/30 rounded-xl p-5 border border-primary/10">
            <div className="flex items-center gap-2 mb-3 text-primary">
              <Icon name="lightbulb" />
              <h4 className="font-bold text-sm">发帖贴士</h4>
            </div>
            <ul className="space-y-3">
              {[
                { icon: 'title', text: '标题简洁明了，让人一眼看懂主题' },
                { icon: 'category', text: '选择正确的板块，方便他人找到' },
                { icon: 'sentiment_satisfied', text: '保持友善，尊重每一位社区成员' }
              ].map((tip, idx) => (
                <li key={idx} className="flex gap-3 text-sm text-gray-600">
                  <Icon name={tip.icon} className="text-lg text-primary/60 shrink-0" />
                  <span>{tip.text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Community Rules */}
          <div className="bg-card-light rounded-xl shadow-sm border border-gray-200 p-5">
            <h4 className="font-bold text-text-main mb-3 flex items-center gap-2">
              <Icon name="gavel" className="text-primary" />
              社区规则
            </h4>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li className="flex items-start gap-2">
                <Icon name="check_circle" className="text-green-500 text-base mt-0.5" />
                <span>禁止发布违法、色情、暴力内容</span>
              </li>
              <li className="flex items-start gap-2">
                <Icon name="check_circle" className="text-green-500 text-base mt-0.5" />
                <span>转载内容请注明出处</span>
              </li>
              <li className="flex items-start gap-2">
                <Icon name="check_circle" className="text-green-500 text-base mt-0.5" />
                <span>禁止人身攻击和恶意引战</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};
