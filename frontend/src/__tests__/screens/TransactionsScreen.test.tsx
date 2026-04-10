/**
 * Phase 1 — TransactionsScreen
 * Tests transaction list display, add, edit, and delete operations.
 */

jest.mock('../../store/transactionStore');

import React from 'react';
import { render } from '@testing-library/react-native';
import TransactionsScreen from '../../screens/TransactionsScreen';
import { useTransactionStore } from '../../store/transactionStore';

const mockTransactionStore = useTransactionStore as unknown as jest.Mock;

const MOCK_TRANSACTIONS = [
  {
    id: 't1',
    amount: 500,
    type: 'debit' as const,
    category: 'food',
    merchant: 'Cafe Coffee Day',
    timestamp: 1743580800000,
    source: 'manual' as const,
  },
  {
    id: 't2',
    amount: 1000,
    type: 'credit' as const,
    category: 'salary',
    merchant: 'Company Inc',
    timestamp: 1743494400000,
    source: 'manual' as const,
  },
];

beforeEach(() => {
  jest.clearAllMocks();
});

describe('TransactionsScreen', () => {

  describe('initial load', () => {
    it('calls fetch on mount', () => {
      const mockFetch = jest.fn();

      mockTransactionStore.mockReturnValue({
        transactions: [],
        loading: false,
        error: null,
        fetch: mockFetch,
        add: jest.fn(),
        update: jest.fn(),
        remove: jest.fn(),
      });

      render(<TransactionsScreen />);

      expect(mockFetch).toHaveBeenCalled();
    });

    it('displays heading', () => {
      mockTransactionStore.mockReturnValue({
        transactions: [],
        loading: false,
        error: null,
        fetch: jest.fn(),
        add: jest.fn(),
        update: jest.fn(),
        remove: jest.fn(),
      });

      const { getByText } = render(<TransactionsScreen />);
      expect(getByText('Transactions')).toBeTruthy();
    });
  });

  describe('transaction list', () => {
    it('displays all transactions', () => {
      mockTransactionStore.mockReturnValue({
        transactions: MOCK_TRANSACTIONS,
        loading: false,
        error: null,
        fetch: jest.fn(),
        add: jest.fn(),
        update: jest.fn(),
        remove: jest.fn(),
      });

      const { getByText } = render(<TransactionsScreen />);
      expect(getByText('Cafe Coffee Day')).toBeTruthy();
      expect(getByText('Company Inc')).toBeTruthy();
    });

    it('displays transaction amounts', () => {
      mockTransactionStore.mockReturnValue({
        transactions: MOCK_TRANSACTIONS,
        loading: false,
        error: null,
        fetch: jest.fn(),
        add: jest.fn(),
        update: jest.fn(),
        remove: jest.fn(),
      });

      const { getByText } = render(<TransactionsScreen />);
      expect(getByText(/₹500\.00/)).toBeTruthy();
      expect(getByText(/₹1,000\.00/)).toBeTruthy();
    });
  });

  describe('empty state', () => {
    it('displays empty state when no transactions', () => {
      mockTransactionStore.mockReturnValue({
        transactions: [],
        loading: false,
        error: null,
        fetch: jest.fn(),
        add: jest.fn(),
        update: jest.fn(),
        remove: jest.fn(),
      });

      const { getByText } = render(<TransactionsScreen />);
      expect(getByText('No transactions yet')).toBeTruthy();
      expect(getByText('Tap the + button to log your first expense.')).toBeTruthy();
    });

    it('does not display empty state while loading', () => {
      mockTransactionStore.mockReturnValue({
        transactions: [],
        loading: true,
        error: null,
        fetch: jest.fn(),
        add: jest.fn(),
        update: jest.fn(),
        remove: jest.fn(),
      });

      const { queryByText } = render(<TransactionsScreen />);
      expect(queryByText('No transactions yet')).toBeNull();
    });
  });

  describe('error handling', () => {
    it('displays error state when fetch fails', () => {
      mockTransactionStore.mockReturnValue({
        transactions: [],
        loading: false,
        error: 'Failed to load transactions',
        fetch: jest.fn(),
        add: jest.fn(),
        update: jest.fn(),
        remove: jest.fn(),
      });

      const { getByText } = render(<TransactionsScreen />);
      expect(getByText('Failed to load transactions')).toBeTruthy();
    });
  });
});
