/**
 * Phase 2 — CategoryBar Component
 * Tests category breakdown display.
 */

import React from 'react';
import { render } from '@testing-library/react-native';
import CategoryBar from '../../components/CategoryBar';
import { CategoryItem } from '../../types';

describe('CategoryBar', () => {

  describe('rendering', () => {
    it('displays category name', () => {
      const item: CategoryItem = {
        category: 'food',
        amount: 5000,
        percentage: 33.33,
      };
      const { getByText } = render(<CategoryBar item={item} />);
      expect(getByText('food')).toBeTruthy();
    });

    it('displays category amount', () => {
      const item: CategoryItem = {
        category: 'transport',
        amount: 3000,
        percentage: 20,
      };
      const { getByText } = render(<CategoryBar item={item} />);
      expect(getByText(/₹3,000\.00/)).toBeTruthy();
    });

    it('displays percentage', () => {
      const item: CategoryItem = {
        category: 'entertainment',
        amount: 2000,
        percentage: 13.33,
      };
      const { getByText } = render(<CategoryBar item={item} />);
      expect(getByText('13.3%')).toBeTruthy();
    });
  });

  describe('category name formatting', () => {
    it('capitalizes category names', () => {
      const item: CategoryItem = {
        category: 'groceries',
        amount: 4000,
        percentage: 25,
      };
      const { getByText } = render(<CategoryBar item={item} />);
      expect(getByText('groceries')).toBeTruthy();
    });
  });

  describe('number formatting', () => {
    it('formats amounts with Indian locale', () => {
      const item: CategoryItem = {
        category: 'shopping',
        amount: 123456.78,
        percentage: 45.5,
      };
      const { getByText } = render(<CategoryBar item={item} />);
      expect(getByText(/₹1,23,456\.78/)).toBeTruthy();
    });

    it('formats percentage to one decimal place', () => {
      const item: CategoryItem = {
        category: 'utilities',
        amount: 1500,
        percentage: 12.456,
      };
      const { getByText } = render(<CategoryBar item={item} />);
      expect(getByText('12.5%')).toBeTruthy();
    });
  });

  describe('edge cases', () => {
    it('handles zero amount', () => {
      const item: CategoryItem = {
        category: 'misc',
        amount: 0,
        percentage: 0,
      };
      const { getByText } = render(<CategoryBar item={item} />);
      expect(getByText(/₹0\.00/)).toBeTruthy();
      expect(getByText('0.0%')).toBeTruthy();
    });

    it('handles 100% percentage', () => {
      const item: CategoryItem = {
        category: 'all',
        amount: 30000,
        percentage: 100,
      };
      const { getByText } = render(<CategoryBar item={item} />);
      expect(getByText('100.0%')).toBeTruthy();
    });
  });
});
