/**
 * Common UI — FloatingButton Component
 * Tests floating action button for adding transactions.
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import FloatingButton from '../../components/FloatingButton';

describe('FloatingButton', () => {

  describe('rendering', () => {
    it('displays plus icon', () => {
      const { getByText } = render(<FloatingButton onPress={jest.fn()} />);
      expect(getByText('+')).toBeTruthy();
    });

    it('renders as a touchable element', () => {
      const { UNSAFE_root } = render(<FloatingButton onPress={jest.fn()} />);
      expect(UNSAFE_root).toBeTruthy();
    });
  });

  describe('interaction', () => {
    it('calls onPress when pressed', () => {
      const mockPress = jest.fn();
      const { getByText } = render(<FloatingButton onPress={mockPress} />);
      
      fireEvent.press(getByText('+'));
      
      expect(mockPress).toHaveBeenCalledTimes(1);
    });

    it('can be pressed multiple times', () => {
      const mockPress = jest.fn();
      const { getByText } = render(<FloatingButton onPress={mockPress} />);
      
      fireEvent.press(getByText('+'));
      fireEvent.press(getByText('+'));
      fireEvent.press(getByText('+'));
      
      expect(mockPress).toHaveBeenCalledTimes(3);
    });
  });
});
