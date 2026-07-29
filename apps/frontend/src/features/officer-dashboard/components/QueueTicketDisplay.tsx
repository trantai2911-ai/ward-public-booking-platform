import React from 'react';
import { CheckInResponse } from '../types';

interface QueueTicketDisplayProps {
  checkinData: CheckInResponse;
}

export const QueueTicketDisplay: React.FC<QueueTicketDisplayProps> = ({ checkinData }) => {
  return (
    <div className="bg-slate-800 border-2 border-emerald-500 rounded-2xl p-6 shadow-2xl text-center animate-fade-in">
      <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1">
        CHECK-IN TIẾP ĐÓN THÀNH CÔNG
      </div>
      <div className="text-6xl font-extrabold text-white font-mono my-3 text-amber-400 tracking-tight">
        {checkinData.queue_number}
      </div>
      <div className="text-sm font-semibold text-slate-300 mb-4">
        SỐ THỨ TỰ PHỤC VỤ TẠI QUẦY SỐ 1
      </div>

      <div className="bg-slate-900 rounded-xl p-4 text-left space-y-2 text-xs text-slate-300 border border-slate-700">
        <div className="flex justify-between">
          <span className="text-slate-400">Công dân:</span>
          <span className="font-bold text-white">{checkinData.citizen_name}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">CCCD:</span>
          <span className="font-mono text-slate-300">{checkinData.citizen_cccd}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Thủ tục:</span>
          <span className="font-bold text-emerald-400">{checkinData.procedure_name}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Thời gian tiếp đón:</span>
          <span className="font-mono text-slate-400">{new Date(checkinData.checked_in_at).toLocaleTimeString('vi-VN')}</span>
        </div>
      </div>
    </div>
  );
};
