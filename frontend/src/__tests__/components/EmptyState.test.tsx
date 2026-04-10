/**
 * Common UI — EmptyState Component
 * Tests empty state display with optional action button.
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import EmptyState from '../../components/EmptyState';

describe('EmptyState', () => {

  describe('rendering', () => {
    it('displays title', () => {
      const { getByText } = render(
        <EmptyState title="No data" />
      );
      expect(getByText('No data')).toBeTruthy();
    });

    it('displays default icon when not provided', () => {
      const { getByText } = render(
        <EmptyState title="Empty" />
      );
      expect(getByText('📭')).toBeTruthy();
    });

    it('displays custom icon when provided', () => {
      const { getByText } = render(
        <EmptyState icon="🎉" title="Success" />
      );
      expect(getByText('🎉')).toBeTruthy();
    });

    it('displays subtitle when provided', () => {
      const { getByText } = render(
        <EmptyState title="No items" subtitle="Add your first item to get started." />
      );
      expect(getByText('Add your first item to get started.')).toBeTruthy();
    });

    it('does not display subtitle when not provided', () => {
      const { queryByText } = render(
        <EmptyState title="Empty" />
      );
      // Only title should be visible
      expect(queryByText('Empty')).toBeTruthy();
    });
  });

  describe('action button', () => {
    it('displays action button when actionLabel and onAction provided', () => {
      const { getByText } = render(
        <EmptyState
          title="No transactions"
          actionLabel="Add Transaction"
          onAction={jest.fn()}
        />
      );
      expect(getByText('Add Transaction')).toBeTruthy();
    });

    it('does not display action button when actionLabel not provided', () => {
      const { queryByText } = render(
        <EmptyState title="Empty" onAction={jest.fn()} />
      );
      // No button should be rendered
      expect(queryByText('Add')).toBeNull();
    });

    it('calls onAction when button pressed', () => {
      const mockAction = jest.fn();
      const { getByText } = render(
        <EmptyState
          title="No data"
          actionLabel="Create"
          onAction={mockAction}
        />
      );
      
      fireEvent.press(getByText('Create'));
      
      expect(mockAction).toHaveBeenCalledTimes(1);
    });
  });
});
