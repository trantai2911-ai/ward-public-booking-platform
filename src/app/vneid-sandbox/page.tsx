'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShieldCheck, QrCode, Smartphone, KeyRound, CheckCircle2, User, ArrowLeft, Lock } from 'lucide-react';
import { MOCK_VNEID_USERS, setStoredVNeIDUser } from '@/lib/vneid-oidc';
import { VNeIDUser } from '@/lib/types';

export const dynamic = 'force-dynamic';

function VNeIDSandboxContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<'qr' | 'password'>('qr');
  const [selectedUser, setSelectedUser] = useState<VNeIDUser>(MOCK_VNEID_USERS[0]);
  const [customCccd, setCustomCccd] = useState('');
  const [customName, setCustomName] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  const stateParam = searchParams.get('state');
  let returnTo = '/dat-lich';
  if (stateParam) {
    try {
      const parsed = JSON.parse(decodeURIComponent(stateParam));
      if (parsed.returnTo) returnTo = parsed.returnTo;
    } catch (e) {
      // ignore
    }
  }

  const handleLoginUser = (user: VNeIDUser) => {
    setLoading(true);
    setTimeout(() => {
      setStoredVNeIDUser(user);
      window.dispatchEvent(new Event('vneid_auth_change'));
      router.push(returnTo);
    }, 800);
  };

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCccd || !customName) return;
    const user: VNeIDUser = {
      sub: customCccd,
      name: customName.toUpperCase(),
      birthdate: '1990-01-01',
      gender: 'Nam',
      phone_number: '0901234567',
      address: 'Số 100, Phường 1, TP. Hồ Chí Minh',
      authenticatedAt: new Date().toISOString(),
      authLevel: 'Level 2',
    };
    handleLoginUser(user);
  };

  return (
    <div style={{ minHeight: '85vh', background: 'linear-gradient(135deg, #0a1b2d 0%, #0f2942 50%, #163a5c 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: '480px', background: '#ffffff', borderRadius: '20px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)' }}>
        
        {/* VNeID Ministry of Public Security Header */}
        <div style={{ background: 'linear-gradient(135deg, #b91c1c 0%, #991b1b 100%)', color: '#ffffff', padding: '24px 20px', textAlign: 'center', position: 'relative' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '56px', height: '56px', borderRadius: '50%', background: '#ffffff', marginBottom: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
            <ShieldCheck size={36} color="#b91c1c" />
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', fontFamily: 'var(--font-heading)', textTransform: 'uppercase', letterSpacing: '0.02em' }}>
            ĐỊNH DANH ĐIỆN TỬ VNeID
          </h2>
          <p style={{ fontSize: '0.75rem', color: '#fecaca', marginTop: '4px' }}>
            Cổng xác thực OAuth 2.0 / OpenID Connect Quốc gia (BCA)
          </p>
          <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.65rem', fontWeight: 700, color: '#ffffff' }}>
            SANDBOX MODE
          </div>
        </div>

        {/* Tab Selector */}
        <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
          <button
            onClick={() => setTab('qr')}
            style={{
              flex: 1,
              padding: '12px',
              fontWeight: 600,
              fontSize: '0.875rem',
              color: tab === 'qr' ? '#b91c1c' : '#64748b',
              borderBottom: tab === 'qr' ? '2px solid #b91c1c' : 'none',
              background: tab === 'qr' ? '#ffffff' : 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <QrCode size={16} /> Quét mã QR VNeID
          </button>
          <button
            onClick={() => setTab('password')}
            style={{
              flex: 1,
              padding: '12px',
              fontWeight: 600,
              fontSize: '0.875rem',
              color: tab === 'password' ? '#b91c1c' : '#64748b',
              borderBottom: tab === 'password' ? '2px solid #b91c1c' : 'none',
              background: tab === 'password' ? '#ffffff' : 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <KeyRound size={16} /> Số CCCD & Mật khẩu
          </button>
        </div>

        {/* Tab Body */}
        <div style={{ padding: '24px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div className="animate-pulse-slow" style={{ display: 'inline-flex', padding: '16px', borderRadius: '50%', background: '#fee2e2', color: '#b91c1c', marginBottom: '16px' }}>
                <ShieldCheck size={48} />
              </div>
              <h3 style={{ fontSize: '1.1rem', color: '#0f2942' }}>Đang xác thực thông tin VNeID...</h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '6px' }}>
                Đã cấp quyền chia sẻ thông tin định danh Mức 2 cho UBND Phường
              </p>
            </div>
          ) : tab === 'qr' ? (
            <div>
              {/* QR Code Tab */}
              <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <p style={{ fontSize: '0.875rem', color: '#475569', marginBottom: '16px' }}>
                  Mở ứng dụng <strong>VNeID</strong> trên điện thoại, chọn <strong>"Quét mã QR"</strong> để xác thực nhanh:
                </p>

                {/* Simulated Interactive QR Code container */}
                <div style={{ display: 'inline-block', padding: '16px', background: '#ffffff', borderRadius: '16px', border: '2px solid #fee2e2', boxShadow: '0 4px 15px rgba(185, 28, 28, 0.15)', position: 'relative' }}>
                  <img
                    src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=vneid-oidc-sandbox-ubnd-ward"
                    alt="VNeID QR Code Login"
                    style={{ width: '180px', height: '180px', display: 'block' }}
                  />
                  <div style={{ marginTop: '8px', fontSize: '0.7rem', color: '#dc2626', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                    <Smartphone size={12} /> Hạn dùng: 02:00 phút
                  </div>
                </div>
              </div>

              {/* Quick Select Test Users for Demo */}
              <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px dashed #cbd5e1' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#991b1b', textTransform: 'uppercase', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <CheckCircle2 size={14} /> Chọn nhanh tài khoản Demo (1-Click Login):
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {MOCK_VNEID_USERS.map((user) => (
                    <button
                      key={user.sub}
                      onClick={() => handleLoginUser(user)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        background: '#fef2f2',
                        border: '1px solid #fecaca',
                        textAlign: 'left',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, color: '#0f2942', fontSize: '0.875rem' }}>{user.name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>CCCD: {user.sub} • {user.phone_number}</div>
                      </div>
                      <span style={{ fontSize: '0.75rem', background: '#b91c1c', color: '#ffffff', padding: '4px 8px', borderRadius: '6px', fontWeight: 600 }}>
                        Chọn
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Custom CCCD Login Form Tab */
            <form onSubmit={handleCustomLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Số Căn cước công dân (12 số):
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    required
                    maxLength={12}
                    placeholder="VD: 001095012839"
                    value={customCccd}
                    onChange={(e) => setCustomCccd(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px 10px 38px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                  />
                  <User size={18} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Họ và tên công dân:
                </label>
                <input
                  type="text"
                  required
                  placeholder="VD: NGUYỄN VĂN A"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Mật khẩu tài khoản VNeID:
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="password"
                    defaultValue="******"
                    required
                    style={{ width: '100%', padding: '10px 12px 10px 38px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                  />
                  <Lock size={18} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                </div>
              </div>

              <button
                type="submit"
                style={{
                  width: '100%',
                  background: 'linear-gradient(135deg, #b91c1c 0%, #991b1b 100%)',
                  color: '#ffffff',
                  padding: '12px',
                  borderRadius: '10px',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  marginTop: '8px',
                  boxShadow: '0 4px 12px rgba(185, 28, 28, 0.3)'
                }}
              >
                Đăng nhập VNeID
              </button>
            </form>
          )}
        </div>

        {/* Back Link */}
        <div style={{ background: '#f8fafc', padding: '12px', textAlign: 'center', borderTop: '1px solid #e2e8f0' }}>
          <button
            onClick={() => router.push(returnTo)}
            style={{ fontSize: '0.8rem', color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          >
            <ArrowLeft size={14} /> Quay lại Cổng Dịch vụ công UBND Phường
          </button>
        </div>
      </div>
    </div>
  );
}

export default function VNeIDSandboxPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '40px', color: '#0f2942' }}>Đang tải Cổng định danh VNeID...</div>}>
      <VNeIDSandboxContent />
    </Suspense>
  );
}
