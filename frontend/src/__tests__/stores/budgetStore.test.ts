/**
 * Phase 1 — budgetStore
 * Tests fetch and save operations.
 */

jest.mock('../../services/budgetService');

import { getBudget, upsertBudget } from '../../services/budgetService';
import { useBudgetStore } from '../../store/budgetStore';

const mockGetBudget = getBudget as jest.Mock;
const mockUpsertBudget = upsertBudget as jest.Mock;

const MOCK_BUDGET = {
  amount: 30000,
  startDate: '2026-04-01T00:00:00.000Z',
  endDate: '2026-04-30T23:59:59.000Z',
};

beforeEach(() => {
  useBudgetStore.setState({ budget: null, loading: false, saving: false, error: null });
  jest.clearAllMocks();
});

describe('budgetStore', () => {

  describe('initial state', () => {
    it('starts with null budget, not loading, not saving, no error', () => {
      const state = useBudgetStore.getState();
      expect(state.budget).toBeNull();
      expect(state.loading).toBe(false);
      expect(state.saving).toBe(false);
      expect(state.error).toBeNull();
    });
  });

  describe('fetch', () => {
    it('loads budget and sets loading false on success', async () => {
      mockGetBudget.mockResolvedValue(MOCK_BUDGET);
      await useBudgetStore.getState().fetch();
      const state = useBudgetStore.getState();
      expect(state.budget).toEqual(MOCK_BUDGET);
      expect(state.loading).toBe(false);
    });

    it('sets error when fetch fails', async () => {
      mockGetBudget.mockRejectedValue(new Error('Not found'));
      await useBudgetStore.getState().fetch();
      const state = useBudgetStore.getState();
      expect(state.error).toBe('No budget set');
      expect(state.loading).toBe(false);
      expect(state.budget).toBeNull();
    });
  });

  describe('save', () => {
    it('calls upsertBudget then refetches and updates budget', async () => {
      mockUpsertBudget.mockResolvedValue({ id: 'b-1', amount: 50000 });
      mockGetBudget.mockResolvedValue({ ...MOCK_BUDGET, amount: 50000 });
      await useBudgetStore.getState().save(50000);
      expect(mockUpsertBudget).toHaveBeenCalledWith(50000);
      expect(useBudgetStore.getState().budget?.amount).toBe(50000);
      expect(useBudgetStore.getState().saving).toBe(false);
    });

    it('sets error when save fails', async () => {
      mockUpsertBudget.mockRejectedValue(new Error('Server error'));
      await useBudgetStore.getState().save(30000);
      const state = useBudgetStore.getState();
      expect(state.error).toBe('Failed to save budget');
      expect(state.saving).toBe(false);
    });

    it('sets saving true during operation', async () => {
      let resolve: (v: any) => void;
      mockUpsertBudget.mockReturnValue(new Promise((r) => { resolve = r; }));
      const savePromise = useBudgetStore.getState().save(30000);
      expect(useBudgetStore.getState().saving).toBe(true);
      resolve!({ id: 'b-1', amount: 30000 });
      mockGetBudget.mockResolvedValue(MOCK_BUDGET);
      await savePromise;
      expect(useBudgetStore.getState().saving).toBe(false);
    });
  });
});
