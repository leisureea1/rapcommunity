import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { useAuth } from '../contexts/AuthContext';
import { messagesService, notificationsService, usersService } from '../services';
import type { Conversation, Message } from '../services/types';

export const ChatPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const targetUserId = searchParams.get('user');
  const { isAuthenticated, user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadConversations();
    loadUnreadCount();
  }, [isAuthenticated, navigate]);

  // 处理 URL 参数中的目标用户
  useEffect(() => {
    if (targetUserId && isAuthenticated && !isLoading) {
      startConversationWithUser(targetUserId);
    }
  }, [targetUserId, isAuthenticated, isLoading]);

  const startConversationWithUser = async (userId: string) => {
    try {
      // 先检查是否已有与该用户的会话
      const existingConv = conversations.find(conv => 
        conv.participants?.some(p => p.id === userId)
      );
      
      if (existingConv) {
        setSelectedConversation(existingConv);
      } else {
        // 创建新会话
        const newConv = await messagesService.createConversation(userId);
        setConversations(prev => [newConv, ...prev]);
        setSelectedConversation(newConv);
      }
      // 清除 URL 参数
      navigate('/chat', { replace: true });
    } catch (err) {
      console.error('Failed to start conversation:', err);
    }
  };

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id);
    }
  }, [selectedConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversations = async () => {
    setIsLoading(true);
    try {
      const response = await messagesService.getConversations({ limit: 50 });
      const convList = (response as any).items || response.data || [];
      setConversations(convList);
      // 如果没有 targetUserId 且有会话，自动选择第一个
      if (!targetUserId && convList.length > 0 && !selectedConversation) {
        setSelectedConversation(convList[0]);
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const response = await messagesService.getMessages(conversationId, { limit: 50 });
      const msgList = (response as any).items || response.data || [];
      setMessages(msgList);
      // 标记已读
      await messagesService.markAsRead(conversationId);
    } catch (err) {
      console.error('Failed to load messages:', err);
    }
  };

  const loadUnreadCount = async () => {
    try {
      const response = await messagesService.getUnreadCount();
      setUnreadCount((response as any).total || response.count || 0);
    } catch (err) {
      console.error('Failed to load unread count:', err);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || isSending) return;

    setIsSending(true);
    try {
      const message = await messagesService.sendMessage(selectedConversation.id, {
        content: newMessage.trim(),
        type: 'text',
      });
      setMessages(prev => [...prev, message]);
      setNewMessage('');
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setIsSending(false);
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    
    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    if (hours < 48) return '昨天';
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
  };

  const getOtherParticipant = (conversation: any) => {
    // 后端返回 otherUser 字段
    if (conversation.otherUser) {
      return conversation.otherUser;
    }
    // 兼容 participants 数组格式
    return conversation.participants?.find((p: any) => p.id !== user?.id) || conversation.participants?.[0];
  };

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-background-light dark:bg-background-dark">
      {/* Sidebar */}
      <aside className="w-[320px] hidden md:flex flex-col border-r border-gray-200 dark:border-gray-800 bg-card-light dark:bg-card-dark z-10">
        <div className="p-4 space-y-1">
          <h2 className="px-4 py-2 text-xs font-bold text-text-secondary uppercase tracking-wider">通知</h2>
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-background-light dark:hover:bg-[#334155] transition-colors cursor-pointer group">
            <Icon name="notifications" className="text-text-secondary group-hover:text-primary transition-colors" />
            <span className="text-sm font-medium text-text-main dark:text-white flex-1">系统通知</span>
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{unreadCount}</span>
            )}
          </div>
        </div>
        <div className="h-px bg-gray-200 dark:bg-gray-800 mx-4 my-2"></div>
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between px-6 py-2">
            <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider">私信</h2>
            <button className="text-primary hover:bg-primary/10 p-1 rounded transition-colors">
              <Icon name="add" className="text-[18px]" />
            </button>
          </div>
          <div className="overflow-y-auto px-3 pb-4 space-y-1">
            {isLoading ? (
              Array(3).fill(0).map((_, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 animate-pulse">
                  <div className="w-10 h-10 rounded-full bg-gray-200"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                    <div className="h-3 bg-gray-200 rounded w-32"></div>
                  </div>
                </div>
              ))
            ) : conversations.length > 0 ? (
              conversations.map((conv) => {
                const other = getOtherParticipant(conv);
                return (
                  <div 
                    key={conv.id} 
                    onClick={() => setSelectedConversation(conv)}
                    className={`cursor-pointer flex items-center gap-3 p-3 rounded-lg border-l-4 ${
                      selectedConversation?.id === conv.id 
                        ? 'bg-primary/10 border-primary' 
                        : 'hover:bg-background-light dark:hover:bg-[#334155] border-transparent'
                    } transition-colors`}
                  >
                    <div className="relative flex-shrink-0">
                      <div 
                        className="bg-center bg-no-repeat bg-cover rounded-full size-10" 
                        style={{backgroundImage: `url("${other?.avatar || 'https://via.placeholder.com/40'}")`}}
                      ></div>
                      {conv.unreadCount > 0 && (
                        <span className="absolute bottom-0 right-0 size-2.5 bg-green-500 border-2 border-white rounded-full"></span>
                      )}
                    </div>
                    <div className="flex flex-col flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-0.5">
                        <p className="text-text-main dark:text-white text-sm font-bold truncate">
                          {other?.nickname || other?.username || '未知用户'}
                        </p>
                        <span className="text-[11px] text-text-secondary font-medium">
                          {conv.lastMessage ? formatTime(conv.lastMessage.createdAt) : ''}
                        </span>
                      </div>
                      <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'text-text-main font-medium dark:text-white' : 'text-text-secondary'}`}>
                        {conv.lastMessage?.content || '暂无消息'}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-text-secondary">
                <Icon name="chat" className="text-3xl mb-2" />
                <p className="text-sm">暂无私信</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark relative">
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="h-16 flex items-center justify-between px-6 bg-card-light dark:bg-card-dark border-b border-gray-200 dark:border-gray-800 flex-none">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div 
                    className="bg-center bg-no-repeat bg-cover rounded-full size-9" 
                    style={{backgroundImage: `url("${getOtherParticipant(selectedConversation)?.avatar || 'https://via.placeholder.com/36'}")`}}
                  ></div>
                  <span className="absolute bottom-0 right-0 size-2 bg-green-500 border-2 border-white rounded-full"></span>
                </div>
                <div className="flex flex-col">
                  <h1 className="text-text-main dark:text-white text-sm font-bold leading-tight">
                    {getOtherParticipant(selectedConversation)?.nickname || getOtherParticipant(selectedConversation)?.username || '未知用户'}
                  </h1>
                  <p className="text-text-secondary text-xs">在线</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button className="text-text-secondary hover:text-primary transition-colors">
                  <Icon name="search" />
                </button>
                <button className="text-text-secondary hover:text-primary transition-colors">
                  <Icon name="more_vert" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {messages.map((msg, idx) => {
                const isOwn = msg.senderId === user?.id;
                const showDate = idx === 0 || 
                  new Date(msg.createdAt).toDateString() !== new Date(messages[idx - 1].createdAt).toDateString();
                
                return (
                  <React.Fragment key={msg.id}>
                    {showDate && (
                      <div className="flex justify-center">
                        <span className="bg-gray-100 dark:bg-[#334155] text-text-secondary text-[11px] px-3 py-1 rounded-full font-medium">
                          {new Date(msg.createdAt).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' })}
                        </span>
                      </div>
                    )}
                    <div className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}>
                      <div 
                        className="bg-center bg-no-repeat bg-cover rounded-full size-8 flex-shrink-0 mt-1" 
                        style={{backgroundImage: `url("${isOwn ? user?.avatar : msg.sender?.avatar || 'https://via.placeholder.com/32'}")`}}
                      ></div>
                      <div className={`${isOwn ? 'bg-primary' : 'bg-white dark:bg-card-dark border border-gray-200 dark:border-none'} p-3.5 rounded-2xl ${isOwn ? 'rounded-tr-sm' : 'rounded-tl-sm'} shadow-sm max-w-[70%]`}>
                        <p className={`${isOwn ? 'text-white' : 'text-text-main dark:text-gray-200'} text-sm leading-relaxed`}>
                          {msg.isRecalled ? '消息已撤回' : msg.content}
                        </p>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 bg-card-light dark:bg-card-dark border-t border-gray-200 dark:border-gray-800 flex-none">
              <div className="flex items-center gap-3 px-4 py-2 bg-background-light dark:bg-[#334155] rounded-xl border border-transparent focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20 transition-all">
                <button className="text-text-secondary hover:text-primary transition-colors">
                  <Icon name="add_circle" className="text-[22px]" />
                </button>
                <input 
                  className="flex-1 bg-transparent border-none focus:ring-0 text-text-main dark:text-white placeholder:text-text-secondary text-sm h-10" 
                  placeholder="发送消息..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                />
                <button className="text-text-secondary hover:text-primary transition-colors">
                  <Icon name="sentiment_satisfied" className="text-[22px]" />
                </button>
                <button 
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || isSending}
                  className="text-primary hover:text-primary-hover transition-colors disabled:opacity-50"
                >
                  <Icon name="send" className="text-[22px]" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-text-secondary">
            <div className="text-center">
              <Icon name="chat" className="text-6xl mb-4" />
              <p>选择一个会话开始聊天</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
