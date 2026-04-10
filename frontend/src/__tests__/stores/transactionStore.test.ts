/**
 * Phase 1 — transactionStore
 * Tests fetch, add, update (optimistic), remove (optimistic).
 */

jest.mock('../../services/transactionService');

import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from '../../services/transactionService';
import { useTransactionStore } from '../../store/transactionStore';

const mockGetTransactions = getTransactions as jest.Mock;
const mockCreateTransaction = createTransaction as jest.Mock;
const mockUpdateTransaction = updateTransaction as jest.Mock;
const mockDeleteTransaction = deleteTransaction as jest.Mock;

const TX1 = { id: 'tx-1', amount: 500, merchant: 'Swiggy', category: 'Food', type: 'debit' as const, source: 'manual' as const, timestamp: 1000 };
const TX2 = { id: 'tx-2', amount: 200, merchant: 'Uber', category: 'Transport', type: 'debit' as const, source: 'sms' as const, timestamp: 2000 };

beforeEach(() => {
  useTransactionStore.setState({ transactions: [], loading: false, error: null });
  jest.clearAllMocks();
});

describe('transactionStore', () => {

  describe('initial state', () => {
    it('starts with empty transactions, not loading, no error', () => {
      const state = useTransactionStore.getState();
      expect(state.transactions).toEqual([]);
      expect(state.loading).toBe(false);
      expect(state.error).toBeNull();
    });
  });

  describe('fetch', () => {
    it('loads transactions and sets loading false on success', async () => {
      mockGetTransactions.mockResolvedValue([TX1, TX2]);
      await useTransactionStore.getState().fetch();
      const state = useTransactionStore.getState();
      expect(state.transactions).toHaveLength(2);
      expect(state.loading).toBe(false);
      expect(state.error).toBeNull();
    });

    it('sets error and loading false on failure', async () => {
      mockGetTransactions.mockRejectedValue(new Error('Network error'));
      await useTransactionStore.getState().fetch();
      const state = useTransactionStore.getState();
      expect(state.error).toBe('Failed to load transactions');
      expect(state.loading).toBe(false);
    });

    it('sets loading true during fetch', async () => {
      let resolvePromise: (v: any) => void;
      mockGetTransactions.mockReturnValue(new Promise((r) => { resolvePromise = r; }));
      const fetchPromise = useTransactionStore.getState().fetch();
      expect(useTransactionStore.getState().loading).toBe(true);
      resolvePromise!([]);
      await fetchPromise;
      expect(useTransactionStore.getState().loading).toBe(false);
    });
  });

  describe('add', () => {
    it('calls createTransaction and then refetches', async () => {
      mockCreateTransaction.mockResolvedValue({ id: 'tx-3' });
      mockGetTransactions.mockResolvedValue([TX1]);
      await useTransactionStore.getState().add({
        amount: 100, merchant: 'Test', category: 'Food',
        type: 'debit', source: 'manual', timestamp: Date.now(),
      });
      expect(mockCreateTransaction).toHaveBeenCalledTimes(1);
      expect(mockGetTransactions).toHaveBeenCalledTimes(1);
    });
  });

  describe('update (optimistic)', () => {
    it('patches the transaction in state without refetching', async () => {
      useTransactionStore.setState({ transactions: [TX1, TX2] });
      mockUpdateTransaction.mockResolvedValue({ success: true });
      await useTransactionStore.getState().update('tx-1', { amount: 999 });
      const updated = useTransactionStore.getState().transactions.find((t) => t.id === 'tx-1');
      expect(updated?.amount).toBe(999);
      expect(mockGetTransactions).not.toHaveBeenCalled();
    });

    it('does not affect other transactions', async () => {
      useTransactionStore.setState({ transactions: [TX1, TX2] });
      mockUpdateTransaction.mockResolvedValue({ success: true });
      await useTransactionStore.getState().update('tx-1', { merchant: 'Zomato' });
      const tx2 = useTransactionStore.getState().transactions.find((t) => t.id === 'tx-2');
      expect(tx2?.merchant).toBe('Uber');
    });
  });

  describe('remove (optimistic)', () => {
    it('removes the transaction from state without refetching', async () => {
      useTransactionStore.setState({ transactions: [TX1, TX2] });
      mockDeleteTransaction.mockResolvedValue({ success: true });
      await useTransactionStore.getState().remove('tx-1');
      const state = useTransactionStore.getState();
      expect(state.transactions).toHaveLength(1);
      expect(state.transactions[0].id).toBe('tx-2');
      expect(mockGetTransactions).not.toHaveBeenCalled();
    });

    it('leaves other transactions intact', async () => {
      useTransactionStore.setState({ transactions: [TX1, TX2] });
      mockDeleteTransaction.mockResolvedValue({ success: true });
      await useTransactionStore.getState().remove('tx-2');
      expect(useTransactionStore.getState().transactions[0].id).toBe('tx-1');
    });
  });
});
