/**
 * Phase 2 — budgetService
 * Tests budget API operations.
 */

jest.mock('../../services/api');

import api from '../../services/api';
import { getBudget, upsertBudget } from '../../services/budgetService';

const mockApi = api as jest.Mocked<typeof api>;

describe('budgetService', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getBudget', () => {
    it('fetches budget from API', async () => {
      const mockBudget = {
        amount: 30000,
        startDate: '2026-04-01T00:00:00.000Z',
        endDate: '2026-04-30T23:59:59.000Z',
      };

      mockApi.get.mockResolvedValue({ data: mockBudget });

      const result = await getBudget();

      expect(mockApi.get).toHaveBeenCalledWith('/budget');
      expect(result).toEqual(mockBudget);
    });

    it('throws error when budget not found', async () => {
      mockApi.get.mockRejectedValue(new Error('Not found'));

      await expect(getBudget()).rejects.toThrow('Not found');
    });
  });

  describe('upsertBudget', () => {
    it('creates or updates budget via API', async () => {
      mockApi.post.mockResolvedValue({ data: { id: 'b1', amount: 30000 } });

      const result = await upsertBudget(30000);

      expect(mockApi.post).toHaveBeenCalledWith('/budget', { amount: 30000 });
      expect(result).toEqual({ id: 'b1', amount: 30000 });
    });

    it('throws error when upsert fails', async () => {
      mockApi.post.mockRejectedValue(new Error('Validation error'));

      await expect(upsertBudget(-100)).rejects.toThrow('Validation error');
    });

    it('handles large budget amounts', async () => {
      mockApi.post.mockResolvedValue({ data: { id: 'b2', amount: 1000000 } });

      const result = await upsertBudget(1000000);

      expect(result.amount).toBe(1000000);
    });
  });
});
