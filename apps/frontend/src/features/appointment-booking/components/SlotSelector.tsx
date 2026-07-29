import React from 'react';
import { Slot } from '../types';

interface SlotSelectorProps {
  slots: Slot[];
  selectedSlotId: string | null;
  onSelectSlot: (slot: Slot) => void;
}

export const SlotSelector: React.FC<SlotSelectorProps> = ({ slots, selectedSlotId, onSelectSlot }) => {
  return (
    <div>
      <h4 className="text-sm font-semibold text-slate-300 mb-3">Chọn khung giờ tiếp nhận (30 phút / lượt):</h4>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
        {slots.map((slot) => {
          const isSelected = slot.slot_id === selectedSlotId;
          const isAvailable = slot.available;

          return (
            <button
              key={slot.slot_id}
              disabled={!isAvailable}
              onClick={() => onSelectSlot(slot)}
              className={`p-3 rounded-lg border text-center transition-all ${
                !isAvailable
                  ? 'border-slate-800 bg-slate-900/50 text-slate-600 cursor-not-allowed'
                  : isSelected
                  ? 'border-emerald-500 bg-emerald-500 text-slate-950 font-bold'
                  : 'border-slate-700 bg-slate-800 text-slate-200 hover:border-slate-500'
              }`}
            >
              <div className="text-sm font-mono">{slot.start_time_str}</div>
              <div className="text-[10px] opacity-75">{slot.end_time_str}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
