import React, { useState, useEffect } from 'react';
import { Procedure, Slot, AppointmentConfirmation } from './types';
import { fetchProcedures, fetchAvailableSlots, createAppointment } from './api/booking-api';
import { ProcedureSelector } from './components/ProcedureSelector';
import { SlotSelector } from './components/SlotSelector';
import { VNeIDUserConfirmCard } from './components/VNeIDUserConfirmCard';
import { EConfirmationTicket } from './components/EConfirmationTicket';
import { Button } from '../../shared/components/Button';

export const BookingWizardPage: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [selectedProcedure, setSelectedProcedure] = useState<Procedure | null>(null);
  
  const [bookingDate, setBookingDate] = useState<string>('2026-07-29');
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<AppointmentConfirmation | null>(null);

  // Default Mock VNeID Citizen State
  const citizen = {
    name: 'NGUYỄN VĂN A',
    cccd: '001098012345',
  };

  useEffect(() => {
    fetchProcedures()
      .then(setProcedures)
      .catch(() => setErrorMsg('Không thể nạp danh mục thủ tục'));
  }, []);

  useEffect(() => {
    if (selectedProcedure) {
      setLoading(true);
      fetchAvailableSlots(selectedProcedure.id, bookingDate)
        .then(setSlots)
        .catch(() => setErrorMsg('Không thể nạp danh sách khung giờ'))
        .finally(() => setLoading(false));
    }
  }, [selectedProcedure, bookingDate]);

  const handleConfirmBooking = async () => {
    if (!selectedProcedure || !selectedSlot) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const result = await createAppointment({
        citizen_cccd: citizen.cccd,
        citizen_name: citizen.name,
        procedure_id: selectedProcedure.id,
        procedure_name: selectedProcedure.name,
        procedure_code: selectedProcedure.code,
        slot_id: selectedSlot.slot_id,
        booking_date: bookingDate,
        start_time: selectedSlot.start_time_str,
        end_time: selectedSlot.end_time_str,
      });
      setConfirmation(result);
      setStep(4);
    } catch (err: any) {
      const detail = err.response?.data?.detail?.detail || 'Không thể thực hiện đăng ký lịch hẹn. Vui lòng thử lại.';
      setErrorMsg(detail);
    } finally {
      setLoading(false);
    }
  };

  if (step === 4 && confirmation) {
    return (
      <div className="py-8 px-4">
        <EConfirmationTicket confirmation={confirmation} onNewBooking={() => { setStep(1); setSelectedProcedure(null); setSelectedSlot(null); }} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Step Indicator */}
      <div className="flex items-center justify-between mb-8 bg-slate-800 p-4 rounded-xl border border-slate-700">
        <div className={`flex items-center gap-2 text-sm font-bold ${step >= 1 ? 'text-emerald-400' : 'text-slate-500'}`}>
          <span className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-xs">1</span>
          Chọn Thủ tục
        </div>
        <div className="w-8 h-[1px] bg-slate-700" />
        <div className={`flex items-center gap-2 text-sm font-bold ${step >= 2 ? 'text-emerald-400' : 'text-slate-500'}`}>
          <span className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-xs">2</span>
          Chọn Ngày & Khung giờ
        </div>
        <div className="w-8 h-[1px] bg-slate-700" />
        <div className={`flex items-center gap-2 text-sm font-bold ${step >= 3 ? 'text-emerald-400' : 'text-slate-500'}`}>
          <span className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-xs">3</span>
          Xác nhận VNeID
        </div>
      </div>

      {/* Error Alert Box */}
      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-crimson/10 border border-crimson/30 text-crimson text-sm font-semibold flex items-center justify-between">
          <span>⚠️ {errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="text-xs underline">Đóng</button>
        </div>
      )}

      {/* Step 1: Select Procedure */}
      {step === 1 && (
        <div>
          <h2 className="text-xl font-bold text-white mb-4 font-heading">BƯỚC 1: CHỌN THỦ TỤC HÀNH CHÍNH CẦN THỰC HIỆN</h2>
          <ProcedureSelector
            procedures={procedures}
            selectedProcedureId={selectedProcedure?.id || null}
            onSelect={(proc) => setSelectedProcedure(proc)}
          />
          <div className="mt-6 flex justify-end">
            <Button
              variant="secondary"
              disabled={!selectedProcedure}
              onClick={() => setStep(2)}
            >
              Tiếp tục ➔
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Select Date & Slot */}
      {step === 2 && selectedProcedure && (
        <div>
          <h2 className="text-xl font-bold text-white mb-2 font-heading">BƯỚC 2: CHỌN NGÀY & KHUNG GIỜ HẸN</h2>
          <p className="text-xs text-slate-400 mb-6">Thủ tục: <span className="text-emerald-400 font-bold">{selectedProcedure.name}</span></p>

          <div className="mb-6">
            <label className="block text-xs font-semibold text-slate-300 mb-2">Chọn ngày tiếp nhận:</label>
            <input
              type="date"
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {loading ? (
            <div className="text-slate-400 text-sm py-8 text-center">Đang kiểm tra dung lượng khung giờ...</div>
          ) : (
            <SlotSelector
              slots={slots}
              selectedSlotId={selectedSlot?.slot_id || null}
              onSelectSlot={(slot) => setSelectedSlot(slot)}
            />
          )}

          <div className="mt-8 flex justify-between">
            <Button variant="outline" onClick={() => setStep(1)}>
              ← Quay lại
            </Button>
            <Button variant="secondary" disabled={!selectedSlot} onClick={() => setStep(3)}>
              Xác nhận thông tin ➔
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Confirm VNeID Claims */}
      {step === 3 && selectedProcedure && selectedSlot && (
        <div>
          <h2 className="text-xl font-bold text-white mb-4 font-heading">BƯỚC 3: XÁC NHẬN THÔNG TIN ĐẶT LỊCH</h2>

          <div className="space-y-4 mb-6">
            <VNeIDUserConfirmCard citizenName={citizen.name} citizenCCCD={citizen.cccd} />

            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Thủ tục hành chính:</span>
                <span className="font-bold text-white">{selectedProcedure.name} ({selectedProcedure.code})</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Thời gian hẹn:</span>
                <span className="font-bold text-amber-400 font-mono">{bookingDate} ({selectedSlot.start_time_str} - {selectedSlot.end_time_str})</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Lệ phí tiếp nhận:</span>
                <span className="font-bold text-white">{selectedProcedure.fee === 0 ? 'Miễn phí' : `${selectedProcedure.fee.toLocaleString()} VNĐ`}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(2)}>
              ← Quay lại
            </Button>
            <Button variant="vneid" disabled={loading} onClick={handleConfirmBooking}>
              {loading ? 'Đang tạo phiếu hẹn...' : '★ Xác nhận & Tạo Phiếu Hẹn QR'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
