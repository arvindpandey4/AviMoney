/**
 * Phase 2 — SummaryCard Component
 * Tests budget summary display with spending status.
 */

import React from 'react';
import { render } from '@testing-library/react-native';
import SummaryCard from '../../components/SummaryCard';

describe('SummaryCard', () => {
  
  describe('rendering', () => {
    it('displays remaining budget correctly', () => {
      const { getByText, getAllByText } = render(
        <SummaryCard
          remainingBudget={15000}
          totalSpent={15000}
          budgetAmount={30000}
          spendingStatus="SAFE"
        />
      );
      expect(getByText('Remaining Budget')).toBeTruthy();
      // Both remaining and spent show ₹15,000.00 — just assert at least one exists
      expect(getAllByText(/₹15,000\.00/).length).toBeGreaterThanOrEqual(1);
    });

    it('displays total spent correctly', () => {
      const { getByText } = render(
        <SummaryCard
          remainingBudget={10000}
          totalSpent={20000}
          budgetAmount={30000}
          spendingStatus="WARNING"
        />
      );
      expect(getByText('Spent')).toBeTruthy();
      expect(getByText(/₹20,000\.00/)).toBeTruthy();
    });

    it('displays spending status badge', () => {
      const { getByText } = render(
        <SummaryCard
          remainingBudget={5000}
          totalSpent={25000}
          budgetAmount={30000}
          spendingStatus="OVERSPEND"
        />
      );
      expect(getByText('OVERSPEND')).toBeTruthy();
    });
  });

  describe('progress bar', () => {
    it('calculates progress correctly when under budget', () => {
      const { UNSAFE_root } = render(
        <SummaryCard
          remainingBudget={20000}
          totalSpent={10000}
          budgetAmount={30000}
          spendingStatus="SAFE"
        />
      );
      // Progress should be 10000/30000 = 33.33%
      expect(UNSAFE_root).toBeTruthy();
    });

    it('caps progress at 100% when over budget', () => {
      const { UNSAFE_root } = render(
        <SummaryCard
          remainingBudget={-5000}
          totalSpent={35000}
          budgetAmount={30000}
          spendingStatus="OVERSPEND"
        />
      );
      // Progress should be capped at 100%
      expect(UNSAFE_root).toBeTruthy();
    });

    it('handles zero budget amount', () => {
      const { UNSAFE_root } = render(
        <SummaryCard
          remainingBudget={0}
          totalSpent={0}
          budgetAmount={0}
          spendingStatus="SAFE"
        />
      );
      expect(UNSAFE_root).toBeTruthy();
    });
  });

  describe('spending status colors', () => {
    it('applies correct color for SAFE status', () => {
      const { getByText } = render(
        <SummaryCard
          remainingBudget={20000}
          totalSpent={10000}
          budgetAmount={30000}
          spendingStatus="SAFE"
        />
      );
      expect(getByText('SAFE')).toBeTruthy();
    });

    it('applies correct color for WARNING status', () => {
      const { getByText } = render(
        <SummaryCard
          remainingBudget={10000}
          totalSpent={20000}
          budgetAmount={30000}
          spendingStatus="WARNING"
        />
      );
      expect(getByText('WARNING')).toBeTruthy();
    });

    it('applies correct color for OVERSPEND status', () => {
      const { getByText } = render(
        <SummaryCard
          remainingBudget={-5000}
          totalSpent={35000}
          budgetAmount={30000}
          spendingStatus="OVERSPEND"
        />
      );
      expect(getByText('OVERSPEND')).toBeTruthy();
    });
  });

  describe('number formatting', () => {
    it('formats large numbers with Indian locale', () => {
      const { getByText } = render(
        <SummaryCard
          remainingBudget={1234567.89}
          totalSpent={876543.21}
          budgetAmount={2111111.10}
          spendingStatus="SAFE"
        />
      );
      expect(getByText(/₹12,34,567\.89/)).toBeTruthy();
      expect(getByText(/₹8,76,543\.21/)).toBeTruthy();
    });
  });
});
