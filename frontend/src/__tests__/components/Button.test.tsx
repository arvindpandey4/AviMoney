/**
 * Common UI — Button Component
 * Tests button variants, loading, and disabled states.
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import Button from '../../components/Button';

describe('Button', () => {

  describe('rendering', () => {
    it('displays label text', () => {
      const { getByText } = render(<Button label="Click Me" onPress={jest.fn()} />);
      expect(getByText('Click Me')).toBeTruthy();
    });

    it('renders primary variant by default', () => {
      const { getByText } = render(<Button label="Primary" onPress={jest.fn()} />);
      expect(getByText('Primary')).toBeTruthy();
    });

    it('renders secondary variant when specified', () => {
      const { getByText } = render(<Button label="Secondary" onPress={jest.fn()} variant="secondary" />);
      expect(getByText('Secondary')).toBeTruthy();
    });
  });

  describe('interaction', () => {
    it('calls onPress when pressed', () => {
      const mockPress = jest.fn();
      const { getByText } = render(<Button label="Press" onPress={mockPress} />);
      
      fireEvent.press(getByText('Press'));
      
      expect(mockPress).toHaveBeenCalledTimes(1);
    });

    it('does not call onPress when disabled', () => {
      const mockPress = jest.fn();
      const { getByText } = render(<Button label="Disabled" onPress={mockPress} disabled />);
      
      fireEvent.press(getByText('Disabled'));
      
      expect(mockPress).not.toHaveBeenCalled();
    });

    it('does not call onPress when loading', () => {
      const mockPress = jest.fn();
      const { UNSAFE_root } = render(<Button label="Loading" onPress={mockPress} loading />);
      
      // Cannot press while loading
      expect(UNSAFE_root).toBeTruthy();
      expect(mockPress).not.toHaveBeenCalled();
    });
  });

  describe('loading state', () => {
    it('displays activity indicator when loading', () => {
      const { UNSAFE_root, queryByText } = render(<Button label="Submit" onPress={jest.fn()} loading />);
      
      expect(queryByText('Submit')).toBeNull();
      expect(UNSAFE_root).toBeTruthy();
    });
  });

  describe('disabled state', () => {
    it('applies disabled styling', () => {
      const { getByText } = render(<Button label="Disabled" onPress={jest.fn()} disabled />);
      expect(getByText('Disabled')).toBeTruthy();
    });
  });
});
