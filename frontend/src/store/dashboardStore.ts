import { create } from 'zustand';
import { DashboardData, PredictionData, CategoryData, AiInsight, IntelligenceInsight } from '../types';
import { getDashboard, getPrediction, getCategories } from '../services/analyticsService';
import { getAiInsights } from '../services/aiService';
import { getIntelligenceInsights } from '../services/intelligenceService';

const CACHE_TTL_MS = 60_000; // 60 seconds

interface DashboardState {
  dashboard: DashboardData | null;
  prediction: PredictionData | null;
  categories: CategoryData | null;
  insight: AiInsight | null;
  intelligenceInsights: IntelligenceInsight[];
  loading: boolean;
  error: string | null;
  lastFetchedAt: number | null;
  fetch: (force?: boolean) => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  dashboard: null,
  prediction: null,
  categories: null,
  insight: null,
  intelligenceInsights: [],
  loading: false,
  error: null,
  lastFetchedAt: null,

  fetch: async (force = false) => {
    const { lastFetchedAt, loading } = get();
    const isFresh = lastFetchedAt !== null && Date.now() - lastFetchedAt < CACHE_TTL_MS;

    if (loading || (isFresh && !force)) return;

    set({ loading: true, error: null });
    try {
      const [dashboard, prediction, categories, insight, intelligenceInsights] = await Promise.all([
        getDashboard(),
        getPrediction(),
        getCategories(),
        getAiInsights(),
        getIntelligenceInsights().catch(() => [] as IntelligenceInsight[]),
      ]);
      set({ dashboard, prediction, categories, insight, intelligenceInsights, loading: false, lastFetchedAt: Date.now() });
    } catch {
      set({ error: 'Something went wrong. Try again.', loading: false });
    }
  },
}));
