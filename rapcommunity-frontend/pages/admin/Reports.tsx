import React, { useState, useEffect } from 'react';
import { Icon } from '../../components/Icon';
import { adminService } from '../../services';
import type { Report } from '../../services/types';

export const AdminReports: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('pending');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [handleAction, setHandleAction] = useState('warn');
  const [handleNote, setHandleNote] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState({ pending: 0, handled: 0, ignored: 0 });
  const limit = 20;

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params: { page: number; limit: number; status?: string } = { page, limit };
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await adminService.reports.getAll(params);
      setReports(res.data);
      setTotal(res.total);
      
      // Fetch stats for all statuses
      const [pendingRes, handledRes, ignoredRes] = await Promise.all([
        adminService.reports.getAll({ status: 'pending', limit: 1 }),
        adminService.reports.getAll({ status: 'handled', limit: 1 }),
        adminService.reports.getAll({ status: 'ignored', limit: 1 }),
      ]);
      setStats({
        pending: pendingRes.total,
        handled: handledRes.total,
        ignored: ignoredRes.total,
      });
    } catch (err) {
      console.error('Failed to fetch reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [page, statusFilter]);

  const handleHandle = async () => {
    if (!selectedReport) return;
    try {
      await adminService.reports.handle(String(selectedReport.id), { action: handleAction, note: handleNote });
      setShowModal(false);
      setSelectedReport(null);
      setHandleAction('warn');
      setHandleNote('');
      fetchReports();
    } catch (err) {
      console.error('Failed to handle report:', err);
    }
  };

  const handleIgnore = async (reportId: number) => {
    try {
      await adminService.reports.ignore(String(reportId));
      fetchReports();
    } catch (err) {
      console.error('Failed to ignore report:', err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <span className="px-2 py-0.5 text-xs font-bold rounded bg-yellow-100 text-yellow-700">待处理</span>;
      case 'handled': return <span className="px-2 py-0.5 text-xs font-bold rounded bg-green-100 text-green-700">已处理</span>;
      case 'ignored': return <span className="px-2 py-0.5 text-xs font-bold rounded bg-gray-100 text-gray-700">已忽略</span>;
      default: return null;
    }
  };

  const getTargetIcon = (type: string) => {
    switch (type) {
      case 'user': return 'person';
      case 'post': return 'article';
      case 'track': return 'music_note';
      case 'comment': return 'chat';
      default: return 'help';
    }
  };

  const getReasonColor = (reason: string) => {
    switch (reason) {
      case 'spam': return 'bg-blue-100 text-blue-700';
      case 'porn': return 'bg-pink-100 text-pink-700';
      case 'violence': return 'bg-red-100 text-red-700';
      case 'politics': return 'bg-purple-100 text-purple-700';
      case 'fraud': return 'bg-orange-100 text-orange-700';
      case 'infringement': return 'bg-yellow-100 text-yellow-700';
      case 'abuse': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const reasonLabels: Record<string, string> = {
    spam: '垃圾广告',
    porn: '色情低俗',
    violence: '暴力血腥',
    politics: '政治敏感',
    fraud: '欺诈骗钱',
    infringement: '侵权抄袭',
    abuse: '人身攻击',
    misinformation: '虚假信息',
    other: '其他',
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div 
          onClick={() => { setStatusFilter('pending'); setPage(1); }}
          className={`bg-white dark:bg-gray-900 rounded-xl p-4 border cursor-pointer transition-colors ${statusFilter === 'pending' ? 'border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20' : 'border-gray-200 dark:border-gray-800 hover:border-yellow-200'}`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
              <Icon name="pending" className="text-xl text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-main dark:text-white">{stats.pending}</p>
              <p className="text-xs text-text-secondary">待处理</p>
            </div>
          </div>
        </div>
        <div 
          onClick={() => { setStatusFilter('handled'); setPage(1); }}
          className={`bg-white dark:bg-gray-900 rounded-xl p-4 border cursor-pointer transition-colors ${statusFilter === 'handled' ? 'border-green-400 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-gray-800 hover:border-green-200'}`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <Icon name="check_circle" className="text-xl text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-main dark:text-white">{stats.handled}</p>
              <p className="text-xs text-text-secondary">已处理</p>
            </div>
          </div>
        </div>
        <div 
          onClick={() => { setStatusFilter('ignored'); setPage(1); }}
          className={`bg-white dark:bg-gray-900 rounded-xl p-4 border cursor-pointer transition-colors ${statusFilter === 'ignored' ? 'border-gray-400 bg-gray-50 dark:bg-gray-800' : 'border-gray-200 dark:border-gray-800 hover:border-gray-300'}`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
              <Icon name="do_not_disturb" className="text-xl text-gray-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-main dark:text-white">{stats.ignored}</p>
              <p className="text-xs text-text-secondary">已忽略</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reports List */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 divide-y divide-gray-100 dark:divide-gray-800">
        {loading ? (
          <div className="p-8 text-center text-text-secondary">加载中...</div>
        ) : reports.length === 0 ? (
          <div className="p-8 text-center text-text-secondary">
            <Icon name="inbox" className="text-4xl mb-2" />
            <p>暂无{statusFilter === 'pending' ? '待处理' : statusFilter === 'handled' ? '已处理' : '已忽略'}的举报</p>
          </div>
        ) : (
          reports.map((report) => (
            <div key={report.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
              <div className="flex gap-4">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  report.targetType === 'user' ? 'bg-blue-100 text-blue-600' :
                  report.targetType === 'post' ? 'bg-green-100 text-green-600' :
                  report.targetType === 'track' ? 'bg-purple-100 text-purple-600' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  <Icon name={getTargetIcon(report.targetType)} className="text-xl" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2 py-0.5 text-xs font-bold rounded ${getReasonColor(report.reason)}`}>
                      {reasonLabels[report.reason] || report.reason}
                    </span>
                    {getStatusBadge(report.status)}
                  </div>
                  <p className="mt-1 font-medium text-text-main dark:text-white">
                    举报{report.targetType === 'user' ? '用户' : report.targetType === 'post' ? '帖子' : report.targetType === 'track' ? '作品' : '评论'}
                  </p>
                  <p className="mt-1 text-sm text-text-secondary line-clamp-2">{report.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-text-secondary">
                    <span className="flex items-center gap-1">
                      <img src={report.reporter?.avatar || '/default-avatar.png'} alt="" className="w-4 h-4 rounded-full" />
                      {report.reporter?.nickname}
                    </span>
                    <span>{new Date(report.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                {report.status === 'pending' && (
                  <div className="flex items-start gap-2">
                    <button 
                      onClick={() => { setSelectedReport(report); setShowModal(true); }}
                      className="px-3 py-1.5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-hover transition-colors"
                    >
                      处理
                    </button>
                    <button 
                      onClick={() => handleIgnore(report.id)}
                      className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-text-secondary text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    >
                      忽略
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {total > limit && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-text-secondary">显示 {(page - 1) * limit + 1}-{Math.min(page * limit, total)} 共 {total} 条</span>
          <div className="flex gap-2">
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 rounded border border-gray-200 dark:border-gray-700 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
            >上一页</button>
            <button 
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1 rounded border border-gray-200 dark:border-gray-700 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
            >下一页</button>
          </div>
        </div>
      )}

      {/* Handle Modal */}
      {showModal && selectedReport && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white dark:bg-gray-900 rounded-xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-text-main dark:text-white">处理举报</h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
                <Icon name="close" className="text-xl" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm text-text-secondary">举报原因</p>
                <p className="font-medium text-text-main dark:text-white">{reasonLabels[selectedReport.reason] || selectedReport.reason}</p>
                <p className="text-sm text-text-secondary mt-2">{selectedReport.description}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-main dark:text-white mb-2">处理方式</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input type="radio" name="action" value="warn" checked={handleAction === 'warn'} onChange={(e) => setHandleAction(e.target.value)} className="text-primary" />
                    <span className="text-sm">警告用户</span>
                  </label>
                  <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input type="radio" name="action" value="hide" checked={handleAction === 'hide'} onChange={(e) => setHandleAction(e.target.value)} className="text-primary" />
                    <span className="text-sm">隐藏内容</span>
                  </label>
                  <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input type="radio" name="action" value="delete" checked={handleAction === 'delete'} onChange={(e) => setHandleAction(e.target.value)} className="text-primary" />
                    <span className="text-sm">删除内容</span>
                  </label>
                  <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input type="radio" name="action" value="ban" checked={handleAction === 'ban'} onChange={(e) => setHandleAction(e.target.value)} className="text-primary" />
                    <span className="text-sm">封禁用户</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-main dark:text-white mb-1">处理备注</label>
                <textarea 
                  value={handleNote}
                  onChange={(e) => setHandleNote(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                  rows={3}
                  placeholder="可选，填写处理说明..."
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-text-main dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                取消
              </button>
              <button onClick={handleHandle} className="flex-1 px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors">
                确认处理
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
