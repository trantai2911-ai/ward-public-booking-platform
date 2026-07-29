'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Calendar, ShieldCheck, CheckCircle, ArrowRight, Building2, FileText, Clock, Sparkles, Users, Award } from 'lucide-react';
import { PROCEDURES_LIST, getProceduresByCategory } from '@/lib/services/procedure-service';
import { getStoredVNeIDUser, buildVNeIDAuthUrl } from '@/lib/vneid-oidc';
import { VNeIDUser } from '@/lib/types';

export default function HomePage() {
  const [user, setUser] = useState<VNeIDUser | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setUser(getStoredVNeIDUser());
  }, []);

  const categories = ['Tất cả', 'Tư pháp - Hộ tịch', 'Chứng thực & Sao y', 'Đất đai - Địa chính', 'Đăng ký kinh doanh', 'Xây dựng - Đô thị'];

  const filteredProcedures = PROCEDURES_LIST.filter((p) => {
    const matchCat = selectedCategory === 'Tất cả' || p.category === selectedCategory;
    const matchQuery = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQuery;
  });

  return (
    <div style={{ paddingBottom: '60px' }}>
      {/* Hero Banner Section */}
      <section
        style={{
          background: 'linear-gradient(135deg, #0a1b2d 0%, #0f2942 60%, #163a5c 100%)',
          color: '#ffffff',
          padding: '60px 24px 80px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle decorative circles */}
        <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, rgba(0,0,0,0) 70%)', pointerEvents: 'none' }} />

        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '40px', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255, 255, 255, 0.1)', padding: '6px 14px', borderRadius: '20px', fontSize: '0.825rem', fontWeight: 600, color: '#f59e0b', marginBottom: '20px', backdropFilter: 'blur(4px)' }}>
              <Sparkles size={16} /> ỨNG DỤNG ĐỊNH DANH ĐIỆN TỬ VNeID MỨC 2
            </div>

            <h1 style={{ fontSize: '2.5rem', lineHeight: '1.25', fontWeight: 800, color: '#ffffff', marginBottom: '16px', fontFamily: 'var(--font-heading)' }}>
              Đặt Lịch Hẹn Trực Tuyến <br />
              <span style={{ background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Hành Chính Công UBND Phường
              </span>
            </h1>

            <p style={{ fontSize: '1.05rem', color: '#cbd5e1', lineHeight: '1.7', marginBottom: '32px', maxWidth: '580px' }}>
              Giải quyết thủ tục hành chính nhanh chóng, chủ động chọn khung giờ, nhận mã QR phiếu hẹn và không phải xếp hàng chờ đợi tại sảnh tiếp đón.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
              {user ? (
                <Link
                  href="/dat-lich"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '10px',
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: '#ffffff',
                    padding: '14px 28px',
                    borderRadius: '12px',
                    fontWeight: 700,
                    fontSize: '1rem',
                    boxShadow: '0 10px 20px rgba(16, 185, 129, 0.3)',
                    transition: 'transform 0.2s ease',
                  }}
                >
                  <Calendar size={20} />
                  Đặt Lịch Hẹn Ngay
                  <ArrowRight size={18} />
                </Link>
              ) : (
                <Link
                  href={buildVNeIDAuthUrl()}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '10px',
                    background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
                    color: '#ffffff',
                    padding: '14px 28px',
                    borderRadius: '12px',
                    fontWeight: 700,
                    fontSize: '1rem',
                    boxShadow: '0 10px 20px rgba(220, 38, 38, 0.35)',
                  }}
                >
                  <ShieldCheck size={22} color="#f59e0b" />
                  Đăng nhập VNeID để Đặt lịch
                  <ArrowRight size={18} />
                </Link>
              )}

              <Link
                href="/tra-cuu"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'rgba(255, 255, 255, 0.12)',
                  color: '#ffffff',
                  padding: '14px 24px',
                  borderRadius: '12px',
                  fontWeight: 600,
                  fontSize: '1rem',
                  backdropFilter: 'blur(6px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                }}
              >
                <Search size={18} />
                Tra cứu Phiếu hẹn QR
              </Link>
            </div>
          </div>

          {/* VNeID User status card / Quick Overview */}
          <div className="glass-panel" style={{ padding: '28px', background: 'rgba(255, 255, 255, 0.07)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
            {user ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                  <div className="vneid-badge">
                    <span className="vneid-badge-icon">★</span> VNeID Mức 2
                  </div>
                  <span style={{ fontSize: '0.8rem', color: '#34d399', fontWeight: 600 }}>✓ Đã xác thực Bộ Công an</span>
                </div>
                <h3 style={{ color: '#ffffff', fontSize: '1.25rem', marginBottom: '4px' }}>Chào mừng: {user.name}</h3>
                <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '16px' }}>
                  Số Định danh (CCCD): <strong style={{ color: '#ffffff' }}>{user.sub}</strong> <br />
                  Số điện thoại: {user.phone_number}
                </p>

                <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(16, 185, 129, 0.3)', marginBottom: '16px' }}>
                  <div style={{ fontSize: '0.85rem', color: '#a7f3d0', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle size={16} /> Tài khoản hợp lệ để đăng ký lịch hẹn trực tuyến
                  </div>
                </div>

                <Link
                  href="/dat-lich"
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    background: '#10b981',
                    color: '#ffffff',
                    padding: '10px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                  }}
                >
                  Bắt đầu đặt lịch mới →
                </Link>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                  <div className="vneid-badge">
                    <span className="vneid-badge-icon">★</span> VNeID OAuth2
                  </div>
                </div>
                <h3 style={{ color: '#ffffff', fontSize: '1.2rem', marginBottom: '8px' }}>Xác thực nhanh với ứng dụng VNeID</h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.875rem', lineHeight: '1.6', marginBottom: '20px' }}>
                  Hệ thống tự động đồng bộ họ tên, CCCD và số điện thoại từ VNeID để tiết kiệm 100% thời gian nhập liệu thủ công.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.825rem', color: '#93c5fd' }}>
                    <CheckCircle size={14} color="#10b981" /> Bảo mật thông tin theo tiêu chuẩn Bộ Công an
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.825rem', color: '#93c5fd' }}>
                    <CheckCircle size={14} color="#10b981" /> Nhận ngay mã QR phiếu hẹn cá nhân hóa
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Key Stats Bar */}
      <section style={{ maxWidth: '1280px', margin: '-30px auto 40px', padding: '0 24px', position: 'relative', zIndex: 10 }}>
        <div style={{ background: '#ffffff', borderRadius: '16px', padding: '24px', boxShadow: '0 10px 30px rgba(15, 41, 66, 0.08)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f2942' }}>1,480+</div>
              <div style={{ fontSize: '0.825rem', color: '#64748b' }}>Lượt phục vụ đúng hẹn / tháng</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f2942' }}>99.2%</div>
              <div style={{ fontSize: '0.825rem', color: '#64748b' }}>Tỷ lệ hài lòng công dân</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f2942' }}>&lt; 5 Phút</div>
              <div style={{ fontSize: '0.825rem', color: '#64748b' }}>Thời gian tiếp đón tại quầy</div>
            </div>
          </div>
        </div>
      </section>

      {/* Procedures Catalog Section */}
      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '1.85rem', color: '#0f2942', marginBottom: '8px' }}>Danh Mục Thủ Tục Hành Chính Tiếp Nhận</h2>
          <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Chọn thủ tục hành chính để xem chi tiết thông tin và đặt lịch hẹn giải quyết</p>
        </div>

        {/* Search & Category Filter */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          {/* Categories */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px', maxWidth: '100%' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '20px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  background: selectedCategory === cat ? '#0f2942' : '#ffffff',
                  color: selectedCategory === cat ? '#ffffff' : '#475569',
                  border: selectedCategory === cat ? 'none' : '1px solid #cbd5e1',
                  transition: 'all 0.2s ease',
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div style={{ position: 'relative', width: '300px' }}>
            <input
              type="text"
              placeholder="Tìm tên thủ tục, mã thủ tục..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '10px 14px 10px 38px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.875rem' }}
            />
            <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '11px' }} />
          </div>
        </div>

        {/* Procedures Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '20px' }}>
          {filteredProcedures.map((proc) => (
            <div key={proc.id} className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '3px 10px', borderRadius: '6px', background: '#e0f2fe', color: '#0369a1' }}>
                    {proc.code}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>{proc.category}</span>
                </div>
                <h3 style={{ fontSize: '1.1rem', color: '#0f2942', marginBottom: '8px', lineHeight: '1.4' }}>{proc.name}</h3>
                <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '16px', lineHeight: '1.5' }}>{proc.description}</p>

                {/* Info badges */}
                <div style={{ fontSize: '0.8rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px', background: '#f8fafc', padding: '10px', borderRadius: '8px' }}>
                  <div>⏱️ Thời gian giải quyết: <strong>{proc.processingDays === 0 ? 'Trong ngày' : `${proc.processingDays} ngày làm việc`}</strong></div>
                  <div>💰 Lệ phí: <strong>{proc.fee === 0 ? 'Miễn phí' : `${proc.fee.toLocaleString('vi-VN')} VNĐ`}</strong></div>
                  <div>🏛️ Tiếp nhận tại: <strong>{proc.counterId === 'Q1' ? 'Quầy 1 (Hộ tịch)' : proc.counterId === 'Q2' ? 'Quầy 2 (Chứng thực)' : proc.counterId === 'Q3' ? 'Quầy 3 (Đất đai)' : 'Quầy 4 (Kinh doanh & XD)'}</strong></div>
                </div>
              </div>

              <Link
                href={user ? `/dat-lich?procId=${proc.id}` : buildVNeIDAuthUrl(`/dat-lich?procId=${proc.id}`)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  width: '100%',
                  padding: '10px',
                  borderRadius: '8px',
                  background: '#0f2942',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  transition: 'background 0.2s ease',
                }}
              >
                <Calendar size={16} color="#10b981" /> Đặt lịch thủ tục này
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
