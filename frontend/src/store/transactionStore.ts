import { create } from 'zustand';
import { Transaction, CreateTransactionPayload } from '../types';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from '../services/transactionService';

interface TransactionState {
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  fetch: () => Promise<void>;
  add: (payload: CreateTransactionPayload) => Promise<void>;
  update: (id: string, payload: { amount?: number; merchant?: string; category?: string }) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  loading: false,
  error: null,

  fetch: async () => {
    set({ loading: true, error: null });
    try {
      const transactions = await getTransactions();
      set({ transactions, loading: false });
    } catch {
      set({ error: 'Failed to load transactions', loading: false });
    }
  },

  add: async (payload) => {
    await createTransaction(payload);
    await get().fetch();
  },

  update: async (id, payload) => {
    await updateTransaction(id, payload);
    // Optimistic update — patch in place, no full refetch needed
    set((state) => ({
      transactions: state.transactions.map((t) =>
        t.id === id ? { ...t, ...payload } : t,
      ),
    }));
  },

  remove: async (id) => {
    await deleteTransaction(id);
    // Optimistic remove
    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    }));
  },
}));
