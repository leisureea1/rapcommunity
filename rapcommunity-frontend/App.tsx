import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { AdminLayout } from './components/AdminLayout';
import { ProfilePage } from './pages/Profile';
import { ForumPage } from './pages/Forum';
import { LoginPage } from './pages/Login';
import { ChatPage } from './pages/Chat';
import { AiToolsPage } from './pages/Tools';
import { CreatePostPage } from './pages/CreatePost';
import { DiscoveryPage } from './pages/Discovery';
import { NewPostPage } from './pages/NewPost';
import { PostDetailPage } from './pages/PostDetail';
import { AdminDashboard, AdminUsers, AdminPosts, AdminTracks, AdminComments, AdminReports } from './pages/admin';

const App: React.FC = () => {
  return (
    <AuthProvider>
    <BrowserRouter>
      <Routes>
        {/* 登录页不使用 Layout */}
        <Route path="/login" element={<LoginPage />} />
        
        {/* 管理后台路由 */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="posts" element={<AdminPosts />} />
          <Route path="tracks" element={<AdminTracks />} />
          <Route path="comments" element={<AdminComments />} />
          <Route path="reports" element={<AdminReports />} />
        </Route>
        
        {/* 其他页面使用 Layout 包裹 */}
        <Route element={<Layout />}>
          <Route path="/" element={<ForumPage />} />
          <Route path="/forum" element={<ForumPage />} />
          <Route path="/discovery" element={<DiscoveryPage />} />
          <Route path="/tools" element={<AiToolsPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/:id" element={<ProfilePage />} />
          <Route path="/upload" element={<CreatePostPage />} />
          <Route path="/new-post" element={<NewPostPage />} />
          <Route path="/post/:id" element={<PostDetailPage />} />
          
          {/* 404 重定向到首页 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
