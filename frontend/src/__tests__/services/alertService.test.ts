/**
 * Phase 9 — alertService
 * Tests alert fetching and mark as read operations.
 */

jest.mock('../../services/api');

import api from '../../services/api';
import { getAlerts, markAlertAsRead } from '../../services/alertService';

const mockApi = api as jest.Mocked<typeof api>;

describe('alertService', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAlerts', () => {
    it('fetches all alerts from API', async () => {
      const mockAlerts = [
        {
          _id: 'a1',
          type: 'OVERSPENDING' as const,
          severity: 'HIGH' as const,
          message: 'You have exceeded your daily spending limit.',
          isRead: false,
          createdAt: '2026-04-02T10:00:00.000Z',
        },
        {
          _id: 'a2',
          type: 'BUDGET_THRESHOLD' as const,
          severity: 'MEDIUM' as const,
          message: 'You have used 80% of your monthly budget.',
          isRead: true,
          createdAt: '2026-04-01T15:30:00.000Z',
        },
      ];

      mockApi.get.mockResolvedValue({ data: mockAlerts });

      const result = await getAlerts();

      expect(mockApi.get).toHaveBeenCalledWith('/alerts');
      expect(result).toEqual(mockAlerts);
    });

    it('throws error when API call fails', async () => {
      mockApi.get.mockRejectedValue(new Error('Unauthorized'));

      await expect(getAlerts()).rejects.toThrow('Unauthorized');
    });

    it('returns empty array when no alerts', async () => {
      mockApi.get.mockResolvedValue({ data: [] });

      const result = await getAlerts();

      expect(result).toEqual([]);
    });
  });

  describe('markAlertAsRead', () => {
    it('marks alert as read via API', async () => {
      mockApi.patch.mockResolvedValue({ data: { success: true } });

      const result = await markAlertAsRead('a1');

      expect(mockApi.patch).toHaveBeenCalledWith('/alerts/a1/read');
      expect(result).toEqual({ success: true });
    });

    it('throws error when marking fails', async () => {
      mockApi.patch.mockRejectedValue(new Error('Not found'));

      await expect(markAlertAsRead('invalid-id')).rejects.toThrow('Not found');
    });
  });
});
