export interface AdminProcedure {
  id: string;
  code: string;
  name: string;
  category: string;
  description: string;
  processing_days: number;
  fee: number;
  required_docs: string[];
  status: string;
}

export interface CapacityConfig {
  max_slots_per_window: number;
  slot_duration_minutes: number;
  booking_advance_days: number;
  max_active_bookings_per_citizen: number;
}

export interface HolidayItem {
  holiday_date: string;
  description: string;
}
