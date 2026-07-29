'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Calendar, Clock, CheckCircle2, ShieldCheck, ArrowRight, ArrowLeft, Download, FileText, UserCheck, AlertCircle, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { PROCEDURES_LIST, getProcedureById } from '@/lib/services/procedure-service';
import { getTimeSlotsForDate, createBookingTicket } from '@/lib/services/booking-service';
import { getStoredVNeIDUser, buildVNeIDAuthUrl } from '@/lib/vneid-oidc';
import { BookingTicket, Procedure, TimeSlot, VNeIDUser } from '@/lib/types';

export const dynamic = 'force-dynamic';

function BookingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [user, setUser] = useState<VNeIDUser | null>(null);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [selectedProc, setSelectedProc] = useState<Procedure | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [createdTicket, setCreatedTicket] = useState<BookingTicket | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const currentUser = getStoredVNeIDUser();
    setUser(currentUser);

    // Initial date default (tomorrow or today)
    const today = new Date();
    const formattedToday = today.toISOString().split('T')[0];
    setSelectedDate(formattedToday);

    // Pre-select procedure from query params if available
    const procIdParam = searchParams.get('procId');
    if (procIdParam) {
      const proc = getProcedureById(procIdParam);
      if (proc) {
        setSelectedProc(proc);
        setStep(2);
      }
    }
  }, [searchParams]);

  // Recalculate available slots whenever date or procedure changes
  useEffect(() => {
    if (selectedDate && selectedProc) {
      const slots = getTimeSlotsForDate(selectedDate, selectedProc.id);
      setAvailableSlots(slots);
    }
  }, [selectedDate, selectedProc]);

  const handleNextStep1 = (proc: Procedure) => {
    setSelectedProc(proc);
    setStep(2);
  };

  const handleNextStep2 = (slotTime: string) => {
    setSelectedSlot(slotTime);
    setStep(3);
  };

  const handleSubmitBooking = async () => {
    if (!user || !selectedProc || !selectedDate || !selectedSlot) return;
    setSubmitting(true);
    try {
      const ticket = await createBookingTicket(user, selectedProc.id, selectedDate, selectedSlot);
      setCreatedTicket(ticket);
      setSubmitting(false);
      setStep(4);
      // Trigger confetti celebration
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      console.error(e);
      setSubmitting(false);
    }
  };

  // If user is not logged in via VNeID, show authentication prompt
  if (!user) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div style={{ maxWidth: '480px', width: '100%', background: '#ffffff', borderRadius: '20px', padding: '36px 28px', textAlign: 'center', boxShadow: '0 20px 40px rgba(15,41,66,0.1)', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#fee2e2', color: '#b91c1c', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <ShieldCheck size={36} />
          </div>
          <h2 style={{ fontSize: '1.4rem', color: '#0f2942', marginBottom: '12px' }}>Yêu Cầu Xác Thực VNeID</h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '24px' }}>
            Theo Quy định của UBND Phường, công dân cần đăng nhập bằng tài khoản <strong>Định danh điện tử VNeID (Mức 2)</strong> để thực hiện đặt lịch hẹn trực tuyến.
          </p>
          <Link
            href={buildVNeIDAuthUrl('/dat-lich')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              width: '100%',
              background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
              color: '#ffffff',
              padding: '14px',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '1rem',
              boxShadow: '0 4px 15px rgba(220, 38, 38, 0.3)'
            }}
          >
            <ShieldCheck size={20} color="#f59e0b" />
            Đăng nhập qua VNeID
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '40px auto 80px', padding: '0 24px' }}>
      
      {/* Wizard Progress Bar */}
      <div style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
          {/* Progress line */}
          <div style={{ position: 'absolute', top: '20px', left: '10%', right: '10%', height: '3px', background: '#e2e8f0', zIndex: 1 }} />
          <div
            style={{
              position: 'absolute',
              top: '20px',
              left: '10%',
              width: step === 1 ? '0%' : step === 2 ? '33%' : step === 3 ? '66%' : '80%',
              height: '3px',
              background: '#10b981',
              transition: 'width 0.3s ease',
              zIndex: 2
            }}
          />

          {/* Steps */}
          {[
            { num: 1, title: 'Chọn Thủ tục' },
            { num: 2, title: 'Chọn Ngày & Giờ' },
            { num: 3, title: 'Xác nhận VNeID' },
            { num: 4, title: 'Phiếu hẹn QR' }
          ].map((s) => {
            const isCompleted = step > s.num;
            const isCurrent = step === s.num;
            return (
              <div key={s.num} style={{ position: 'relative', zIndex: 3, textAlign: 'center', flex: 1 }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    margin: '0 auto 8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    background: isCompleted || isCurrent ? '#0f2942' : '#ffffff',
                    color: isCompleted || isCurrent ? '#10b981' : '#94a3b8',
                    border: isCompleted || isCurrent ? '2px solid #10b981' : '2px solid #cbd5e1',
                    boxShadow: isCurrent ? '0 0 0 4px rgba(16, 185, 129, 0.2)' : 'none',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {isCompleted ? <CheckCircle2 size={22} color="#10b981" /> : s.num}
                </div>
                <div style={{ fontSize: '0.8rem', fontWeight: isCurrent ? 700 : 500, color: isCurrent ? '#0f2942' : '#64748b' }}>
                  {s.title}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* STEP 1: Select Procedure */}
      {step === 1 && (
        <div>
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.5rem', color: '#0f2942' }}>Bước 1: Chọn Thủ tục Hành chính</h2>
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Vui lòng chọn thủ tục bạn cần thực hiện tại UBND Phường 1</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {PROCEDURES_LIST.map((proc) => (
              <div
                key={proc.id}
                onClick={() => handleNextStep1(proc)}
                style={{
                  background: '#ffffff',
                  padding: '20px',
                  borderRadius: '12px',
                  border: selectedProc?.id === proc.id ? '2px solid #10b981' : '1px solid #e2e8f0',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                  transition: 'all 0.2s ease',
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0284c7', background: '#e0f2fe', padding: '2px 8px', borderRadius: '4px', display: 'inline-block', marginBottom: '8px' }}>
                  {proc.code} • {proc.category}
                </div>
                <h3 style={{ fontSize: '1.05rem', color: '#0f2942', marginBottom: '6px' }}>{proc.name}</h3>
                <p style={{ fontSize: '0.825rem', color: '#64748b', marginBottom: '12px' }}>{proc.description}</p>
                <div style={{ fontSize: '0.775rem', color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  Tiếp tục chọn thời gian <ArrowRight size={14} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2: Choose Date & Time Slot */}
      {step === 2 && selectedProc && (
        <div>
          <button
            onClick={() => setStep(1)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: '#64748b', marginBottom: '16px' }}
          >
            <ArrowLeft size={16} /> Quay lại chọn thủ tục
          </button>

          <div style={{ background: '#ffffff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#e0f2fe', color: '#0369a1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                {selectedProc.code}
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', color: '#0f2942' }}>{selectedProc.name}</h3>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Phân loại: {selectedProc.category}</span>
              </div>
            </div>

            {/* Date Selector */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: '#0f2942', marginBottom: '8px' }}>
                1. Chọn ngày hẹn đến làm thủ tục:
              </label>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                style={{ padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.95rem', fontWeight: 600, color: '#0f2942' }}
              />
            </div>

            {/* Available Time Slots Grid */}
            <div>
              <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: '#0f2942', marginBottom: '12px' }}>
                2. Chọn khung giờ tiếp nhận trong ngày ({selectedDate}):
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
                {availableSlots.map((slot) => {
                  const isSelected = selectedSlot === slot.timeRange;
                  return (
                    <button
                      key={slot.id}
                      disabled={!slot.available}
                      onClick={() => setSelectedSlot(slot.timeRange)}
                      style={{
                        padding: '14px 12px',
                        borderRadius: '10px',
                        textAlign: 'center',
                        border: isSelected ? '2px solid #10b981' : '1px solid #e2e8f0',
                        background: isSelected ? '#ecfdf5' : slot.available ? '#ffffff' : '#f1f5f9',
                        cursor: slot.available ? 'pointer' : 'not-allowed',
                        opacity: slot.available ? 1 : 0.6,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div style={{ fontSize: '0.95rem', fontWeight: 700, color: isSelected ? '#047857' : slot.available ? '#0f2942' : '#94a3b8' }}>
                        {slot.timeRange}
                      </div>
                      <div style={{ fontSize: '0.725rem', marginTop: '4px', color: slot.available ? '#10b981' : '#ef4444' }}>
                        {slot.available ? `Còn ${slot.maxCapacity - slot.currentBooked} lượt nhận` : 'Đã hết lượt'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <button
              disabled={!selectedSlot}
              onClick={() => setStep(3)}
              style={{
                background: selectedSlot ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : '#cbd5e1',
                color: '#ffffff',
                padding: '12px 28px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '0.95rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              Tiếp tục xác nhận thông tin <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Confirm VNeID User Info & Summary */}
      {step === 3 && selectedProc && (
        <div>
          <button
            onClick={() => setStep(2)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: '#64748b', marginBottom: '16px' }}
          >
            <ArrowLeft size={16} /> Quay lại chọn thời gian
          </button>

          <div style={{ background: '#ffffff', borderRadius: '16px', padding: '28px', border: '1px solid #e2e8f0', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.35rem', color: '#0f2942', marginBottom: '16px' }}>Bước 3: Xác nhận Thông tin Đặt lịch</h2>

            {/* VNeID Verified Citizen Card */}
            <div style={{ background: '#fef2f2', padding: '16px', borderRadius: '12px', border: '1px solid #fecaca', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <div className="vneid-badge">
                  <span className="vneid-badge-icon">★</span> VNeID Verified
                </div>
                <span style={{ fontSize: '0.8rem', color: '#991b1b', fontWeight: 600 }}>Tài khoản Định danh điện tử công dân</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', fontSize: '0.875rem' }}>
                <div>Họ và tên: <strong style={{ color: '#0f2942' }}>{user.name}</strong></div>
                <div>Số CCCD: <strong style={{ color: '#0f2942' }}>{user.sub}</strong></div>
                <div>Số điện thoại: <strong style={{ color: '#0f2942' }}>{user.phone_number}</strong></div>
                <div>Địa chỉ: <strong style={{ color: '#0f2942' }}>{user.address}</strong></div>
              </div>
            </div>

            {/* Booking Details Summary */}
            <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ fontSize: '1rem', color: '#0f2942', marginBottom: '12px' }}>Chi tiết Lịch hẹn sẽ đăng ký:</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem', color: '#334155' }}>
                <div>• Thủ tục: <strong>{selectedProc.name}</strong></div>
                <div>• Ngày hẹn: <strong>{selectedDate}</strong></div>
                <div>• Khung giờ: <strong>{selectedSlot}</strong></div>
                <div>• Lệ phí quy định: <strong>{selectedProc.fee === 0 ? 'Miễn phí' : `${selectedProc.fee.toLocaleString()} VNĐ`}</strong></div>
                <div>• Hồ sơ cần mang theo:</div>
                <ul style={{ paddingLeft: '20px', color: '#64748b', fontSize: '0.85rem' }}>
                  {selectedProc.requiredDocs.map((doc, idx) => (
                    <li key={idx}>{doc}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <button
              disabled={submitting}
              onClick={handleSubmitBooking}
              style={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: '#ffffff',
                padding: '14px 32px',
                borderRadius: '12px',
                fontWeight: 700,
                fontSize: '1rem',
                boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              {submitting ? 'Đang tạo phiếu hẹn QR...' : 'Xác nhận & Tạo Phiếu Hẹn QR'}
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Booking Ticket Generated (QR Code) */}
      {step === 4 && createdTicket && (
        <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ background: '#ffffff', borderRadius: '24px', padding: '32px 24px', border: '1px solid #e2e8f0', boxShadow: '0 20px 40px rgba(15,41,66,0.12)' }}>
            
            <div style={{ display: 'inline-flex', padding: '12px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', marginBottom: '16px' }}>
              <CheckCircle2 size={48} />
            </div>

            <h2 style={{ fontSize: '1.6rem', color: '#0f2942', marginBottom: '4px' }}>ĐẶT LỊCH HẸN THÀNH CÔNG!</h2>
            <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '20px' }}>
              Phiếu hẹn trực tuyến đã được ghi nhận trên hệ thống UBND Phường 1
            </p>

            {/* Ticket Card Container */}
            <div style={{ background: 'linear-gradient(135deg, #0a1b2d 0%, #0f2942 100%)', color: '#ffffff', borderRadius: '16px', padding: '24px', textAlign: 'left', position: 'relative', overflow: 'hidden', boxShadow: '0 10px 25px rgba(15,41,66,0.3)', marginBottom: '24px' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.15)', paddingBottom: '12px', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#93c5fd', textTransform: 'uppercase', letterSpacing: '0.05em' }}>UBND PHƯỜNG 1 - TTHCC</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f59e0b' }}>SỐ THỨ TỰ: {createdTicket.queueNumber}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>Mã tra cứu:</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>{createdTicket.id}</div>
                </div>
              </div>

              {/* QR Image Display */}
              {createdTicket.qrDataUrl && (
                <div style={{ textAlign: 'center', marginBottom: '16px', background: '#ffffff', padding: '12px', borderRadius: '12px', display: 'inline-block' }}>
                  <img src={createdTicket.qrDataUrl} alt="QR Code Phiếu Hẹn" style={{ width: '160px', height: '160px', display: 'block' }} />
                  <div style={{ fontSize: '0.65rem', color: '#0f2942', fontWeight: 700, marginTop: '4px' }}>Quét tại quầy tiếp nhận</div>
                </div>
              )}

              <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '6px', color: '#e2e8f0' }}>
                <div>Công dân: <strong>{createdTicket.citizenName}</strong> (CCCD: {createdTicket.citizenCccd})</div>
                <div>Thủ tục: <strong>{createdTicket.procedureName}</strong></div>
                <div>Thời gian hẹn: <strong style={{ color: '#34d399' }}>{createdTicket.timeSlot} • Ngày {createdTicket.bookingDate}</strong></div>
                <div>Địa điểm: <strong>{createdTicket.counterName}</strong></div>
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <Link
                href="/tra-cuu"
                style={{
                  background: '#0f2942',
                  color: '#ffffff',
                  padding: '12px 20px',
                  borderRadius: '10px',
                  fontWeight: 600,
                  fontSize: '0.875rem'
                }}
              >
                Tra cứu danh sách phiếu đã đặt
              </Link>
              <button
                onClick={() => window.print()}
                style={{
                  background: '#f1f5f9',
                  color: '#334155',
                  padding: '12px 20px',
                  borderRadius: '10px',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Download size={16} /> In phiếu hẹn
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '40px', color: '#0f2942' }}>Đang tải trang đặt lịch hẹn...</div>}>
      <BookingContent />
    </Suspense>
  );
}
