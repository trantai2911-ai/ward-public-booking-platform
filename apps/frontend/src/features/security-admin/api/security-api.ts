import { apiClient } from '../../../core/api';
import { SystemUser, SystemRole } from './types';

export const fetchAdminUsers = async (): Promise<SystemUser[]> => {
  const res = await apiClient.get('/admin/users');
  return res.data.data;
};

export const fetchAdminRoles = async (): Promise<SystemRole[]> => {
  const res = await apiClient.get('/admin/roles');
  return res.data.data;
};

export const createAdminUser = async (payload: Partial<SystemUser>): Promise<any> => {
  const res = await apiClient.post('/admin/users', payload);
  return res.data.data;
};
