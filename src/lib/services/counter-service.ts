import { Counter } from '../types';

export const INITIAL_COUNTERS: Counter[] = [
  {
    id: 'Q1',
    code: 'Quầy 01',
    name: 'Tư pháp & Hộ tịch',
    officerName: 'Cán bộ Nguyễn Thị Ngọc',
    category: 'Tư pháp - Hộ tịch',
    status: 'active',
  },
  {
    id: 'Q2',
    code: 'Quầy 02',
    name: 'Chứng thực & Sao y',
    officerName: 'Cán bộ Trần Văn Thành',
    category: 'Chứng thực & Sao y',
    status: 'active',
  },
  {
    id: 'Q3',
    code: 'Quầy 03',
    name: 'Đất đai & Địa chính',
    officerName: 'Cán bộ Phạm Minh Tuấn',
    category: 'Đất đai - Địa chính',
    status: 'active',
  },
  {
    id: 'Q4',
    code: 'Quầy 04',
    name: 'Kinh doanh & Xây dựng',
    officerName: 'Cán bộ Lê Thanh Hải',
    category: 'Đăng ký kinh doanh',
    status: 'active',
  },
];

const COUNTERS_STORAGE_KEY = 'vneid_ward_counters_state';

export function getCounters(): Counter[] {
  if (typeof window === 'undefined') return INITIAL_COUNTERS;
  try {
    const data = localStorage.getItem(COUNTERS_STORAGE_KEY);
    return data ? JSON.parse(data) : INITIAL_COUNTERS;
  } catch (e) {
    return INITIAL_COUNTERS;
  }
}

export function saveCounters(counters: Counter[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(COUNTERS_STORAGE_KEY, JSON.stringify(counters));
    // Dispatch custom event for real-time updates across tabs (for TV Kiosk display)
    window.dispatchEvent(new Event('storage_counter_update'));
  } catch (e) {
    console.error('Error saving counters:', e);
  }
}

export function updateCounterServingTicket(counterId: string, ticketCode: string | undefined): Counter[] {
  const list = getCounters();
  const updated = list.map(c => {
    if (c.id === counterId) {
      return {
        ...c,
        currentServingTicket: ticketCode,
        status: ticketCode ? 'busy' as const : 'active' as const
      };
    }
    return c;
  });
  saveCounters(updated);
  return updated;
}
