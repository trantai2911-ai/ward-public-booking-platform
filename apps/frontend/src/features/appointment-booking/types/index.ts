export interface Procedure {
  id: string;
  code: string;
  name: string;
  category: string;
  description: string;
  processing_days: number;
  fee: number;
  required_docs: string[];
}

export interface Slot {
  slot_id: string;
  tenant_id: string;
  slot_date: string;
  start_time_str: string;
  end_time_str: string;
  max_capacity: number;
  booked_count: number;
  available: boolean;
}

export interface CreateAppointmentPayload {
  citizen_cccd: string;
  citizen_name: string;
  procedure_id: string;
  procedure_name: string;
  procedure_code: string;
  slot_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
}

export interface AppointmentConfirmation {
  appointment_id: string;
  ticket_code: string;
  citizen_cccd: string;
  citizen_name: string;
  procedure_name: string;
  slot_window: string;
  qr_signed_jws: string;
  status: string;
  created_at: string;
}
