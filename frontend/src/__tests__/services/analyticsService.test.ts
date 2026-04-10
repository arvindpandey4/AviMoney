/**
 * Phase 2 — analyticsService
 * Tests API calls for dashboard, prediction, and categories.
 */

jest.mock('../../services/api');

import api from '../../services/api';
import { getDashboard, getPrediction, getCategories } from '../../services/analyticsService';

const mockApi = api as jest.Mocked<typeof api>;

describe('analyticsService', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getDashboard', () => {
    it('fetches dashboard data from API', async () => {
      const mockData = {
        totalSpent: 15000,
        remainingBudget: 15000,
        recommendedDailySpend: 500,
        todaySpent: 300,
        spendingStatus: 'SAFE' as const,
      };

      mockApi.get.mockResolvedValue({ data: mockData });

      const result = await getDashboard();

      expect(mockApi.get).toHaveBeenCalledWith('/analytics/dashboard');
      expect(result).toEqual(mockData);
    });

    it('throws error when API call fails', async () => {
      mockApi.get.mockRejectedValue(new Error('Network error'));

      await expect(getDashboard()).rejects.toThrow('Network error');
    });
  });

  describe('getPrediction', () => {
    it('fetches prediction data from API', async () => {
      const mockData = {
        predictedMonthlySpend: 28000,
        averageDailySpend: 933.33,
        riskLevel: 'MEDIUM' as const,
      };

      mockApi.get.mockResolvedValue({ data: mockData });

      const result = await getPrediction();

      expect(mockApi.get).toHaveBeenCalledWith('/analytics/prediction');
      expect(result).toEqual(mockData);
    });

    it('throws error when API call fails', async () => {
      mockApi.get.mockRejectedValue(new Error('Server error'));

      await expect(getPrediction()).rejects.toThrow('Server error');
    });
  });

  describe('getCategories', () => {
    it('fetches category breakdown from API', async () => {
      const mockData = {
        categoryBreakdown: [
          { category: 'food', amount: 5000, percentage: 33.33 },
          { category: 'transport', amount: 3000, percentage: 20 },
          { category: 'entertainment', amount: 2000, percentage: 13.33 },
        ],
      };

      mockApi.get.mockResolvedValue({ data: mockData });

      const result = await getCategories();

      expect(mockApi.get).toHaveBeenCalledWith('/analytics/categories');
      expect(result).toEqual(mockData);
    });

    it('throws error when API call fails', async () => {
      mockApi.get.mockRejectedValue(new Error('Unauthorized'));

      await expect(getCategories()).rejects.toThrow('Unauthorized');
    });
  });
});
