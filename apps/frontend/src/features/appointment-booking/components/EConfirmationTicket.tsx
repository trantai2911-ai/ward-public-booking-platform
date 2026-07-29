import React from 'react';
import { AppointmentConfirmation } from '../types';
import { Button } from '../../../shared/components/Button';

interface EConfirmationTicketProps {
  confirmation: AppointmentConfirmation;
  onNewBooking: () => void;
}

export const EConfirmationTicket: React.FC<EConfirmationTicketProps> = ({ confirmation, onNewBooking }) => {
  return (
    <div className="max-w-xl mx-auto bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-2xl text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 mb-4 border border-emerald-500/30">
        ✓
      </div>
      <h2 className="text-xl font-bold text-white mb-1 font-heading">ĐĂNG KÝ LỊCH HẸN THÀNH CÔNG</h2>
      <p className="text-xs text-slate-400 mb-6">
        Mã phiếu hẹn đã được ký số mã hóa và lưu trữ tại Cổng Dịch vụ công UBND Phường
      </p>

      {/* Ticket Details Box */}
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 mb-6 text-left space-y-3">
        <div className="flex justify-between items-center pb-3 border-b border-slate-800">
          <span className="text-xs text-slate-400">Mã tra cứu phiếu hẹn:</span>
          <span className="text-base font-bold font-mono text-emerald-400">{confirmation.ticket_code}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-slate-400">Họ và tên công dân:</span>
          <span className="text-sm font-semibold text-white">{confirmation.citizen_name}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-slate-400">Số định danh CCCD:</span>
          <span className="text-sm font-mono text-slate-300">{confirmation.citizen_cccd}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-slate-400">Thủ tục hành chính:</span>
          <span className="text-sm font-semibold text-white">{confirmation.procedure_name}</span>
        </div>
        <div className="flex justify-between items-center pt-3 border-t border-slate-800">
          <span className="text-xs text-slate-400">Thời gian hẹn tiếp nhận:</span>
          <span className="text-sm font-bold text-amber-400 font-mono">{confirmation.slot_window}</span>
        </div>
      </div>

      {/* Simulated QR Code JWS Payload Box */}
      <div className="p-4 bg-white rounded-xl mb-6 inline-block">
        <div className="w-36 h-36 bg-slate-950 rounded flex flex-col items-center justify-center p-2 text-[8px] font-mono break-all text-emerald-400">
          [QR JWS CODE]
          <div className="mt-1 text-[6px] text-slate-400 truncate w-full">{confirmation.qr_signed_jws.substring(0, 30)}...</div>
        </div>
        <div className="text-[10px] text-slate-600 font-bold mt-2">MÃ QUÉT QR CHECK-IN TỰ ĐỘNG</div>
      </div>

      <div className="flex gap-3 justify-center">
        <Button variant="primary" onClick={() => window.print()}>
          In phiếu hẹn QR
        </Button>
        <Button variant="outline" onClick={onNewBooking}>
          Đặt lịch mới
        </Button>
      </div>
    </div>
  );
};
