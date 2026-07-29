export interface CheckInResponse {
  appointment_id: string;
  ticket_code: string;
  citizen_name: string;
  citizen_cccd: string;
  procedure_name: string;
  queue_number: string;
  status: string;
  checked_in_at: string;
}
