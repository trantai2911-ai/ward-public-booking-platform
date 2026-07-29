import QRCode from 'qrcode';
import { BookingTicket, TimeSlot, VNeIDUser } from '../types';
import { getProcedureById } from './procedure-service';
import { INITIAL_COUNTERS, updateCounterServingTicket } from './counter-service';

export const STANDARD_TIME_SLOTS: string[] = [
  '08:00 - 08:30',
  '08:30 - 09:00',
  '09:00 - 09:30',
  '09:30 - 10:00',
  '10:00 - 10:30',
  '10:30 - 11:00',
  '13:30 - 14:00',
  '14:00 - 14:30',
  '14:30 - 15:00',
  '15:00 - 15:30',
  '15:30 - 16:00',
  '16:00 - 16:30',
];

const STORAGE_BOOKINGS_KEY = 'vneid_ward_booking_tickets_v1';

// Seed demo tickets for testing instantly
export const SEED_BOOKINGS: BookingTicket[] = [
  {
    id: 'HCP-20260728-1001',
    procedureId: 'proc-01',
    procedureName: 'Đăng ký kết hôn lần đầu',
    category: 'Tư pháp - Hộ tịch',
    counterId: 'Q1',
    counterName: 'Quầy 01 - Tư pháp & Hộ tịch',
    citizenName: 'NGUYỄN VĂN AN',
    citizenCccd: '001095012839',
    citizenPhone: '0912345678',
    bookingDate: new Date().toISOString().split('T')[0],
    timeSlot: '08:30 - 09:00',
    queueNumber: 'A-001',
    status: 'checked_in',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    checkedInAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 'HCP-20260728-1002',
    procedureId: 'proc-03',
    procedureName: 'Chứng thực bản sao từ bản chính (Sao y công chứng)',
    category: 'Chứng thực & Sao y',
    counterId: 'Q2',
    counterName: 'Quầy 02 - Chứng thực & Sao y',
    citizenName: 'TRẦN THỊ THU MAI',
    citizenCccd: '079198005432',
    citizenPhone: '0987654321',
    bookingDate: new Date().toISOString().split('T')[0],
    timeSlot: '09:00 - 09:30',
    queueNumber: 'B-002',
    status: 'pending',
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'HCP-20260728-1003',
    procedureId: 'proc-05',
    procedureName: 'Đăng ký biến động đất đai / Cập nhật biến động',
    category: 'Đất đai - Địa chính',
    counterId: 'Q3',
    counterName: 'Quầy 03 - Đất đai & Địa chính',
    citizenName: 'LÊ HOÀNG NAM',
    citizenCccd: '038089001122',
    citizenPhone: '0905112233',
    bookingDate: new Date().toISOString().split('T')[0],
    timeSlot: '09:30 - 10:00',
    queueNumber: 'C-003',
    status: 'pending',
    createdAt: new Date(Date.now() - 9000000).toISOString(),
  }
];

export function getAllBookings(): BookingTicket[] {
  if (typeof window === 'undefined') return SEED_BOOKINGS;
  try {
    const raw = localStorage.getItem(STORAGE_BOOKINGS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(SEED_BOOKINGS));
      return SEED_BOOKINGS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return SEED_BOOKINGS;
  }
}

export function saveAllBookings(tickets: BookingTicket[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(tickets));
    window.dispatchEvent(new Event('storage_booking_update'));
  } catch (e) {
    console.error('Failed to save bookings:', e);
  }
}

export function getTimeSlotsForDate(dateStr: string, procedureId: string): TimeSlot[] {
  const allBookings = getAllBookings();
  const dateBookings = allBookings.filter(b => b.bookingDate === dateStr && b.procedureId === procedureId && b.status !== 'cancelled');

  return STANDARD_TIME_SLOTS.map((slot, index) => {
    const bookedInSlot = dateBookings.filter(b => b.timeSlot === slot).length;
    const maxCapacity = 5; // Tối đa 5 lượt tiếp nhận mỗi khung 30 phút
    return {
      id: `slot-${index}`,
      timeRange: slot,
      maxCapacity,
      currentBooked: bookedInSlot,
      available: bookedInSlot < maxCapacity
    };
  });
}

