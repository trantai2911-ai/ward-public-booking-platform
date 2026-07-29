import React, { useState } from 'react';
import { checkInWithQR } from './api/checkin-api';
import { CheckInResponse } from './types';
import { QueueTicketDisplay } from './components/QueueTicketDisplay';
import { Button } from '../../shared/components/Button';

export const OfficerCheckinPage: React.FC = () => {
  const [ticketInput, setTicketInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkinResult, setCheckinResult] = useState<CheckInResponse | null>(null);

  const handleCheckIn = async (codeToSubmit?: string) => {
    const code = codeToSubmit || ticketInput;
    if (!code) return;

    setLoading(true);
    setErrorMsg(null);
    try {
      const result = await checkInWithQR(code);
      setCheckinResult(result);
      setTicketInput('');
    } catch (err: any) {
      const detail = err.response?.data?.detail?.detail || 'Không thể thực hiện Check-in. Mã không hợp lệ hoặc đã check-in.';
      setErrorMsg(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl mb-6">
        <div className="flex items-center justify-between mb-4 border-b border-slate-700 pb-3">
          <div>
            <h2 className="text-lg font-bold text-white font-heading">QUẦY TIẾP ĐÓN & QUÉT MÃ QR CHECK-IN</h2>
            <p className="text-xs text-slate-400">Cán bộ phụ trách: NGUYỄN VĂN B (Quầy số 01)</p>
          </div>
          <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded-full border border-emerald-500/30">
            ● Quầy đang hoạt động
          </span>
        </div>

        {/* Input & Scanner Action Area */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Quét mã QR từ ứng dụng VNeID / Phiếu hẹn hoặc nhập Mã tra cứu:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="VD: HCP-20260729-1234..."
                value={ticketInput}
                onChange={(e) => setTicketInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCheckIn()}
                className="flex-1 bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-2.5 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <Button variant="secondary" disabled={loading || !ticketInput} onClick={() => handleCheckIn()}>
                {loading ? 'Xử lý...' : 'Xác nhận Check-in'}
              </Button>
            </div>
          </div>

          {/* Quick Simulation Buttons */}
          <div className="pt-2 flex items-center gap-2">
            <span className="text-xs text-slate-500">Giả lập quét máy đọc QR:</span>
            <button
              onClick={() => handleCheckIn('HCP-20260729-1234')}
              className="text-xs px-2.5 py-1 bg-slate-700 text-emerald-400 rounded hover:bg-slate-600 font-mono"
            >
              [Simulate QR Read]
            </button>
          </div>
        </div>
      </div>

      {/* Error Alert Box */}
      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-crimson/10 border border-crimson/30 text-crimson text-sm font-semibold flex items-center justify-between">
          <span>⚠️ {errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="text-xs underline">Đóng</button>
        </div>
      )}

      {/* Success Result Display */}
      {checkinResult && <QueueTicketDisplay checkinData={checkinResult} />}
    </div>
  );
};
