/**
 * Phase 2 — HomeScreen Integration
 * Tests dashboard display with budget summary, predictions, and categories.
 */

jest.mock('../../store/dashboardStore');
jest.mock('../../store/budgetStore');

import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import HomeScreen from '../../screens/HomeScreen';
import { useDashboardStore } from '../../store/dashboardStore';
import { useBudgetStore } from '../../store/budgetStore';

const mockDashboardStore = useDashboardStore as unknown as jest.Mock;
const mockBudgetStore = useBudgetStore as unknown as jest.Mock;

const MOCK_DASHBOARD_DATA = {
  totalSpent: 15000,
  remainingBudget: 15000,
  recommendedDailySpend: 500,
  todaySpent: 300,
  spendingStatus: 'SAFE' as const,
};

const MOCK_PREDICTION_DATA = {
  predictedMonthlySpend: 28000,
  averageDailySpend: 933.33,
  riskScore: 0.93,
  riskLevel: 'MEDIUM' as const,
};

const MOCK_CATEGORIES_DATA = {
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

const MOCK_BUDGET = {
  amount: 30000,
  startDate: '2026-04-01T00:00:00.000Z',
  endDate: '2026-04-30T23:59:59.000Z',
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('HomeScreen', () => {

  describe('initial load', () => {
    it('calls fetch on mount', () => {
      const mockFetch = jest.fn();
      const mockFetchBudget = jest.fn();

      mockDashboardStore.mockReturnValue({
        dashboard: null,
        prediction: null,
        categories: null,
        insight: null,
        loading: true,
        error: null,
        fetch: mockFetch,
      });

      mockBudgetStore.mockReturnValue({
        budget: null,
        loading: false,
        saving: false,
        error: null,
        fetch: mockFetchBudget,
      });

      render(<HomeScreen />);

      expect(mockFetch).toHaveBeenCalled();
      expect(mockFetchBudget).toHaveBeenCalled();
    });

    it('displays skeleton while loading', () => {
      mockDashboardStore.mockReturnValue({
        dashboard: null,
        prediction: null,
        categories: null,
        insight: null,
        loading: true,
        error: null,
        fetch: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: null,
        loading: false,
        saving: false,
        error: null,
        fetch: jest.fn(),
      });

      const { getByText } = render(<HomeScreen />);
      expect(getByText('Overview')).toBeTruthy();
    });
  });

  describe('error state', () => {
    it('displays error message when fetch fails', () => {
      mockDashboardStore.mockReturnValue({
        dashboard: null,
        prediction: null,
        categories: null,
        insight: null,
        loading: false,
        error: 'Something went wrong. Try again.',
        fetch: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: null,
        loading: false,
        saving: false,
        error: null,
        fetch: jest.fn(),
      });

      const { getByText } = render(<HomeScreen />);
      expect(getByText('Something went wrong. Try again.')).toBeTruthy();
    });
  });

  describe('no budget banner', () => {
    it('displays banner when no budget is set', () => {
      mockDashboardStore.mockReturnValue({
        dashboard: MOCK_DASHBOARD_DATA,
        prediction: MOCK_PREDICTION_DATA,
        categories: MOCK_CATEGORIES_DATA,
        insight: null,
        loading: false,
        error: null,
        fetch: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: null,
        loading: false,
        saving: false,
        error: null,
        fetch: jest.fn(),
      });

      const { getByText } = render(<HomeScreen />);
      expect(getByText('Set your budget in Settings to get full insights.')).toBeTruthy();
    });

    it('does not display banner when budget exists', () => {
      mockDashboardStore.mockReturnValue({
        dashboard: MOCK_DASHBOARD_DATA,
        prediction: MOCK_PREDICTION_DATA,
        categories: MOCK_CATEGORIES_DATA,
        insight: null,
        loading: false,
        error: null,
        fetch: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: MOCK_BUDGET,
        loading: false,
        saving: false,
        error: null,
        fetch: jest.fn(),
      });

      const { queryByText } = render(<HomeScreen />);
      expect(queryByText('Set your budget in Settings to get full insights.')).toBeNull();
    });
  });

  describe('dashboard data display', () => {
    it('displays summary card with dashboard data', () => {
      mockDashboardStore.mockReturnValue({
        dashboard: MOCK_DASHBOARD_DATA,
        prediction: null,
        categories: null,
        insight: null,
        loading: false,
        error: null,
        fetch: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: MOCK_BUDGET,
        loading: false,
        saving: false,
        error: null,
        fetch: jest.fn(),
      });

      const { getByText } = render(<HomeScreen />);
      expect(getByText('Remaining Budget')).toBeTruthy();
      expect(getByText('SAFE')).toBeTruthy();
    });

    it('displays prediction card when prediction data exists', () => {
      mockDashboardStore.mockReturnValue({
        dashboard: MOCK_DASHBOARD_DATA,
        prediction: MOCK_PREDICTION_DATA,
        categories: null,
        insight: null,
        loading: false,
        error: null,
        fetch: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: MOCK_BUDGET,
        loading: false,
        saving: false,
        error: null,
        fetch: jest.fn(),
      });

      const { getByText } = render(<HomeScreen />);
      expect(getByText('Spending Prediction')).toBeTruthy();
      expect(getByText('MEDIUM RISK')).toBeTruthy();
    });

    it('displays top 3 categories', () => {
      mockDashboardStore.mockReturnValue({
        dashboard: MOCK_DASHBOARD_DATA,
        prediction: MOCK_PREDICTION_DATA,
        categories: MOCK_CATEGORIES_DATA,
        insight: null,
        loading: false,
        error: null,
        fetch: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: MOCK_BUDGET,
        loading: false,
        saving: false,
        error: null,
        fetch: jest.fn(),
      });

      const { getByText } = render(<HomeScreen />);
      expect(getByText('Top Categories')).toBeTruthy();
      expect(getByText('food')).toBeTruthy();
      expect(getByText('transport')).toBeTruthy();
      expect(getByText('entertainment')).toBeTruthy();
    });
  });
});
