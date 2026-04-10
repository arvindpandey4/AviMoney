/**
 * Phase 10 — intelligenceService
 * Tests intelligence insights API calls.
 */

jest.mock('../../services/api');

import api from '../../services/api';
import { getIntelligenceInsights } from '../../services/intelligenceService';

const mockApi = api as jest.Mocked<typeof api>;

describe('intelligenceService', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getIntelligenceInsights', () => {
    it('fetches intelligence insights from API', async () => {
      const mockInsights = [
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

      mockApi.get.mockResolvedValue({ data: mockInsights });

      const result = await getIntelligenceInsights();

      expect(mockApi.get).toHaveBeenCalledWith('/intelligence');
      expect(result).toEqual(mockInsights);
    });

    it('throws error when API call fails', async () => {
      mockApi.get.mockRejectedValue(new Error('Server error'));

      await expect(getIntelligenceInsights()).rejects.toThrow('Server error');
    });

    it('returns empty array when no insights', async () => {
      mockApi.get.mockResolvedValue({ data: [] });

      const result = await getIntelligenceInsights();

      expect(result).toEqual([]);
    });

    it('handles multiple insight types', async () => {
      const mockInsights = [
        { type: 'TREND', priority: 'HIGH' as const, message: 'Trend message' },
        { type: 'ANOMALY', priority: 'MEDIUM' as const, message: 'Anomaly detected' },
        { type: 'WEEKLY_SUMMARY', priority: 'LOW' as const, message: 'Weekly summary' },
      ];

      mockApi.get.mockResolvedValue({ data: mockInsights });

      const result = await getIntelligenceInsights();

      expect(result).toHaveLength(3);
      expect(result[0].type).toBe('TREND');
      expect(result[1].type).toBe('ANOMALY');
      expect(result[2].type).toBe('WEEKLY_SUMMARY');
    });
  });
});
