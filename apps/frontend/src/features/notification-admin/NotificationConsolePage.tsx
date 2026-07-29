import React, { useState, useEffect } from 'react';
import {
  fetchNotificationHistory,
  fetchNotificationTemplates,
  fetchNotificationStats,
  sendTestNotification,
} from './api/notification-api';
import { NotificationRecord, NotificationTemplateItem, NotificationStats } from './types';
import { Button } from '../../shared/components/Button';

export const NotificationConsolePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'history' | 'templates' | 'stats'>('history');

  const [history, setHistory] = useState<NotificationRecord[]>([]);
  const [templates, setTemplates] = useState<NotificationTemplateItem[]>([]);
  const [stats, setStats] = useState<NotificationStats | null>(null);

  const [loading, setLoading] = useState<boolean>(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [recipient, setRecipient] = useState<string>('001098012345');

  const reloadData = () => {
    fetchNotificationHistory().then(setHistory).catch(() => {});
    fetchNotificationTemplates().then(setTemplates).catch(() => {});
    fetchNotificationStats().then(setStats).catch(() => {});
  };

  useEffect(() => {
    reloadData();
    const interval = setInterval(reloadData, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleTestSend = async () => {
    setLoading(true);
    try {
      const res = await sendTestNotification('SMS', recipient);
      setMsg(res.message);
      reloadData();
    } catch {
      setMsg('Lỗi khi phát tin nhắn thử nghiệm');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white font-heading">BẢNG QUẢN TRỊ NỀN TẢNG THÔNG BÁO ĐA KÊNH</h1>
          <p className="text-xs text-slate-400">Ủy ban nhân dân Phường Bến Nghé • Outbox Relay Worker & Multi-channel Dispatcher</p>
        </div>
        <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded-full border border-emerald-500/30 flex items-center gap-1.5">
          ● Relay Worker Running ({stats?.worker_status || 'ACTIVE'})
        </span>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-center">
          <div className="text-xs text-slate-400 font-semibold mb-1">TỔNG THÔNG BÁO ĐÃ PHÁT</div>
          <div className="text-3xl font-extrabold text-emerald-400 font-mono">{stats?.total_processed || 0}</div>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-center">
          <div className="text-xs text-slate-400 font-semibold mb-1">GỬI THẤT BẠI (RETRYING)</div>
          <div className="text-3xl font-extrabold text-amber-400 font-mono">{stats?.total_failed || 0}</div>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-center">
          <div className="text-xs text-slate-400 font-semibold mb-1">DEAD LETTER QUEUE (DLQ)</div>
          <div className="text-3xl font-extrabold text-crimson font-mono">{stats?.dlq_count || 0}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-700 mb-6 gap-4">
        <button
          onClick={() => setActiveTab('history')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'history' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          📜 Lịch sử Gửi Thông báo ({history.length})
        </button>
        <button
          onClick={() => setActiveTab('templates')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'templates' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          📄 Mẫu Thông báo Configurable ({templates.length})
        </button>
      </div>

      {msg && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-semibold flex justify-between">
          <span>✓ {msg}</span>
          <button onClick={() => setMsg(null)} className="text-xs underline">Đóng</button>
        </div>
      )}

      {/* Tab 1: History */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          {/* Send Test SMS Box */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-lg flex items-center justify-between">
            <div className="flex-1 max-w-md">
              <label className="block text-xs font-semibold text-slate-300 mb-1">Thử nghiệm gửi thông báo trực tiếp qua SMS Provider:</label>
              <input
                type="text"
                placeholder="Nhập số CCCD/SĐT công dân"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-white rounded-lg p-2 text-xs w-full font-mono"
              />
            </div>
            <Button variant="secondary" size="md" disabled={loading} onClick={handleTestSend}>
              📱 Phát Tin nhắn SMS Thử nghiệm
            </Button>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-lg">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900 text-slate-400 uppercase font-mono border-b border-slate-700">
                <tr>
                  <th className="p-3">Event Type</th>
                  <th className="p-3">Người nhận</th>
                  <th className="p-3">Kênh</th>
                  <th className="p-3">Tiêu đề / Nội dung</th>
                  <th className="p-3">Trạng thái</th>
                  <th className="p-3">Thời gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-500">Chưa có thông báo nào được phát ra</td>
                  </tr>
                ) : (
                  history.map((n) => (
                    <tr key={n.notification_id} className="hover:bg-slate-700/50">
                      <td className="p-3 font-mono text-[10px] text-amber-400">{n.event_type}</td>
                      <td className="p-3 font-mono font-bold text-white">{n.recipient}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-gov-navy text-emerald-400 text-[10px] font-bold">
                          {n.channel}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-slate-200">{n.title}</div>
                        <div className="text-[11px] text-slate-400 truncate max-w-md">{n.content}</div>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                          {n.status}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-slate-400">
                        {n.delivered_at ? new Date(n.delivered_at).toLocaleTimeString('vi-VN') : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Templates */}
      {activeTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((t) => (
            <div key={t.template_id} className="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="px-2.5 py-1 text-xs font-bold rounded bg-gov-navy text-emerald-400">
                  {t.channel}
                </span>
                <span className="text-[10px] font-mono text-slate-400">{t.template_id}</span>
              </div>
              <h3 className="font-bold text-white font-heading mb-1">{t.title_template}</h3>
              <p className="text-xs text-amber-400 font-mono mb-2">{t.event_type}</p>
              <div className="p-3 bg-slate-900 rounded-lg text-xs font-mono text-slate-300 border border-slate-700">
                {t.content_template}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
