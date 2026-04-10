/**
 * Phase 10 — InsightsScreen
 * Tests intelligence insights and category breakdown display.
 */

jest.mock('../../store/dashboardStore');

import React from 'react';
import { render } from '@testing-library/react-native';
import InsightsScreen from '../../screens/InsightsScreen';
import { useDashboardStore } from '../../store/dashboardStore';

const mockDashboardStore = useDashboardStore as unknown as jest.Mock;

const MOCK_CATEGORIES = {
  totalSpent: 15000,
  categoryBreakdown: [
    { category: 'food', amount: 5000, percentage: 33.33 },
    { category: 'transport', amount: 3000, percentage: 20 },
    { category: 'entertainment', amount: 2000, percentage: 13.33 },
  ],
  topCategories: [
    { category: 'food', amount: 5000 },
  ],
};

const MOCK_INTELLIGENCE_INSIGHTS = [
  {
    type: 'TREND',
    priority: 'HIGH' as const,
    message: 'Your spending has increased by 25% compared to last week.',
  },
  {
    type: 'CATEGORY_OVERSPEND',
    priority: 'MEDIUM' as const,
    message: 'Food spending is 40% higher than your average.',
  },
  {
    type: 'SAVINGS_SUGGESTION',
    priority: 'LOW' as const,
    message: 'You could save ₹2000 by reducing entertainment expenses.',
  },
];

beforeEach(() => {
  jest.clearAllMocks();
});

describe('InsightsScreen', () => {

  describe('initial load', () => {
    it('calls fetch on mount', () => {
      const mockFetch = jest.fn();

      mockDashboardStore.mockReturnValue({
        categories: null,
        intelligenceInsights: [],
        loading: true,
        error: null,
        fetch: mockFetch,
      });

      render(<InsightsScreen />);

      expect(mockFetch).toHaveBeenCalled();
    });

    it('displays heading', () => {
      mockDashboardStore.mockReturnValue({
        categories: null,
        intelligenceInsights: [],
        loading: false,
        error: null,
        fetch: jest.fn(),
      });

      const { getByText } = render(<InsightsScreen />);
      expect(getByText('Insights')).toBeTruthy();
    });
  });

  describe('error state', () => {
    it('displays error message when fetch fails', () => {
      mockDashboardStore.mockReturnValue({
        categories: null,
        intelligenceInsights: [],
        loading: false,
        error: 'Something went wrong. Try again.',
        fetch: jest.fn(),
      });

      const { getByText } = render(<InsightsScreen />);
      expect(getByText('Something went wrong. Try again.')).toBeTruthy();
    });
  });

  describe('total spent display', () => {
    it('displays total spent for the month', () => {
      mockDashboardStore.mockReturnValue({
        categories: MOCK_CATEGORIES,
        intelligenceInsights: [],
        loading: false,
        error: null,
        fetch: jest.fn(),
      });

      const { getByText } = render(<InsightsScreen />);
      expect(getByText('Total Spent This Month')).toBeTruthy();
      expect(getByText(/₹15,000\.00/)).toBeTruthy();
    });
  });

  describe('category breakdown', () => {
    it('displays category breakdown section', () => {
      mockDashboardStore.mockReturnValue({
        categories: MOCK_CATEGORIES,
        intelligenceInsights: [],
        loading: false,
        error: null,
        fetch: jest.fn(),
      });

      const { getByText } = render(<InsightsScreen />);
      expect(getByText('Category Breakdown')).toBeTruthy();
    });

    it('displays all categories', () => {
      mockDashboardStore.mockReturnValue({
        categories: MOCK_CATEGORIES,
        intelligenceInsights: [],
        loading: false,
        error: null,
        fetch: jest.fn(),
      });

      const { getByText } = render(<InsightsScreen />);
      expect(getByText('food')).toBeTruthy();
      expect(getByText('transport')).toBeTruthy();
      expect(getByText('entertainment')).toBeTruthy();
    });

    it('displays empty state when no categories', () => {
      mockDashboardStore.mockReturnValue({
        categories: { totalSpent: 0, categoryBreakdown: [], topCategories: [] },
        intelligenceInsights: [],
        loading: false,
        error: null,
        fetch: jest.fn(),
      });

      const { getByText } = render(<InsightsScreen />);
      expect(getByText('No spending data yet')).toBeTruthy();
      expect(getByText('Add transactions to see your category breakdown.')).toBeTruthy();
    });
  });

  describe('intelligence insights', () => {
    it('displays behavioural insights section when insights exist', () => {
      mockDashboardStore.mockReturnValue({
        categories: MOCK_CATEGORIES,
        intelligenceInsights: MOCK_INTELLIGENCE_INSIGHTS,
        loading: false,
        error: null,
        fetch: jest.fn(),
      });

      const { getByText } = render(<InsightsScreen />);
      expect(getByText('Behavioural Insights')).toBeTruthy();
    });

    it('displays all intelligence insights', () => {
      mockDashboardStore.mockReturnValue({
        categories: MOCK_CATEGORIES,
        intelligenceInsights: MOCK_INTELLIGENCE_INSIGHTS,
        loading: false,
        error: null,
        fetch: jest.fn(),
      });

      const { getByText } = render(<InsightsScreen />);
      expect(getByText('Your spending has increased by 25% compared to last week.')).toBeTruthy();
      expect(getByText('Food spending is 40% higher than your average.')).toBeTruthy();
      expect(getByText('You could save ₹2000 by reducing entertainment expenses.')).toBeTruthy();
    });

    it('displays insight type labels', () => {
      mockDashboardStore.mockReturnValue({
        categories: MOCK_CATEGORIES,
        intelligenceInsights: MOCK_INTELLIGENCE_INSIGHTS,
        loading: false,
        error: null,
        fetch: jest.fn(),
      });

      const { getByText } = render(<InsightsScreen />);
      expect(getByText('Spending Trend')).toBeTruthy();
      expect(getByText('Category Overspend')).toBeTruthy();
      expect(getByText('Savings Tip')).toBeTruthy();
    });

    it('does not display insights section when no insights', () => {
      mockDashboardStore.mockReturnValue({
        categories: MOCK_CATEGORIES,
        intelligenceInsights: [],
        loading: false,
        error: null,
        fetch: jest.fn(),
      });

      const { queryByText } = render(<InsightsScreen />);
      expect(queryByText('Behavioural Insights')).toBeNull();
    });
  });
});
