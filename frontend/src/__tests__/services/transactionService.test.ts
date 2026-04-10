/**
 * Phase 1 — transactionService
 * Tests transaction CRUD operations.
 */

jest.mock('../../services/api');

import api from '../../services/api';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from '../../services/transactionService';

const mockApi = api as jest.Mocked<typeof api>;

describe('transactionService', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getTransactions', () => {
    it('fetches all transactions from API', async () => {
      const mockTransactions = [
        {
          id: 't1',
          amount: 500,
          type: 'debit' as const,
          category: 'food',
          merchant: 'Cafe',
          timestamp: '2026-04-02T10:00:00.000Z',
          source: 'manual' as const,
        },
      ];

      mockApi.get.mockResolvedValue({ data: mockTransactions });

      const result = await getTransactions();

      expect(mockApi.get).toHaveBeenCalledWith('/transactions');
      expect(result).toEqual(mockTransactions);
    });

    it('throws error when API call fails', async () => {
      mockApi.get.mockRejectedValue(new Error('Network error'));

      await expect(getTransactions()).rejects.toThrow('Network error');
    });
  });

  describe('createTransaction', () => {
    it('creates new transaction via API', async () => {
      const payload = {
        amount: 500,
        type: 'debit' as const,
        category: 'food',
        merchant: 'Swiggy',
        source: 'manual' as const,
        timestamp: Date.now(),
      };

      mockApi.post.mockResolvedValue({ data: { id: 't-new' } });

      const result = await createTransaction(payload);

      expect(mockApi.post).toHaveBeenCalledWith('/transactions', payload);
      expect(result).toEqual({ id: 't-new' });
    });

    it('throws error when creation fails', async () => {
      const payload = {
        amount: 500,
        type: 'debit' as const,
        category: 'food',
        merchant: 'Store',
        source: 'manual' as const,
        timestamp: Date.now(),
      };

      mockApi.post.mockRejectedValue(new Error('Validation error'));

      await expect(createTransaction(payload)).rejects.toThrow('Validation error');
    });
  });

  describe('updateTransaction', () => {
    it('updates transaction via API', async () => {
      const payload = {
        amount: 600,
        merchant: 'Updated Merchant',
        category: 'transport',
      };

      mockApi.put.mockResolvedValue({ data: { success: true } });

      const result = await updateTransaction('t1', payload);

      expect(mockApi.put).toHaveBeenCalledWith('/transactions/t1', payload);
      expect(result).toEqual({ success: true });
    });

    it('throws error when update fails', async () => {
      mockApi.put.mockRejectedValue(new Error('Not found'));

      await expect(updateTransaction('t-invalid', { amount: 100 })).rejects.toThrow('Not found');
    });
  });

  describe('deleteTransaction', () => {
    it('deletes transaction via API', async () => {
      mockApi.delete.mockResolvedValue({ data: { success: true } });

      const result = await deleteTransaction('t1');

      expect(mockApi.delete).toHaveBeenCalledWith('/transactions/t1');
      expect(result).toEqual({ success: true });
    });

    it('throws error when deletion fails', async () => {
      mockApi.delete.mockRejectedValue(new Error('Forbidden'));

      await expect(deleteTransaction('t1')).rejects.toThrow('Forbidden');
    });
  });
});
