import React, { useState, useEffect } from 'react';
import {
  fetchWaitingQueue,
  fetchCurrentServing,
  callNextCitizen,
  startService,
  completeService,
  markNoShow,
  QueueEntry,
} from './api/queue-api';
import { Button } from '../../shared/components/Button';

export const OfficerQueueConsolePage: React.FC = () => {
  const [waitingList, setWaitingList] = useState<QueueEntry[]>([]);
  const [currentServing, setCurrentServing] = useState<QueueEntry | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const reloadQueue = async () => {
    try {
      const waiting = await fetchWaitingQueue();
      const serving = await fetchCurrentServing();
      setWaitingList(waiting);
      setCurrentServing(serving.length > 0 ? serving[0] : null);
    } catch {
      setErrorMsg('Không thể nạp dữ liệu hàng đợi');
    }
  };

  useEffect(() => {
    reloadQueue();
    const interval = setInterval(reloadQueue, 3000); // 3-sec Auto Poll for Real-time Queue
    return () => clearInterval(interval);
  }, []);

  const handleCallNext = async (id?: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      await callNextCitizen(id);
      await reloadQueue();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail?.detail || 'Lỗi khi gọi số tiếp theo');
    } finally {
      setLoading(false);
    }
  };

  const handleStartService = async () => {
    if (!currentServing) return;
    setLoading(true);
    try {
      await startService(currentServing.appointment_id);
      await reloadQueue();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail?.detail || 'Lỗi khi bắt đầu dịch vụ');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteService = async () => {
    if (!currentServing) return;
    setLoading(true);
    try {
      await completeService(currentServing.appointment_id);
      await reloadQueue();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail?.detail || 'Lỗi khi hoàn thành dịch vụ');
    } finally {
      setLoading(false);
    }
  };

  const handleNoShow = async () => {
    if (!currentServing) return;
    setLoading(true);
    try {
      await markNoShow(currentServing.appointment_id);
      await reloadQueue();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail?.detail || 'Lỗi khi đánh dấu vắng mặt');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left 2 Cols: Main Counter Call Console */}
      <div className="lg:col-span-2 space-y-6">
        {/* Active Serving Card */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl">
          <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              LƯỢT ĐANG PHỤC VỤ (QUẦY SỐ 01)
            </span>
            {currentServing && (
              <span className={`px-2.5 py-1 text-xs font-bold rounded ${
                currentServing.status === 'IN_SERVICE' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
              }`}>
                {currentServing.status === 'IN_SERVICE' ? '● Đang xử lý hồ sơ' : '🔊 Đang gọi vào quầy'}
              </span>
            )}
          </div>

          {currentServing ? (
            <div className="text-center py-4">
              <div className="text-6xl font-extrabold font-mono text-amber-400 mb-2">
                {currentServing.queue_number}
              </div>
              <h3 className="text-xl font-bold text-white mb-1 font-heading">{currentServing.citizen_name}</h3>
              <p className="text-xs text-slate-400 mb-6">{currentServing.procedure_name}</p>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 justify-center">
                {currentServing.status === 'CALLING' && (
                  <Button variant="secondary" size="lg" disabled={loading} onClick={handleStartService}>
                    ► Bắt đầu Phục vụ
                  </Button>
                )}
                {currentServing.status === 'IN_SERVICE' && (
                  <Button variant="primary" size="lg" disabled={loading} onClick={handleCompleteService}>
                    ✓ Hoàn thành Hồ sơ
                  </Button>
                )}
                <Button variant="outline" size="md" disabled={loading} onClick={() => handleCallNext(currentServing.appointment_id)}>
                  🔊 Gọi lại
                </Button>
                <Button variant="outline" size="md" className="border-crimson text-crimson hover:bg-crimson/10" disabled={loading} onClick={handleNoShow}>
                  ✕ Vắng mặt
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-slate-500 text-sm mb-4">Hiện không có công dân nào tại quầy</div>
              <Button variant="secondary" size="lg" disabled={loading || waitingList.length === 0} onClick={() => handleCallNext()}>
                🔊 GỌI SỐ TIẾP THEO
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Right Col: Waiting Queue List & Stats */}
      <div className="space-y-6">
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-xl">
          <h3 className="text-sm font-bold text-white mb-4 flex justify-between items-center">
            <span>DANH SÁCH CHỜ TIẾP ĐÓN</span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-xs font-mono">
              {waitingList.length} lượt
            </span>
          </h3>

          {waitingList.length === 0 ? (
            <div className="text-xs text-slate-500 text-center py-6">Hàng đợi hiện tại trống</div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {waitingList.map((item) => (
                <div key={item.appointment_id} className="p-3 bg-slate-900 border border-slate-700/60 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold font-mono text-amber-400">{item.queue_number}</div>
                    <div className="text-xs font-semibold text-slate-200">{item.citizen_name}</div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[160px]">{item.procedure_name}</div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleCallNext(item.appointment_id)}>
                    Gọi vào
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
