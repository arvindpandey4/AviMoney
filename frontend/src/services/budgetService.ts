import api from './api';
import { BudgetData } from '../types';

export const getBudget = async (): Promise<BudgetData> => {
  const res = await api.get<BudgetData>('/budget');
  return res.data;
};

export const upsertBudget = async (amount: number): Promise<{ id: string; amount: number }> => {
  const res = await api.post<{ id: string; amount: number }>('/budget', { amount });
  return res.data;
};
