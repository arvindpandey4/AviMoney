import api from './api';
import { DashboardData, PredictionData, CategoryData } from '../types';

export const getDashboard = async (): Promise<DashboardData> => {
  const res = await api.get<DashboardData>('/analytics/dashboard');
  return res.data;
};

export const getPrediction = async (): Promise<PredictionData> => {
  const res = await api.get<PredictionData>('/analytics/prediction');
  return res.data;
};

export const getCategories = async (): Promise<CategoryData> => {
  const res = await api.get<CategoryData>('/analytics/categories');
  return res.data;
};
