import { apiClient } from '../../../core/api';
import { DashboardKPIs, OfficerProductivity } from './types';

export const fetchDashboardKPIs = async (): Promise<DashboardKPIs> => {
  const res = await apiClient.get('/reports/dashboard');
  return res.data.data;
};

export const fetchOfficerProductivity = async (): Promise<OfficerProductivity[]> => {
  const res = await apiClient.get('/reports/officers');
  return res.data.data;
};

export const triggerCSVExport = async (reportType: string = 'appointments'): Promise<void> => {
  window.open(`http://localhost:8000/api/v1/reports/export?report_type=${reportType}`, '_blank');
};
