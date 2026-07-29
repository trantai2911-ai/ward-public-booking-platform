export interface DashboardKPIs {
  total_appointments_today: number;
  waiting_citizens_count: number;
  in_service_count: number;
  completed_services_count: number;
  average_waiting_time_minutes: number;
  average_service_time_minutes: number;
  notification_delivery_rate_percent: number;
  counter_active_count: number;
  system_health_status: string;
}

export interface OfficerProductivity {
  officer_id: string;
  officer_name: string;
  counter_id: string;
  completed_count: number;
  average_handle_time_minutes: number;
  satisfaction_rating: number;
}
