/**
 * Common UI — ErrorState Component
 * Tests error display with retry functionality.
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import ErrorState from '../../components/ErrorState';

describe('ErrorState', () => {

  describe('rendering', () => {
    it('displays default error message', () => {
      const { getByText } = render(
        <ErrorState onRetry={jest.fn()} />
      );
      expect(getByText('Something went wrong.')).toBeTruthy();
    });

    it('displays custom error message', () => {
      const { getByText } = render(
        <ErrorState message="Network error occurred" onRetry={jest.fn()} />
      );
      expect(getByText('Network error occurred')).toBeTruthy();
    });

    it('displays error icon', () => {
      const { getByText } = render(
        <ErrorState onRetry={jest.fn()} />
      );
      expect(getByText('⚠️')).toBeTruthy();
    });

    it('displays retry button', () => {
      const { getByText } = render(
        <ErrorState onRetry={jest.fn()} />
      );
      expect(getByText('Try Again')).toBeTruthy();
    });
  });

  describe('retry functionality', () => {
    it('calls onRetry when button pressed', () => {
      const mockRetry = jest.fn();
      const { getByText } = render(
        <ErrorState message="Failed to load" onRetry={mockRetry} />
      );
      
      fireEvent.press(getByText('Try Again'));
      
      expect(mockRetry).toHaveBeenCalledTimes(1);
    });

    it('can be pressed multiple times', () => {
      const mockRetry = jest.fn();
      const { getByText } = render(
        <ErrorState onRetry={mockRetry} />
      );
      
      fireEvent.press(getByText('Try Again'));
      fireEvent.press(getByText('Try Again'));
      
      expect(mockRetry).toHaveBeenCalledTimes(2);
    });
  });
});
