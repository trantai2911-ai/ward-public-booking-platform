import { apiClient } from '../../../core/api';
import { Procedure, Slot, CreateAppointmentPayload, AppointmentConfirmation } from '../types';

export const fetchProcedures = async (category?: string): Promise<Procedure[]> => {
  const response = await apiClient.get('/procedures', { params: { category } });
  return response.data.data;
};

export const fetchAvailableSlots = async (procedureId: string, slotDate: string): Promise<Slot[]> => {
  const response = await apiClient.get('/slots/available', {
    params: { procedure_id: procedureId, slot_date: slotDate },
  });
  return response.data.data;
};

export const createAppointment = async (payload: CreateAppointmentPayload): Promise<AppointmentConfirmation> => {
  const response = await apiClient.post('/appointments', payload);
  return response.data.data;
};
