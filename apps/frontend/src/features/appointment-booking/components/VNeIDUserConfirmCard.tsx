import React from 'react';

interface VNeIDUserConfirmCardProps {
  citizenName: string;
  citizenCCCD: string;
}

export const VNeIDUserConfirmCard: React.FC<VNeIDUserConfirmCardProps> = ({ citizenName, citizenCCCD }) => {
  return (
    <div className="p-4 rounded-xl bg-crimson/10 border border-crimson/30 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-crimson flex items-center justify-center text-white font-bold text-lg">
          ★
        </div>
        <div>
          <div className="text-xs text-crimson font-bold uppercase tracking-wider">
            Đã xác thực định danh VNeID Mức 2
          </div>
          <div className="text-sm font-bold text-white">{citizenName}</div>
          <div className="text-xs text-slate-400 font-mono">
            CCCD: {citizenCCCD.substring(0, 4)}****{citizenCCCD.substring(8)}
          </div>
        </div>
      </div>
      <span className="px-2.5 py-1 text-[11px] font-bold rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
        Khớp dữ liệu dân cư
      </span>
    </div>
  );
};
