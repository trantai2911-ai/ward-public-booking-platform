import { apiClient } from '../../../core/api';

export interface QueueEntry {
  appointment_id: string;
  ticket_code: string;
  queue_number: string;
  citizen_name: string;
  procedure_name: string;
  status: string;
}

export const fetchWaitingQueue = async (): Promise<QueueEntry[]> => {
  const res = await apiClient.get('/queue/waiting');
  return res.data.data;
};

export const fetchCurrentServing = async (): Promise<QueueEntry[]> => {
  const res = await apiClient.get('/queue/current');
  return res.data.data;
};

export const callNextCitizen = async (appointmentId?: string): Promise<any> => {
  const res = await apiClient.post('/queue/call', { counter_id: 'COUNTER-01', appointment_id: appointmentId });
  return res.data.data;
};

export const startService = async (appointmentId: string): Promise<any> => {
  const res = await apiClient.post('/queue/start-service', { appointment_id: appointmentId });
  return res.data.data;
};

export const completeService = async (appointmentId: string): Promise<any> => {
  const res = await apiClient.post('/queue/complete', { appointment_id: appointmentId });
  return res.data.data;
};

export const markNoShow = async (appointmentId: string): Promise<any> => {
  const res = await apiClient.post('/queue/no-show', { appointment_id: appointmentId });
  return res.data.data;
};
