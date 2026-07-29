import React, { useState, useEffect } from 'react';
import { fetchCurrentServing, fetchWaitingQueue, QueueEntry } from '../officer-dashboard/api/queue-api';

export const PublicTVDisplayPage: React.FC = () => {
  const [currentServing, setCurrentServing] = useState<QueueEntry | null>(null);
  const [waitingList, setWaitingList] = useState<QueueEntry[]>([]);

  useEffect(() => {
    const update = async () => {
      try {
        const serving = await fetchCurrentServing();
        const waiting = await fetchWaitingQueue();
        setCurrentServing(serving.length > 0 ? serving[0] : null);
        setWaitingList(waiting);
      } catch {}
    };
    update();
    const interval = setInterval(update, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gov-navy-dark text-white p-8 flex flex-col justify-between select-none overflow-hidden">
      {/* Header Banner */}
      <header className="flex justify-between items-center border-b border-slate-700 pb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-emerald text-slate-950 font-extrabold text-2xl rounded-xl flex items-center justify-center font-heading">
            UBND
          </div>
          <div>
            <h1 className="text-2xl font-extrabold font-heading text-white tracking-wide">
              ỦY BAN NHÂN DÂN PHƯỜNG BẾN NGHÉ
            </h1>
            <p className="text-sm text-emerald-400 font-mono mt-1">
              BẢNG HIỂN THỊ ĐIỀU PHỐI THỨ TỰ PHỤC VỤ HÀNH CHÍNH CÔNG (TV KIOSK)
            </p>
          </div>
        </div>
        <div className="text-right font-mono text-slate-400">
          <div className="text-xl font-bold text-white">{new Date().toLocaleTimeString('vi-VN')}</div>
          <div className="text-xs">{new Date().toLocaleDateString('vi-VN')}</div>
        </div>
      </header>

      {/* Main Grid: Calling Box & Waiting List */}
      <main className="my-auto grid grid-cols-1 lg:grid-cols-2 gap-8 py-8">
        {/* Big Calling Number Card */}
        <div className="bg-slate-900/80 border-4 border-amber-400 rounded-3xl p-10 text-center flex flex-col items-center justify-center shadow-2xl shadow-amber-400/10">
          <span className="text-sm font-bold text-amber-400 tracking-widest uppercase mb-4 animate-pulse">
            🔊 ĐANG GỌI PHỤC VỤ TẠI QUẦY SỐ 01
          </span>

          {currentServing ? (
            <div>
              <div className="text-8xl font-black font-mono text-amber-400 my-4 tracking-tighter">
                {currentServing.queue_number}
              </div>
              <div className="text-3xl font-bold text-white font-heading mb-2">
                {currentServing.citizen_name}
              </div>
              <div className="text-lg text-slate-300">
                Thủ tục: <span className="text-emerald-400 font-semibold">{currentServing.procedure_name}</span>
              </div>
            </div>
          ) : (
            <div className="text-2xl text-slate-500 py-12">Mời số tiếp theo vào quầy</div>
          )}
        </div>

        {/* Right Side: Waiting Numbers */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 flex flex-col">
          <h2 className="text-lg font-bold text-slate-300 mb-6 flex justify-between">
            <span>DANH SÁCH SỐ THỨ TỰ CHỜ TIẾP THEO</span>
            <span className="text-emerald-400 font-mono">{waitingList.length} người chờ</span>
          </h2>

          <div className="grid grid-cols-2 gap-4 flex-1">
            {waitingList.slice(0, 6).map((item) => (
              <div key={item.appointment_id} className="p-4 bg-slate-800/80 rounded-2xl border border-slate-700/80 text-center">
                <div className="text-3xl font-bold font-mono text-emerald-400">{item.queue_number}</div>
                <div className="text-sm font-semibold text-slate-200 truncate mt-1">{item.citizen_name}</div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer Ticker */}
      <footer className="border-t border-slate-800 pt-4 flex justify-between text-xs text-slate-400 font-mono">
        <span>VNeID OIDC Core Engine v1.0 • Chuẩn Đô thị Thông minh</span>
        <span>Kỷ cương • Minh bạch • Tận tụy phục vụ nhân dân</span>
      </footer>
    </div>
  );
};
