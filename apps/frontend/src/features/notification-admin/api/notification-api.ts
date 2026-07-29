import { apiClient } from '../../../core/api';
import { NotificationRecord, NotificationTemplateItem, NotificationStats } from './types';

export const fetchNotificationHistory = async (): Promise<NotificationRecord[]> => {
  const res = await apiClient.get('/notifications/history');
  return res.data.data;
};

export const fetchNotificationTemplates = async (): Promise<NotificationTemplateItem[]> => {
  const res = await apiClient.get('/notifications/templates');
  return res.data.data;
};

export const fetchNotificationStats = async (): Promise<NotificationStats> => {
  const res = await apiClient.get('/notifications/statistics');
  return res.data.data;
};

export const sendTestNotification = async (channel: string, recipient: string): Promise<any> => {
  const res = await apiClient.post('/notifications/test', {
    channel,
    recipient,
    message: 'Thử nghiệm gửi tin nhắn đa kênh từ Cổng DVC Phường',
  });
  return res.data;
};
