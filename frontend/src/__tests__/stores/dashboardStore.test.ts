/**
 * Phase 2 — dashboardStore
 * Tests fetch operations for dashboard analytics data.
 */

jest.mock('../../services/analyticsService');
jest.mock('../../services/aiService');
jest.mock('../../services/intelligenceService');

import { getDashboard, getPrediction, getCategories } from '../../services/analyticsService';
import { getAiInsights } from '../../services/aiService';
import { getIntelligenceInsights } from '../../services/intelligenceService';
import { useDashboardStore } from '../../store/dashboardStore';

const mockGetDashboard = getDashboard as jest.Mock;
const mockGetPrediction = getPrediction as jest.Mock;
const mockGetCategories = getCategories as jest.Mock;
const mockGetAiInsights = getAiInsights as jest.Mock;
const mockGetIntelligenceInsights = getIntelligenceInsights as jest.Mock;

const MOCK_DASHBOARD = {
  totalSpent: 15000,
  remainingBudget: 15000,
  recommendedDailySpend: 500,
  todaySpent: 300,
  spendingStatus: 'SAFE' as const,
};

const MOCK_PREDICTION = {
  predictedMonthlySpend: 28000,
  averageDailySpend: 933.33,
  riskLevel: 'MEDIUM' as const,
};

const MOCK_CATEGORIES = {
  totalSpent: 10000,
  categoryBreakdown: [
    { category: 'food', amount: 5000, percentage: 33.33 },
    { category: 'transport', amount: 3000, percentage: 20 },
    { category: 'entertainment', amount: 2000, percentage: 13.33 },
  ],
  topCategories: [
    { category: 'food', amount: 5000 },
  ],
};

const MOCK_INSIGHT = {
  message: 'Your spending is on track this month.',
  type: 'positive' as const,
};

beforeEach(() => {
  useDashboardStore.setState({
    dashboard: null,
    prediction: null,
    categories: null,
    insight: null,
    intelligenceInsights: [],
    loading: false,
    error: null,
    lastFetchedAt: null,
  });
  jest.clearAllMocks();
});

describe('dashboardStore', () => {

  describe('initial state', () => {
    it('starts with null data, not loading, no error', () => {
      const state = useDashboardStore.getState();
      expect(state.dashboard).toBeNull();
      expect(state.prediction).toBeNull();
      expect(state.categories).toBeNull();
      expect(state.insight).toBeNull();
      expect(state.intelligenceInsights).toEqual([]);
      expect(state.loading).toBe(false);
      expect(state.error).toBeNull();
      expect(state.lastFetchedAt).toBeNull();
    });
  });

  describe('fetch', () => {
    it('loads all analytics data and sets loading false on success', async () => {
      mockGetDashboard.mockResolvedValue(MOCK_DASHBOARD);
      mockGetPrediction.mockResolvedValue(MOCK_PREDICTION);
      mockGetCategories.mockResolvedValue(MOCK_CATEGORIES);
      mockGetAiInsights.mockResolvedValue(MOCK_INSIGHT);
      mockGetIntelligenceInsights.mockResolvedValue([]);

      await useDashboardStore.getState().fetch();

      const state = useDashboardStore.getState();
      expect(state.dashboard).toEqual(MOCK_DASHBOARD);
      expect(state.prediction).toEqual(MOCK_PREDICTION);
      expect(state.categories).toEqual(MOCK_CATEGORIES);
      expect(state.insight).toEqual(MOCK_INSIGHT);
      expect(state.loading).toBe(false);
      expect(state.lastFetchedAt).toBeGreaterThan(0);
    });

    it('sets error when fetch fails', async () => {
      mockGetDashboard.mockRejectedValue(new Error('Network error'));

      await useDashboardStore.getState().fetch();

      const state = useDashboardStore.getState();
      expect(state.error).toBe('Something went wrong. Try again.');
      expect(state.loading).toBe(false);
    });

    it('does not refetch if cache is fresh', async () => {
      mockGetDashboard.mockResolvedValue(MOCK_DASHBOARD);
      mockGetPrediction.mockResolvedValue(MOCK_PREDICTION);
      mockGetCategories.mockResolvedValue(MOCK_CATEGORIES);
      mockGetAiInsights.mockResolvedValue(MOCK_INSIGHT);
      mockGetIntelligenceInsights.mockResolvedValue([]);

      await useDashboardStore.getState().fetch();
      jest.clearAllMocks();

      await useDashboardStore.getState().fetch();

      expect(mockGetDashboard).not.toHaveBeenCalled();
    });

    it('refetches when force is true even if cache is fresh', async () => {
      mockGetDashboard.mockResolvedValue(MOCK_DASHBOARD);
      mockGetPrediction.mockResolvedValue(MOCK_PREDICTION);
      mockGetCategories.mockResolvedValue(MOCK_CATEGORIES);
      mockGetAiInsights.mockResolvedValue(MOCK_INSIGHT);
      mockGetIntelligenceInsights.mockResolvedValue([]);

      await useDashboardStore.getState().fetch();
      jest.clearAllMocks();

      await useDashboardStore.getState().fetch(true);

      expect(mockGetDashboard).toHaveBeenCalled();
    });

    it('handles intelligence insights failure gracefully', async () => {
      mockGetDashboard.mockResolvedValue(MOCK_DASHBOARD);
      mockGetPrediction.mockResolvedValue(MOCK_PREDICTION);
      mockGetCategories.mockResolvedValue(MOCK_CATEGORIES);
      mockGetAiInsights.mockResolvedValue(MOCK_INSIGHT);
      mockGetIntelligenceInsights.mockRejectedValue(new Error('Intelligence service down'));

      await useDashboardStore.getState().fetch();

      const state = useDashboardStore.getState();
      expect(state.dashboard).toEqual(MOCK_DASHBOARD);
      expect(state.intelligenceInsights).toEqual([]);
      expect(state.error).toBeNull();
    });
  });
});
