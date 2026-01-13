import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    account: '',
    password: '',
    username: '',
    confirmPassword: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isRegister) {
        if (formData.password !== formData.confirmPassword) {
          setError('两次输入的密码不一致');
          setIsLoading(false);
          return;
        }
        await register({
          username: formData.username,
          password: formData.password,
          email: formData.account.includes('@') ? formData.account : undefined,
          phone: !formData.account.includes('@') ? formData.account : undefined,
        });
      } else {
        await login({
          account: formData.account,
          password: formData.password,
        });
      }
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen flex flex-col">
       <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-[#e6e6f4] dark:border-[#2d2d4d] px-10 py-3 bg-white dark:bg-background-dark z-10">
        <div className="flex items-center gap-4 text-[#0d0d1c] dark:text-white">
          <div className="size-6 text-primary">
            <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path d="M8.57829 8.57829C5.52816 11.6284 3.451 15.5145 2.60947 19.7452C1.76794 23.9758 2.19984 28.361 3.85056 32.3462C5.50128 36.3314 8.29667 39.7376 11.8832 42.134C15.4698 44.5305 19.6865 45.8096 24 45.8096C28.3135 45.8096 32.5302 44.5305 36.1168 42.134C39.7033 39.7375 42.4987 36.3314 44.1494 32.3462C45.8002 28.361 46.2321 23.9758 45.3905 19.7452C44.549 15.5145 42.4718 11.6284 39.4217 8.57829L24 24L8.57829 8.57829Z" fill="currentColor"></path>
            </svg>
          </div>
          <h2 className="text-lg font-bold leading-tight tracking-[-0.015em] font-display">Rap Community</h2>
        </div>
        <div className="flex flex-1 justify-end gap-8">
            <button 
                onClick={() => navigate('/')}
                className="flex min-w-[84px] cursor-pointer items-center justify-center rounded-lg h-10 px-4 bg-primary text-white text-sm font-bold leading-normal tracking-[0.015em]"
            >
                <span>返回首页</span>
            </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6 lg:p-12 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10 dark:opacity-20 pointer-events-none">
          <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-primary rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-primary rounded-full blur-[120px]"></div>
        </div>

        <div className="relative z-10 w-full max-w-[1000px] flex flex-col md:flex-row bg-white dark:bg-[#1a1a35] rounded-xl overflow-hidden shadow-2xl min-h-[600px]">
          <div className="hidden md:flex md:w-1/2 relative bg-primary overflow-hidden">
            <div 
                className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-60" 
                style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAIvxX0vYiwzvySM1KhqbzSsG_HUvuK_6tHV5R2iezvmDINche2jptfJWVBDCxX17vXKVv_x77o4HjmT0aN7-vE5E9LTvWKVnkadN6ADzyxRMwWgxs_2Qxj64sdzXz_Kn8yTbSivx0NvvT2eoNhtQNpf6AGK_IDWdMnHY1MsW9zvXR55FLdA1lLhXkW01akAPpQfJrvT5Da7o2aBlVH6Ggjc5fwEo2wHJ56_ujziMjyDs1C_YcUdom96PaFm4_8mATmkrqK3FshSA")'}}
            ></div>
            <div className="relative z-10 flex flex-col justify-end p-12 text-white">
              <h3 className="text-4xl font-bold mb-4 font-display leading-tight">FLOW YOUR SOUL.<br/>JOIN THE PACK.</h3>
              <p className="text-white/80 text-lg">非营利说唱文化社区，连接每一个热爱说唱的声音。</p>
              <div className="mt-8 flex gap-4">
                <div className="flex flex-col">
                  <span className="text-2xl font-bold font-display">12k+</span>
                  <span className="text-xs opacity-70">社区成员</span>
                </div>
                <div className="w-px h-8 bg-white/20"></div>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold font-display">500+</span>
                  <span className="text-xs opacity-70">原创曲目</span>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full md:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
            <div className="mb-8">
              <h4 className="text-primary text-sm font-bold leading-normal tracking-[0.015em] mb-2 uppercase">欢迎来到说唱社区</h4>
              <h1 className="text-2xl font-bold text-[#0d0d1c] dark:text-white">
                {isRegister ? '创建账号' : '欢迎回来'}
              </h1>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {error}
              </div>
            )}

            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
              {isRegister && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#0d0d1c] dark:text-gray-300 text-sm font-medium leading-normal ml-1">用户名</label>
                  <input 
                    className="flex w-full rounded-lg text-[#0d0d1c] dark:text-white focus:outline-0 focus:ring-1 focus:ring-primary border border-[#cecee9] dark:border-[#3d3d5d] bg-white dark:bg-[#0f0f23] h-12 placeholder:text-[#a0a0c0] px-4 py-2 text-base font-normal" 
                    type="text" 
                    placeholder="请输入用户名"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    required={isRegister}
                  />
                </div>
              )}
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[#0d0d1c] dark:text-gray-300 text-sm font-medium leading-normal ml-1">
                  {isRegister ? '邮箱 / 手机号' : '用户名 / 邮箱 / 手机号'}
                </label>
                <input 
                  className="flex w-full rounded-lg text-[#0d0d1c] dark:text-white focus:outline-0 focus:ring-1 focus:ring-primary border border-[#cecee9] dark:border-[#3d3d5d] bg-white dark:bg-[#0f0f23] h-12 placeholder:text-[#a0a0c0] px-4 py-2 text-base font-normal" 
                  type="text" 
                  placeholder={isRegister ? '请输入邮箱或手机号' : '请输入用户名、邮箱或手机号'}
                  value={formData.account}
                  onChange={(e) => setFormData({ ...formData, account: e.target.value })}
                  required
                />
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[#0d0d1c] dark:text-gray-300 text-sm font-medium leading-normal ml-1">密码</label>
                <input 
                  className="flex w-full rounded-lg text-[#0d0d1c] dark:text-white focus:outline-0 focus:ring-1 focus:ring-primary border border-[#cecee9] dark:border-[#3d3d5d] bg-white dark:bg-[#0f0f23] h-12 placeholder:text-[#a0a0c0] px-4 py-2 text-base font-normal" 
                  type="password" 
                  placeholder="请输入您的密码"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
              </div>

              {isRegister && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#0d0d1c] dark:text-gray-300 text-sm font-medium leading-normal ml-1">确认密码</label>
                  <input 
                    className="flex w-full rounded-lg text-[#0d0d1c] dark:text-white focus:outline-0 focus:ring-1 focus:ring-primary border border-[#cecee9] dark:border-[#3d3d5d] bg-white dark:bg-[#0f0f23] h-12 placeholder:text-[#a0a0c0] px-4 py-2 text-base font-normal" 
                    type="password" 
                    placeholder="请再次输入密码"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    required={isRegister}
                  />
                </div>
              )}

              {!isRegister && (
                <div className="flex items-center justify-between mt-1">
                  <label className="flex items-center gap-2 cursor-pointer group">
                      <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary" />
                      <span className="text-sm text-[#47479e] dark:text-gray-400 group-hover:text-primary transition-colors">记住我</span>
                  </label>
                  <a href="#" className="text-sm text-primary font-medium hover:underline">忘记密码?</a>
                </div>
              )}

              <button 
                type="submit" 
                disabled={isLoading}
                className="flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 mt-4 bg-primary text-white text-base font-bold leading-normal tracking-[0.015em] hover:bg-blue-700 transition-all shadow-md active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="truncate">
                  {isLoading ? '处理中...' : (isRegister ? '立即注册' : '立即登录')}
                </span>
              </button>
            </form>

            <div className="mt-6 text-center">
              <button 
                onClick={() => {
                  setIsRegister(!isRegister);
                  setError('');
                }}
                className="text-sm text-primary hover:underline"
              >
                {isRegister ? '已有账号？立即登录' : '没有账号？立即注册'}
              </button>
            </div>

             <p className="mt-10 text-center text-xs text-[#47479e] dark:text-gray-500">
                登录即代表您同意 <a href="#" className="text-primary hover:underline">用户协议</a> 和 <a href="#" className="text-primary hover:underline">隐私政策</a>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
