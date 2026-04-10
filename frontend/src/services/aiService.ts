import api from './api';
import { AiInsight } from '../types';

export const getAiInsights = async (): Promise<AiInsight> => {
  const res = await api.get<AiInsight>('/ai/insights');
  return res.data;
};
