import { apiClient } from '../../../core/api';
import { AdminProcedure, CapacityConfig, HolidayItem } from './types';

export const fetchAdminProcedures = async (): Promise<AdminProcedure[]> => {
  const res = await apiClient.get('/admin/procedures');
  return res.data.data;
};

export const createAdminProcedure = async (payload: Partial<AdminProcedure>): Promise<any> => {
  const res = await apiClient.post('/admin/procedures', payload);
  return res.data.data;
};

export const fetchCapacityConfig = async (): Promise<CapacityConfig> => {
  const res = await apiClient.get('/admin/capacity');
  return res.data.data;
};

export const updateCapacityConfig = async (payload: CapacityConfig): Promise<any> => {
  const res = await apiClient.put('/admin/capacity', payload);
  return res.data.data;
};

export const fetchHolidays = async (): Promise<HolidayItem[]> => {
  const res = await apiClient.get('/admin/holidays');
  return res.data.data;
};

export const addHoliday = async (payload: HolidayItem): Promise<any> => {
  const res = await apiClient.post('/admin/holidays', payload);
  return res.data.data;
};
