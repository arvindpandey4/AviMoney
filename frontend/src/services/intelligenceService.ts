import api from './api';
import { IntelligenceInsight } from '../types';

export const getIntelligenceInsights = async (): Promise<IntelligenceInsight[]> => {
  const res = await api.get<IntelligenceInsight[]>('/intelligence');
  return res.data;
};
