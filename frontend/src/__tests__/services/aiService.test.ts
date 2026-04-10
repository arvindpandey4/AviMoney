/**
 * Phase 4 — aiService
 * Tests AI insights API calls.
 */

jest.mock('../../services/api');

import api from '../../services/api';
import { getAiInsights } from '../../services/aiService';

const mockApi = api as jest.Mocked<typeof api>;

describe('aiService', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAiInsights', () => {
    it('fetches AI insights from API', async () => {
      const mockInsight = {
        insight: 'Your spending is on track this month.',
        recommendation: 'Keep up the good work!',
      };

      mockApi.get.mockResolvedValue({ data: mockInsight });

      const result = await getAiInsights();

      expect(mockApi.get).toHaveBeenCalledWith('/ai/insights');
      expect(result).toEqual(mockInsight);
    });

    it('throws error when API call fails', async () => {
      mockApi.get.mockRejectedValue(new Error('Service unavailable'));

      await expect(getAiInsights()).rejects.toThrow('Service unavailable');
    });

    it('handles insight without recommendation', async () => {
      const mockInsight = {
        insight: 'Everything looks good.',
      };

      mockApi.get.mockResolvedValue({ data: mockInsight });

      const result = await getAiInsights();

      expect(result).toEqual(mockInsight);
      expect(result.recommendation).toBeUndefined();
    });
  });
});
