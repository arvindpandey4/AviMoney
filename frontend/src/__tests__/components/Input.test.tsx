/**
 * Common UI — Input Component
 * Tests text input with label and placeholder.
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import Input from '../../components/Input';

describe('Input', () => {

  describe('rendering', () => {
    it('displays label when provided', () => {
      const { getByText } = render(
        <Input label="Amount" placeholder="Enter amount" onChangeText={jest.fn()} />
      );
      expect(getByText('Amount')).toBeTruthy();
    });

    it('does not display label when not provided', () => {
      const { queryByText } = render(
        <Input placeholder="Enter text" onChangeText={jest.fn()} />
      );
      // No label should be rendered
      expect(queryByText('Amount')).toBeNull();
    });

    it('displays placeholder', () => {
      const { getByPlaceholderText } = render(
        <Input placeholder="Enter merchant" onChangeText={jest.fn()} />
      );
      expect(getByPlaceholderText('Enter merchant')).toBeTruthy();
    });
  });

  describe('interaction', () => {
    it('calls onChangeText when text changes', () => {
      const mockChange = jest.fn();
      const { getByPlaceholderText } = render(
        <Input placeholder="Type here" onChangeText={mockChange} />
      );
      
      fireEvent.changeText(getByPlaceholderText('Type here'), 'Hello');
      
      expect(mockChange).toHaveBeenCalledWith('Hello');
    });

    it('displays entered value', () => {
      const { getByDisplayValue } = render(
        <Input placeholder="Amount" value="500" onChangeText={jest.fn()} />
      );
      expect(getByDisplayValue('500')).toBeTruthy();
    });
  });

  describe('keyboard types', () => {
    it('accepts numeric keyboard type', () => {
      const { getByPlaceholderText } = render(
        <Input placeholder="Amount" keyboardType="numeric" onChangeText={jest.fn()} />
      );
      expect(getByPlaceholderText('Amount')).toBeTruthy();
    });

    it('accepts decimal-pad keyboard type', () => {
      const { getByPlaceholderText } = render(
        <Input placeholder="Price" keyboardType="decimal-pad" onChangeText={jest.fn()} />
      );
      expect(getByPlaceholderText('Price')).toBeTruthy();
    });
  });
});
