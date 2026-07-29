import React from 'react';
import { Procedure } from '../types';

interface ProcedureSelectorProps {
  procedures: Procedure[];
  selectedProcedureId: string | null;
  onSelect: (proc: Procedure) => void;
}

export const ProcedureSelector: React.FC<ProcedureSelectorProps> = ({
  procedures,
  selectedProcedureId,
  onSelect,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {procedures.map((proc) => {
        const isSelected = proc.id === selectedProcedureId;
        return (
          <div
            key={proc.id}
            onClick={() => onSelect(proc)}
            className={`p-5 rounded-xl border transition-all cursor-pointer ${
              isSelected
                ? 'border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500'
                : 'border-slate-700 bg-slate-800 hover:border-slate-600'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="px-2.5 py-1 text-xs font-bold rounded bg-gov-navy text-emerald-400">
                {proc.code}
              </span>
              <span className="text-xs text-slate-400">
                {proc.fee === 0 ? 'Miễn phí' : `${proc.fee.toLocaleString()} VNĐ`}
              </span>
            </div>
            <h3 className="font-bold text-white mb-1 font-heading">{proc.name}</h3>
            <p className="text-xs text-slate-400 mb-3">{proc.description}</p>
            <div className="text-xs text-slate-500 font-mono">
              Thời gian xử lý: {proc.processing_days} ngày làm việc
            </div>
          </div>
        );
      })}
    </div>
  );
};
