/**
 * App Integration Test
 * Tests authentication routing — shows AuthNavigator or AppNavigator based on auth state.
 */

jest.mock('../store/authStore');
jest.mock('../hooks/useSmsIngestion', () => ({ useSmsIngestion: jest.fn() }));
jest.mock('@react-navigation/native', () => ({
  NavigationContainer: ({ children }: any) => children,
}));
jest.mock('../navigation/AuthNavigator', () => {
  const React = require('react');
  const { Text } = require('react-native');
  const AuthNavigator = () => React.createElement(Text, null, 'AuthNavigator');
  return AuthNavigator;
});
jest.mock('../navigation/AppNavigator', () => {
  const React = require('react');
  const { Text } = require('react-native');
  const AppNavigator = () => React.createElement(Text, null, 'AppNavigator');
  return AppNavigator;
});

import React from 'react';
import { render } from '@testing-library/react-native';
import App from '../App';
import { useAuthStore } from '../store/authStore';

const mockUseAuthStore = useAuthStore as unknown as jest.Mock;

describe('App', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders AuthNavigator when not authenticated', () => {
    // useAuthStore is called as a selector — return the selector result directly
    mockUseAuthStore.mockImplementation((selector: any) =>
      selector({ isAuthenticated: false }),
    );
    const { getByText } = render(<App />);
    expect(getByText('AuthNavigator')).toBeTruthy();
  });

  it('renders AppNavigator when authenticated', () => {
    mockUseAuthStore.mockImplementation((selector: any) =>
      selector({ isAuthenticated: true }),
    );
    const { getByText } = render(<App />);
    expect(getByText('AppNavigator')).toBeTruthy();
  });
});
