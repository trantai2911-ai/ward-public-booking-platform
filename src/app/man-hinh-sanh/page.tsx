'use client';

import React, { useState, useEffect } from 'react';
import { Volume2, Building2, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { getCounters } from '@/lib/services/counter-service';
import { getAllBookings } from '@/lib/services/booking-service';
import { BookingTicket, Counter } from '@/lib/types';

export default function KioskDisplayPage() {
  const [counters, setCounters] = useState<Counter[]>([]);
  const [tickets, setTickets] = useState<BookingTicket[]>([]);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');

  const refreshData = () => {
    setCounters(getCounters());
    setTickets(getAllBookings());
  };

  useEffect(() => {
    refreshData();
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setCurrentDate(now.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }));
    }, 1000);

    const handleStorage = () => refreshData();
    window.addEventListener('storage', handleStorage);
    window.addEventListener('storage_counter_update', handleStorage);
    window.addEventListener('storage_booking_update', handleStorage);

    return () => {
      clearInterval(timer);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('storage_counter_update', handleStorage);
      window.removeEventListener('storage_booking_update', handleStorage);
    };
  }, []);

  const pendingTickets = tickets.filter(t => t.status === 'checked_in' || t.status === 'pending').slice(0, 8);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#071320',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'var(--font-heading)',
        overflow: 'hidden',
      }}
    >
      {/* Top TV Kiosk Header */}
      <div style={{ background: 'linear-gradient(135deg, #0a1b2d 0%, #0f2942 100%)', padding: '20px 40px', borderBottom: '2px solid rgba(16, 185, 129, 0.4)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(245, 158, 11, 0.4)' }}>
            <Building2 color="#0f2942" size={32} />
          </div>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', letterSpacing: '0.02em', textTransform: 'uppercase' }}>
              UBND PHƯỜNG 1 - TRUNG TÂM HÀNH CHÍNH CÔNG
            </h1>
            <div style={{ fontSize: '1rem', color: '#34d399', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} className="animate-pulse-slow" />
              MÀN HÌNH ĐIỀU PHỐI GỌI SỐ THỨ TỰ TẠI SẢNH TIẾP ĐÓN
            </div>
          </div>
        </div>

        {/* Live Clock Display */}
        <div style={{ textAlign: 'right', background: 'rgba(255,255,255,0.06)', padding: '12px 24px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#f59e0b', fontFamily: 'monospace' }}>
            {currentTime || '08:00:00'}
          </div>
          <div style={{ fontSize: '0.875rem', color: '#cbd5e1' }}>{currentDate}</div>
        </div>
      </div>

      {/* Main Kiosk Content Area */}
      <div style={{ flex: 1, padding: '32px 40px', display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '32px' }}>
        
        {/* Left: Counters Serving Display Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
          {counters.map((c) => {
            const isBusy = !!c.currentServingTicket;
            return (
              <div
                key={c.id}
                style={{
                  background: isBusy ? 'linear-gradient(135deg, #0f2942 0%, #163a5c 100%)' : 'rgba(15, 41, 66, 0.4)',
                  borderRadius: '24px',
                  padding: '28px',
                  border: isBusy ? '2px solid #f59e0b' : '1px solid rgba(255,255,255,0.1)',
                  boxShadow: isBusy ? '0 0 30px rgba(245, 158, 11, 0.25)' : 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'all 0.3s ease',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', background: '#0a1b2d', padding: '6px 16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}>
                      {c.code}
                    </span>
                    <span style={{ fontSize: '0.9rem', color: isBusy ? '#34d399' : '#94a3b8', fontWeight: 600 }}>
                      {isBusy ? '● ĐANG TIẾP ĐÓN' : '○ ĐANG SẴN SÀNG'}
                    </span>
                  </div>
                  <h2 style={{ fontSize: '1.25rem', color: '#93c5fd', marginBottom: '4px' }}>{c.name}</h2>
                  <div style={{ fontSize: '0.875rem', color: '#cbd5e1' }}>Cán bộ: {c.officerName}</div>
                </div>

                {/* Serving Number Display */}
                <div style={{ margin: '24px 0', textAlign: 'center', background: 'rgba(0,0,0,0.3)', padding: '24px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div style={{ fontSize: '0.85rem', color: '#94a3b8', letterSpacing: '0.05em', marginBottom: '6px' }}>SỐ THỨ TỰ ĐANG GỌI</div>
                  <div style={{ fontSize: '4rem', fontWeight: 900, color: isBusy ? '#f59e0b' : '#64748b', letterSpacing: '0.02em', lineHeight: '1' }}>
                    {c.currentServingTicket || '---'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Upcoming Tickets Side Panel */}
        <div style={{ background: 'rgba(15, 41, 66, 0.6)', borderRadius: '24px', padding: '24px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.2rem', color: '#ffffff', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock color="#10b981" size={20} /> SỐ CHUẨN BỊ TIẾP THEO
          </h3>

          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {pendingTickets.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#64748b', marginTop: '40px' }}>Không có lượt chờ</div>
            ) : (
              pendingTickets.map((t) => (
                <div
                  key={t.id}
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f59e0b' }}>{t.queueNumber}</span>
                    <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginTop: '2px' }}>{t.citizenName}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.75rem', color: '#93c5fd', background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '4px' }}>
                      {t.counterId === 'Q1' ? 'Quầy 1' : t.counterId === 'Q2' ? 'Quầy 2' : t.counterId === 'Q3' ? 'Quầy 3' : 'Quầy 4'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Bottom Running Ticker Footer */}
      <div style={{ background: '#0a1b2d', padding: '12px 40px', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ background: '#b91c1c', color: '#ffffff', padding: '4px 12px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
          LƯU Ý CÔNG DÂN
        </div>
        <div style={{ color: '#cbd5e1', fontSize: '0.95rem', overflow: 'hidden', whiteSpace: 'nowrap' }}>
          Đề nghị Công dân chuẩn bị sẵn Mã QR phiếu hẹn trên điện thoại hoặc Căn cước công dân gắn chíp khi nghe gọi số thứ tự vào quầy tương ứng. Chúc quý công dân một ngày làm việc hiệu quả!
        </div>
      </div>
    </div>
  );
}
