// Types for VNeID User claims, Procedures, Bookings, and Counters

export interface VNeIDUser {
  sub: string; // Mã định danh cá nhân / Số CCCD
  name: string; // Họ và tên
  birthdate: string; // Ngày sinh YYYY-MM-DD
  gender: 'Nam' | 'Nữ';
  phone_number: string; // Số điện thoại
  address: string; // Địa chỉ thường trú
  ethnicity?: string; // Dân tộc
  issuance_date?: string; // Ngày cấp CCCD
  authenticatedAt: string; // ISO String timestamp
  authLevel: 'Level 2' | 'Level 1';
}

export interface Procedure {
  id: string;
  code: string;
  name: string;
  category: 'Tư pháp - Hộ tịch' | 'Đất đai - Địa chính' | 'Đăng ký kinh doanh' | 'Chứng thực & Sao y' | 'Lao động - Xã hội' | 'Xây dựng - Đô thị';
  description: string;
  processingDays: number; // Số ngày xử lý dự kiến
  fee: number; // Lệ phí (VND)
  requiredDocs: string[]; // Danh mục hồ sơ cần chuẩn bị
  counterId: string; // Mã quầy phụ trách
}

export interface TimeSlot {
  id: string;
  timeRange: string; // e.g. "08:00 - 08:30"
  maxCapacity: number;
  currentBooked: number;
  available: boolean;
}

export type BookingStatus = 'pending' | 'checked_in' | 'processing' | 'completed' | 'cancelled' | 'expired';

export interface BookingTicket {
  id: string; // Ticket code, e.g., HCP-20260728-8839
  procedureId: string;
  procedureName: string;
  category: string;
  counterId: string;
  counterName: string;
  citizenName: string;
  citizenCccd: string;
  citizenPhone: string;
  bookingDate: string; // YYYY-MM-DD
  timeSlot: string; // "08:30 - 09:00"
  queueNumber: string; // Số thứ tự quầy, e.g. "A-012"
  qrDataUrl?: string;
  status: BookingStatus;
  createdAt: string;
  checkedInAt?: string;
  completedAt?: string;
  note?: string;
}

export interface Counter {
  id: string;
  code: string; // Q1, Q2, Q3
  name: string; // e.g. Quầy 1: Hộ tịch - Tư pháp
  officerName: string;
  category: string;
  status: 'active' | 'busy' | 'offline';
  currentServingTicket?: string;
}
