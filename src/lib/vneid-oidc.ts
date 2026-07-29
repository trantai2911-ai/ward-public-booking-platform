import { VNeIDUser } from './types';

// Cấu hình chuẩn OIDC VNeID (Sandbox / Production endpoint schema)
export const VNEID_OIDC_CONFIG = {
  clientId: 'ubnd_ward_booking_app',
  clientSecret: 'secret_sandbox_vneid_key_2026',
  authorizeEndpoint: '/vneid-sandbox', // Mock Sandbox page or real OIDC auth URL
  tokenEndpoint: '/api/auth/vneid/token',
  userinfoEndpoint: '/api/auth/vneid/userinfo',
  redirectUri: typeof window !== 'undefined' ? `${window.location.origin}/api/auth/vneid/callback` : '/api/auth/vneid/callback',
  scopes: ['openid', 'profile', 'cccd', 'phone', 'address'],
};

// Danh sách tài khoản thử nghiệm VNeID Sandbox
export const MOCK_VNEID_USERS: VNeIDUser[] = [
  {
    sub: '001095012839',
    name: 'NGUYỄN VĂN AN',
    birthdate: '1992-05-14',
    gender: 'Nam',
    phone_number: '0912345678',
    address: 'Số 15, Đường Lê Lợi, Phường 1, TP. Hồ Chí Minh',
    ethnicity: 'Kinh',
    issuance_date: '2021-10-15',
    authenticatedAt: new Date().toISOString(),
    authLevel: 'Level 2',
  },
  {
    sub: '079198005432',
    name: 'TRẦN THỊ THU MAI',
    birthdate: '1995-11-20',
    gender: 'Nữ',
    phone_number: '0987654321',
    address: 'Số 42, Ngõ 102 Đường Điện Biên Phủ, Phường 1, TP. Hồ Chí Minh',
    ethnicity: 'Kinh',
    issuance_date: '2022-03-10',
    authenticatedAt: new Date().toISOString(),
    authLevel: 'Level 2',
  },
  {
    sub: '038089001122',
    name: 'LÊ HOÀNG NAM',
    birthdate: '1989-08-03',
    gender: 'Nam',
    phone_number: '0905112233',
    address: 'Số 88, Phố Nguyễn Huệ, Phường 1, TP. Hồ Chí Minh',
    ethnicity: 'Kinh',
    issuance_date: '2021-06-25',
    authenticatedAt: new Date().toISOString(),
    authLevel: 'Level 2',
  },
];

const STORAGE_KEY = 'vneid_authenticated_user';

export function getStoredVNeIDUser(): VNeIDUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error('Failed to read VNeID user session:', e);
    return null;
  }
}

export function setStoredVNeIDUser(user: VNeIDUser | null): void {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function buildVNeIDAuthUrl(returnTo: string = '/dat-lich'): string {
  const state = encodeURIComponent(JSON.stringify({ returnTo }));
  return `/vneid-sandbox?state=${state}&client_id=${VNEID_OIDC_CONFIG.clientId}&response_type=code&scope=${VNEID_OIDC_CONFIG.scopes.join('+')}`;
}
