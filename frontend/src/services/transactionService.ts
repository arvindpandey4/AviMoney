import api from './api';
import { Transaction, CreateTransactionPayload } from '../types';

export const getTransactions = async (): Promise<Transaction[]> => {
  const res = await api.get<Transaction[]>('/transactions');
  return res.data;
};

export const createTransaction = async (
  payload: CreateTransactionPayload,
): Promise<{ id: string }> => {
  const res = await api.post<{ id: string }>('/transactions', payload);
  return res.data;
};

export const updateTransaction = async (
  id: string,
  payload: { amount?: number; merchant?: string; category?: string },
): Promise<{ success: true }> => {
  const res = await api.put<{ success: true }>(`/transactions/${id}`, payload);
  return res.data;
};

export const deleteTransaction = async (id: string): Promise<{ success: true }> => {
  const res = await api.delete<{ success: true }>(`/transactions/${id}`);
  return res.data;
};
