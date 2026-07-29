'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck, Calendar, Search, Monitor, UserCheck, LogOut, Building2, PhoneCall, Clock, Menu, X } from 'lucide-react';
import './globals.css';
import { getStoredVNeIDUser, setStoredVNeIDUser, buildVNeIDAuthUrl } from '@/lib/vneid-oidc';
import { VNeIDUser } from '@/lib/types';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<VNeIDUser | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setUser(getStoredVNeIDUser());
    const handleStorage = () => setUser(getStoredVNeIDUser());
    window.addEventListener('storage', handleStorage);
    window.addEventListener('vneid_auth_change', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('vneid_auth_change', handleStorage);
    };
  }, [pathname]);

  const handleLogout = () => {
    setStoredVNeIDUser(null);
    setUser(null);
    window.dispatchEvent(new Event('vneid_auth_change'));
  };

  const navLinks = [
    { href: '/', label: 'Trang chủ', icon: Building2 },
    { href: '/dat-lich', label: 'Đặt lịch hẹn', icon: Calendar },
    { href: '/tra-cuu', label: 'Tra cứu phiếu', icon: Search },
    { href: '/can-bo', label: 'Dashboard Cán bộ', icon: UserCheck },
    { href: '/man-hinh-sanh', label: 'Màn hình sảnh (TV)', icon: Monitor },
  ];

  // If on TV Kiosk mode, display full screen without standard header/footer
  const isKioskMode = pathname === '/man-hinh-sanh';

  return (
    <html lang="vi">
      <head>
        <title>Hệ thống Đặt lịch hẹn Hành chính công UBND Phường - Tích hợp VNeID</title>
        <meta name="description" content="Cổng dịch vụ đăng ký và đặt lịch hẹn giải quyết thủ tục hành chính trực tuyến UBND Phường thông qua xác thực tài khoản định danh điện tử VNeID." />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body>
        {!isKioskMode && (
          <>
            {/* Top National Header Bar */}
            <div style={{ background: '#0a1b2d', color: '#94a3b8', fontSize: '0.8rem', padding: '6px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span style={{ color: '#e2e8f0', fontWeight: 600 }}>CỔNG DỊCH VỤ CÔNG UBND PHƯỜNG</span>
                  <span style={{ color: 'rgba(255,255,255,0.3)' }}>|</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={12} color="#10b981" /> Giờ tiếp đón: 07:30 - 11:30 & 13:30 - 17:00 (Thứ 2 - Thứ 6)
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <PhoneCall size={12} color="#f59e0b" /> Hotline: 1900 8899 (Miễn phí)
                  </span>
                </div>
              </div>
            </div>

            {/* Main Navbar */}
            <header style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(15, 41, 66, 0.96)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#ffffff' }}>
              <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {/* Logo & Ward Brand */}
                <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(245, 158, 11, 0.4)' }}>
                    <Building2 color="#0f2942" size={24} />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, fontFamily: 'var(--font-heading)', letterSpacing: '-0.01em', color: '#ffffff' }}>
                      UBND PHƯỜNG 1
                    </div>
                    <div style={{ fontSize: '0.725rem', color: '#93c5fd', letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: 600 }}>
                      Trung tâm Hành chính công Điện tử
                    </div>
                  </div>
                </Link>

                {/* Nav Links Desktop */}
                <nav className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    const isActive = pathname === link.href;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '8px 16px',
                          borderRadius: '8px',
                          fontSize: '0.9rem',
                          fontWeight: isActive ? 600 : 500,
                          color: isActive ? '#ffffff' : '#cbd5e1',
                          background: isActive ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <Icon size={16} color={isActive ? '#10b981' : '#94a3b8'} />
                        {link.label}
                      </Link>
                    );
                  })}
                </nav>

                {/* VNeID User Action */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {user ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.08)', padding: '6px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.15)' }}>
                      <div className="vneid-badge">
                        <span className="vneid-badge-icon">★</span>
                        VNeID
                      </div>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ffffff' }}>{user.name}</div>
                        <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>CCCD: {user.sub}</div>
                      </div>
                      <button
                        onClick={handleLogout}
                        title="Đăng xuất"
                        style={{ color: '#ef4444', padding: '4px', borderRadius: '6px', marginLeft: '4px' }}
                      >
                        <LogOut size={16} />
                      </button>
                    </div>
                  ) : (
                    <Link
                      href={buildVNeIDAuthUrl()}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
                        color: '#ffffff',
                        padding: '8px 16px',
                        borderRadius: '10px',
                        fontSize: '0.875rem',
                        fontWeight: 700,
                        boxShadow: '0 4px 12px rgba(220, 38, 38, 0.3)',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <ShieldCheck size={18} color="#f59e0b" />
                      Đăng nhập VNeID
                    </Link>
                  )}

                  {/* Mobile menu trigger button */}
                  <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="nav-mobile-btn"
                    style={{ color: '#ffffff', padding: '8px', borderRadius: '8px' }}
                  >
                    {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                  </button>
                </div>
              </div>

              {/* Mobile Drawer Navigation */}
              {mobileMenuOpen && (
                <div style={{ background: '#0f2942', padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {navLinks.map((link) => {
                      const Icon = link.icon;
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setMobileMenuOpen(false)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '10px 14px',
                            borderRadius: '8px',
                            color: '#ffffff',
                            background: pathname === link.href ? 'rgba(255,255,255,0.15)' : 'transparent',
                          }}
                        >
                          <Icon size={18} color="#10b981" />
                          {link.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </header>
          </>
        )}

        {/* Main Content Area */}
        <main style={{ flex: 1 }}>{children}</main>

        {/* Civic Footer */}
        {!isKioskMode && (
          <footer style={{ background: '#0a1b2d', color: '#94a3b8', borderTop: '1px solid rgba(255,255,255,0.1)', padding: '40px 24px 20px' }}>
            <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px', marginBottom: '32px' }}>
              <div>
                <div style={{ color: '#ffffff', fontWeight: 800, fontSize: '1.1rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Building2 color="#f59e0b" size={20} />
                  UBND PHƯỜNG 1 - TRUNG TÂM HÀNH CHÍNH CÔNG
                </div>
                <p style={{ fontSize: '0.875rem', lineHeight: '1.6', color: '#cbd5e1' }}>
                  Hệ thống tiếp nhận và hẹn giờ giải quyết thủ tục hành chính công trực tuyến cho nhân dân trên địa bàn. Áp dụng xác thực định danh điện tử VNeID Mức 2.
                </p>
              </div>

              <div>
                <h4 style={{ color: '#ffffff', fontSize: '0.95rem', marginBottom: '12px' }}>THÔNG TIN LIÊN HỆ</h4>
                <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div>📍 Địa chỉ: Trụ sở UBND Phường 1, Số 01 Đường Lê Lợi, Phường 1</div>
                  <div>📞 Điện thoại quầy tiếp nhận: (028) 3822 9999</div>
                  <div>✉️ Email tiếp nhận phản ánh: hanhchinhcong@phuong1.gov.vn</div>
                </div>
              </div>

              <div>
                <h4 style={{ color: '#ffffff', fontSize: '0.95rem', marginBottom: '12px' }}>XÁC THỰC VNeID OIDC</h4>
                <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: '1.6' }}>
                  Tích hợp sẵn cổng kết nối OIDC tuân thủ Tiêu chuẩn Kỹ thuật của Trung tâm Dữ liệu Quốc gia về Dân cư - Bộ Công an.
                </p>
              </div>
            </div>

            <div style={{ maxWidth: '1280px', margin: '0 auto', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.08)', textAlign: 'center', fontSize: '0.8rem', color: '#64748b' }}>
              © 2026 Ủy ban Nhân dân Phường 1. Bản quyền thuộc về Bộ phận Tiếp nhận và Trả kết quả Hành chính công.
            </div>
          </footer>
        )}
      </body>
    </html>
  );
}
