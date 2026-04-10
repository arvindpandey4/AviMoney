import api from './api';
import { AlertData } from '../types';

export const getAlerts = async (): Promise<AlertData[]> => {
  const res = await api.get<AlertData[]>('/alerts');
  return res.data;
};

export const markAlertAsRead = async (id: string): Promise<{ success: boolean }> => {
  const res = await api.patch<{ success: boolean }>(`/alerts/${id}/read`);
  return res.data;
};
