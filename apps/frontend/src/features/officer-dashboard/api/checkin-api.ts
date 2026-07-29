import { apiClient } from '../../../core/api';
import { CheckInResponse } from '../types';

export const checkInWithQR = async (ticketCodeOrQr: string): Promise<CheckInResponse> => {
  const response = await apiClient.post('/checkin/qr', {
    ticket_code_or_qr: ticketCodeOrQr,
    counter_id: 'COUNTER-01',
  });
  return response.data.data;
};
