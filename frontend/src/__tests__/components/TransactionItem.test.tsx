/**
 * Phase 1 — TransactionItem Component
 * Tests transaction display with type, amount, and merchant.
 */

import React from 'react';
import { render } from '@testing-library/react-native';
import TransactionItem from '../../components/TransactionItem';
import { Transaction } from '../../types';

// 2026-04-02T10:00:00.000Z as epoch ms
const APR_02 = 1743588000000;
// 2026-04-01T09:00:00.000Z as epoch ms
const APR_01 = 1743498000000;
// 2026-03-15T14:30:00.000Z as epoch ms
const MAR_15 = 1742046600000;

describe('TransactionItem', () => {

  describe('debit transaction', () => {
    it('displays merchant name', () => {
      const transaction: Transaction = {
        id: 't1', amount: 500, type: 'debit', category: 'food',
        merchant: 'Cafe Coffee Day', timestamp: APR_02, source: 'manual',
      };
      const { getByText } = render(<TransactionItem item={transaction} />);
      expect(getByText('Cafe Coffee Day')).toBeTruthy();
    });

    it('displays amount with minus prefix', () => {
      const transaction: Transaction = {
        id: 't1', amount: 500, type: 'debit', category: 'food',
        merchant: 'Swiggy', timestamp: APR_02, source: 'manual',
      };
      const { getByText } = render(<TransactionItem item={transaction} />);
      expect(getByText(/-₹500\.00/)).toBeTruthy();
    });

    it('displays category and date', () => {
      const transaction: Transaction = {
        id: 't1', amount: 500, type: 'debit', category: 'food',
        merchant: 'Zomato', timestamp: APR_02, source: 'manual',
      };
      const { getByText } = render(<TransactionItem item={transaction} />);
      expect(getByText(/food/)).toBeTruthy();
    });

    it('displays up arrow icon for debit', () => {
      const transaction: Transaction = {
        id: 't1', amount: 500, type: 'debit', category: 'food',
        merchant: 'Store', timestamp: APR_02, source: 'manual',
      };
      const { getByText } = render(<TransactionItem item={transaction} />);
      expect(getByText('↑')).toBeTruthy();
    });
  });

  describe('credit transaction', () => {
    it('displays amount with plus prefix', () => {
      const transaction: Transaction = {
        id: 't2', amount: 5000, type: 'credit', category: 'salary',
        merchant: 'Company Inc', timestamp: APR_01, source: 'manual',
      };
      const { getByText } = render(<TransactionItem item={transaction} />);
      expect(getByText(/\+₹5,000\.00/)).toBeTruthy();
    });

    it('displays down arrow icon for credit', () => {
      const transaction: Transaction = {
        id: 't2', amount: 5000, type: 'credit', category: 'salary',
        merchant: 'Company Inc', timestamp: APR_01, source: 'manual',
      };
      const { getByText } = render(<TransactionItem item={transaction} />);
      expect(getByText('↓')).toBeTruthy();
    });
  });

  describe('number formatting', () => {
    it('formats large amounts with Indian locale', () => {
      const transaction: Transaction = {
        id: 't3', amount: 123456.78, type: 'debit', category: 'shopping',
        merchant: 'Amazon', timestamp: APR_02, source: 'manual',
      };
      const { getByText } = render(<TransactionItem item={transaction} />);
      expect(getByText(/-₹1,23,456\.78/)).toBeTruthy();
    });
  });

  describe('date formatting', () => {
    it('formats date in Indian locale', () => {
      const transaction: Transaction = {
        id: 't4', amount: 1000, type: 'debit', category: 'transport',
        merchant: 'Uber', timestamp: MAR_15, source: 'manual',
      };
      const { getByText } = render(<TransactionItem item={transaction} />);
      expect(getByText(/15 Mar/)).toBeTruthy();
    });
  });
});
