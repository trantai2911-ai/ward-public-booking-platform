'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Calendar, ShieldCheck, CheckCircle2, Clock, MapPin, User, QrCode, Filter } from 'lucide-react';
import { getAllBookings, getCitizenBookings, searchBookingTicket } from '@/lib/services/booking-service';
import { getStoredVNeIDUser } from '@/lib/vneid-oidc';
import { BookingTicket, VNeIDUser } from '@/lib/types';

export default function SearchTicketPage() {
  const [user, setUser] = useState<VNeIDUser | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [tickets, setTickets] = useState<BookingTicket[]>([]);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const u = getStoredVNeIDUser();
    setUser(u);
    if (u) {
      const userTickets = getCitizenBookings(u.sub);
      setTickets(userTickets);
    } else {
      setTickets(getAllBookings());
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      if (user) setTickets(getCitizenBookings(user.sub));
      else setTickets(getAllBookings());
      setSearched(false);
      return;
    }

    const found = searchBookingTicket(searchQuery);
    if (found) {
      setTickets([found]);
    } else {
      setTickets([]);
    }
    setSearched(true);
  };

  const getStatusBadge = (status: BookingTicket['status']) => {
    switch (status) {
      case 'pending':
        return <span className="badge badge-pending">⏱️ Đang chờ tiếp đón</span>;
      case 'checked_in':
        return <span className="badge badge-checked_in">✓ Đã đến quầy (Check-in)</span>;
      case 'processing':
        return <span className="badge badge-processing">📢 Đang gọi vào quầy</span>;
      case 'completed':
        return <span className="badge badge-completed">★ Đã hoàn thành</span>;
      case 'cancelled':
        return <span className="badge badge-cancelled">✕ Đã hủy</span>;
      default:
        return <span className="badge">Chờ</span>;
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '40px auto 80px', padding: '0 24px' }}>
      
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', color: '#0f2942', marginBottom: '8px' }}>Tra Cứu & QL Phiếu Hẹn Trực Tuyến</h1>
        <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Nhập mã phiếu hẹn (VD: HCP-20260728-1001) hoặc số CCCD công dân</p>
      </div>

      {/* Search Input Box */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px', maxWidth: '600px', margin: '0 auto 36px' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <input
            type="text"
            placeholder="Nhập mã phiếu hẹn hoặc số CCCD..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '12px 16px 12px 42px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '0.95rem', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}
          />
          <Search size={20} color="#94a3b8" style={{ position: 'absolute', left: '14px', top: '13px' }} />
        </div>
        <button
          type="submit"
          style={{
            background: '#0f2942',
            color: '#ffffff',
            padding: '12px 24px',
            borderRadius: '12px',
            fontWeight: 700,
            fontSize: '0.95rem',
            whiteSpace: 'nowrap'
          }}
        >
          Tìm kiếm
        </button>
      </form>

      {/* User Context Note */}
      {user && (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '12px 16px', borderRadius: '10px', color: '#166534', fontSize: '0.875rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={18} color="#10b981" /> Đang hiển thị danh sách phiếu hẹn của tài khoản VNeID: <strong>{user.name} ({user.sub})</strong>
        </div>
      )}

      {/* Search Results */}
      {tickets.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 24px', background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
          <Clock size={48} color="#94a3b8" style={{ marginBottom: '16px' }} />
          <h3 style={{ color: '#0f2942', fontSize: '1.1rem', marginBottom: '6px' }}>Không tìm thấy phiếu hẹn nào</h3>
          <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '20px' }}>Vui lòng kiểm tra lại Mã phiếu hoặc Đặt lịch hẹn mới</p>
          <Link
            href="/dat-lich"
            style={{ display: 'inline-block', background: '#10b981', color: '#ffffff', padding: '10px 20px', borderRadius: '8px', fontWeight: 600, fontSize: '0.875rem' }}
          >
            + Đặt lịch hẹn mới
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {tickets.map((ticket) => (
            <div key={ticket.id} className="glass-card" style={{ padding: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#f59e0b', background: '#0f2942', padding: '4px 10px', borderRadius: '6px' }}>
                    {ticket.queueNumber}
                  </span>
                  {getStatusBadge(ticket.status)}
                </div>

                <h3 style={{ fontSize: '1.15rem', color: '#0f2942', marginBottom: '8px' }}>{ticket.procedureName}</h3>
                
                <div style={{ fontSize: '0.85rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div>Mã phiếu: <strong>{ticket.id}</strong></div>
                  <div>Công dân: <strong>{ticket.citizenName}</strong> (CCCD: {ticket.citizenCccd})</div>
                  <div>Khung giờ hẹn: <strong style={{ color: '#0f2942' }}>{ticket.timeSlot} • Ngày {ticket.bookingDate}</strong></div>
                  <div>Địa điểm tiếp nhận: <strong>{ticket.counterName}</strong></div>
                </div>
              </div>

              {/* QR Code thumbnail */}
              {ticket.qrDataUrl && (
                <div style={{ textAlign: 'center', background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'inline-block' }}>
                  <img src={ticket.qrDataUrl} alt="QR Code" style={{ width: '130px', height: '130px', margin: '0 auto 6px', display: 'block' }} />
                  <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600 }}>Quét tại quầy tiếp nhận</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
