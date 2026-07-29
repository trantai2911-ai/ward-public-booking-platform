'use client';

import React, { useState, useEffect } from 'react';
import { QrCode, CheckCircle2, Volume2, UserCheck, Clock, Search, ShieldCheck, AlertCircle, RefreshCw, Play, Check, X } from 'lucide-react';
import { getAllBookings, updateBookingStatus, searchBookingTicket } from '@/lib/services/booking-service';
import { getCounters, updateCounterServingTicket } from '@/lib/services/counter-service';
import { BookingTicket, Counter } from '@/lib/types';

export default function OfficerDashboardPage() {
  const [tickets, setTickets] = useState<BookingTicket[]>([]);
  const [selectedCounterId, setSelectedCounterId] = useState<string>('Q1');
  const [counters, setCounters] = useState<Counter[]>([]);
  const [qrInput, setQrInput] = useState('');
  const [scanMessage, setScanMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const loadData = () => {
    setTickets(getAllBookings());
    setCounters(getCounters());
  };

  useEffect(() => {
    loadData();
    const handleStorage = () => loadData();
    window.addEventListener('storage', handleStorage);
    window.addEventListener('storage_booking_update', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('storage_booking_update', handleStorage);
    };
  }, []);

  // Filter tickets by selected counter & today
  const counterTickets = tickets.filter(t => t.counterId === selectedCounterId);
  const activeCounter = counters.find(c => c.id === selectedCounterId);

  // Play audio chime when calling a number
  const playCallChime = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.3); // A5
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.8);
    } catch (e) {
      console.log('Audio chime not supported');
    }
  };

  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setScanMessage(null);
    if (!qrInput.trim()) return;

    let targetCode = qrInput.trim();
    // Try decoding JSON payload if QR contains JSON
    try {
      if (targetCode.startsWith('{')) {
        const parsed = JSON.parse(targetCode);
        if (parsed.ticketId) targetCode = parsed.ticketId;
      }
    } catch (err) {
      // ignore
    }

    const ticket = searchBookingTicket(targetCode);
    if (!ticket) {
      setScanMessage({ text: `Không tìm thấy phiếu hẹn với mã: ${targetCode}`, type: 'error' });
      return;
    }

    // Check-in ticket
    updateBookingStatus(ticket.id, 'checked_in');
    setScanMessage({ text: `Check-in thành công cho công dân ${ticket.citizenName} (Số TT: ${ticket.queueNumber})!`, type: 'success' });
    setQrInput('');
    loadData();
  };

  const handleUpdateStatus = (ticketId: string, status: BookingTicket['status']) => {
    updateBookingStatus(ticketId, status);
    if (status === 'processing') {
      playCallChime();
    }
    loadData();
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '30px auto 60px', padding: '0 24px' }}>
      
      {/* Officer Header Bar */}
      <div style={{ background: 'linear-gradient(135deg, #0a1b2d 0%, #0f2942 100%)', color: '#ffffff', borderRadius: '16px', padding: '24px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px', boxShadow: '0 10px 25px rgba(15,41,66,0.15)' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#10b981', color: '#ffffff', padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, marginBottom: '8px' }}>
            DASHBOARD CÁN BỘ QUẦY TIẾP NHẬN
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#ffffff' }}>Bộ Phận Tiếp Nhận & Trả Kết Quả UBND Phường 1</h1>
          <p style={{ color: '#93c5fd', fontSize: '0.85rem', marginTop: '2px' }}>
            Quản lý dòng tiếp đón, quét mã QR check-in công dân và điều phối số thứ tự sảnh chờ
          </p>
        </div>

        {/* Counter Selection Dropdown */}
        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '12px 16px', borderRadius: '12px', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)' }}>
          <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginBottom: '4px' }}>Chọn Quầy tiếp nhận:</div>
          <select
            value={selectedCounterId}
            onChange={(e) => setSelectedCounterId(e.target.value)}
            style={{ background: '#0f2942', color: '#ffffff', border: '1px solid #10b981', padding: '8px 12px', borderRadius: '8px', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' }}
          >
            {counters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} - {c.name} ({c.officerName})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Grid: QR Scanner + Ticket Queue List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        
        {/* Left Column: QR Scanner & Counter Control */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* QR Code Scanner Box */}
          <div style={{ background: '#ffffff', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
            <h3 style={{ fontSize: '1.1rem', color: '#0f2942', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <QrCode size={20} color="#10b981" /> Quét Mã QR Check-in Công Dân
            </h3>
            
            <p style={{ fontSize: '0.825rem', color: '#64748b', marginBottom: '16px' }}>
              Sử dụng máy quét mã vạch hoặc gõ mã phiếu hẹn / số CCCD công dân khi tới quầy:
            </p>

            <form onSubmit={handleScanSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                placeholder="Đưa camera/quét mã QR hoặc gõ HCP-20260728-1001..."
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
              />
              <button
                type="submit"
                style={{ background: '#10b981', color: '#ffffff', padding: '12px', borderRadius: '10px', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <UserCheck size={18} /> Quét / Confirm Check-in
              </button>
            </form>

            {scanMessage && (
              <div
                style={{
                  marginTop: '12px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  background: scanMessage.type === 'success' ? '#dcfce7' : '#fee2e2',
                  color: scanMessage.type === 'success' ? '#166534' : '#991b1b',
                  border: scanMessage.type === 'success' ? '1px solid #bbf7d0' : '1px solid #fecaca',
                }}
              >
                {scanMessage.text}
              </div>
            )}
          </div>

          {/* Serving Ticket Card */}
          <div style={{ background: 'linear-gradient(135deg, #0a1b2d 0%, #163a5c 100%)', color: '#ffffff', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '0.75rem', color: '#93c5fd', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
              {activeCounter?.code} • {activeCounter?.name}
            </div>
            <div style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '16px' }}>
              Cán bộ phụ trách: <strong>{activeCounter?.officerName}</strong>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.08)', padding: '16px', borderRadius: '12px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.15)', marginBottom: '16px' }}>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>ĐANG ĐƯỢC GỌI PHỤC VỤ</div>
              <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#f59e0b', fontFamily: 'var(--font-heading)' }}>
                {activeCounter?.currentServingTicket || 'ĐANG TRỐNG'}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: List of Appointments for this counter */}
        <div style={{ background: '#ffffff', borderRadius: '16px', padding: '24px', border: '1px solid #e2e8f0', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
            <h3 style={{ fontSize: '1.15rem', color: '#0f2942' }}>Danh sách Lịch hẹn Tiếp nhận trong ngày</h3>
            <button onClick={loadData} title="Làm mới" style={{ color: '#0f2942', padding: '6px' }}>
              <RefreshCw size={18} />
            </button>
          </div>

          {counterTickets.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#94a3b8' }}>Chưa có lịch hẹn nào đăng ký tại quầy này</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {counterTickets.map((t) => (
                <div key={t.id} style={{ padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', background: t.status === 'processing' ? '#f0fdf4' : '#ffffff' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#f59e0b', background: '#0f2942', padding: '2px 8px', borderRadius: '6px' }}>
                      {t.queueNumber}
                    </span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#0f2942' }}>
                      Khung: {t.timeSlot}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f2942', marginBottom: '4px' }}>
                    {t.citizenName}
                  </div>
                  <div style={{ fontSize: '0.825rem', color: '#64748b', marginBottom: '10px' }}>
                    CCCD: {t.citizenCccd} • {t.procedureName}
                  </div>

                  {/* Actions buttons based on current ticket status */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '8px', borderTop: '1px dashed #e2e8f0' }}>
                    {t.status === 'pending' && (
                      <button
                        onClick={() => handleUpdateStatus(t.id, 'checked_in')}
                        style={{ background: '#0284c7', color: '#ffffff', padding: '6px 12px', borderRadius: '6px', fontSize: '0.775rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <UserCheck size={14} /> Confirm Check-in
                      </button>
                    )}

                    {(t.status === 'checked_in' || t.status === 'pending') && (
                      <button
                        onClick={() => handleUpdateStatus(t.id, 'processing')}
                        style={{ background: '#10b981', color: '#ffffff', padding: '6px 12px', borderRadius: '6px', fontSize: '0.775rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Volume2 size={14} /> 📢 Gọi số vào Quầy
                      </button>
                    )}

                    {t.status === 'processing' && (
                      <button
                        onClick={() => handleUpdateStatus(t.id, 'completed')}
                        style={{ background: '#059669', color: '#ffffff', padding: '6px 12px', borderRadius: '6px', fontSize: '0.775rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Check size={14} /> Đã Xử Lý Xong
                      </button>
                    )}

                    {t.status !== 'completed' && t.status !== 'cancelled' && (
                      <button
                        onClick={() => handleUpdateStatus(t.id, 'cancelled')}
                        style={{ background: '#fee2e2', color: '#991b1b', padding: '6px 10px', borderRadius: '6px', fontSize: '0.775rem', fontWeight: 600 }}
                      >
                        Hủy / Quá hạn
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
