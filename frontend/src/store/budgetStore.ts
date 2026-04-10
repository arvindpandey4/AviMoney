import { create } from 'zustand';
import { BudgetData } from '../types';
import { getBudget, upsertBudget } from '../services/budgetService';

interface BudgetState {
  budget: BudgetData | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  fetch: () => Promise<void>;
  save: (amount: number) => Promise<void>;
}

export const useBudgetStore = create<BudgetState>((set) => ({
  budget: null,
  loading: false,
  saving: false,
  error: null,

  fetch: async () => {
    set({ loading: true, error: null });
    try {
      const budget = await getBudget();
      set({ budget, loading: false });
    } catch {
      set({ error: 'No budget set', loading: false });
    }
  },

  save: async (amount) => {
    set({ saving: true, error: null });
    try {
      await upsertBudget(amount);
      const budget = await getBudget();
      set({ budget, saving: false });
    } catch {
      set({ error: 'Failed to save budget', saving: false });
    }
  },
}));