export async function createBookingTicket(
  user: VNeIDUser,
  procedureId: string,
  bookingDate: string,
  timeSlot: string
): Promise<BookingTicket> {
  const procedure = getProcedureById(procedureId);
  if (!procedure) throw new Error('Thủ tục hành chính không tồn tại');

  const counter = INITIAL_COUNTERS.find(c => c.id === procedure.counterId) || INITIAL_COUNTERS[0];

  // Generate unique Ticket Code & Queue Number
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const dateFormatted = bookingDate.replace(/-/g, '');
  const id = `HCP-${dateFormatted}-${randomSuffix}`;

  // Prefix letter based on counter
  const counterPrefix = counter.id === 'Q1' ? 'A' : counter.id === 'Q2' ? 'B' : counter.id === 'Q3' ? 'C' : 'D';
  const allBookings = getAllBookings();
  const countTodayCounter = allBookings.filter(b => b.bookingDate === bookingDate && b.counterId === counter.id).length + 1;
  const queueNumber = `${counterPrefix}-${countTodayCounter.toString().padStart(3, '0')}`;

  // Generate QR Payload
  const qrPayload = JSON.stringify({
    ticketId: id,
    cccd: user.sub,
    name: user.name,
    procedure: procedure.name,
    date: bookingDate,
    slot: timeSlot,
    queue: queueNumber
  });

  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    margin: 2,
    width: 280,
    color: {
      dark: '#0f2942',
      light: '#ffffff'
    }
  });

  const newTicket: BookingTicket = {
    id,
    procedureId: procedure.id,
    procedureName: procedure.name,
    category: procedure.category,
    counterId: counter.id,
    counterName: `${counter.code} - ${counter.name}`,
    citizenName: user.name,
    citizenCccd: user.sub,
    citizenPhone: user.phone_number,
    bookingDate,
    timeSlot,
    queueNumber,
    qrDataUrl,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  const updatedList = [newTicket, ...allBookings];
  saveAllBookings(updatedList);
  return newTicket;
}

export function searchBookingTicket(query: string): BookingTicket | undefined {
  const cleanQuery = query.trim().toUpperCase();
  const list = getAllBookings();
  return list.find(b => b.id.toUpperCase() === cleanQuery || b.citizenCccd === cleanQuery || b.queueNumber.toUpperCase() === cleanQuery);
}

export function getCitizenBookings(cccd: string): BookingTicket[] {
  const list = getAllBookings();
  return list.filter(b => b.citizenCccd === cccd);
}

export function updateBookingStatus(ticketId: string, newStatus: BookingTicket['status'], note?: string): BookingTicket | undefined {
  const list = getAllBookings();
  let updatedTicket: BookingTicket | undefined;

  const updatedList = list.map(b => {
    if (b.id === ticketId) {
      const now = new Date().toISOString();
      updatedTicket = {
        ...b,
        status: newStatus,
        note: note ?? b.note,
        checkedInAt: newStatus === 'checked_in' ? now : b.checkedInAt,
        completedAt: newStatus === 'completed' ? now : b.completedAt,
      };
      return updatedTicket;
    }
    return b;
  });

  if (updatedTicket) {
    saveAllBookings(updatedList);
    // If ticket is processing (being called at counter), update active ticket on Counter Service
    if (newStatus === 'processing') {
      updateCounterServingTicket(updatedTicket.counterId, updatedTicket.queueNumber);
    } else if (newStatus === 'completed' || newStatus === 'cancelled') {
      // Clear counter if this ticket was serving
      const counters = INITIAL_COUNTERS;
      const counter = counters.find(c => c.id === updatedTicket?.counterId);
      if (counter && counter.currentServingTicket === updatedTicket.queueNumber) {
        updateCounterServingTicket(updatedTicket.counterId, undefined);
      }
    }
  }

  return updatedTicket;
}
