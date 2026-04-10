/**
 * Phase 5 — LoginScreen
 * Tests Google OAuth authentication flow.
 */

jest.mock('@react-native-google-signin/google-signin');
jest.mock('../../services/authService');
jest.mock('../../store/authStore');

import React from 'react';
import { render } from '@testing-library/react-native';
import LoginScreen from '../../screens/LoginScreen';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useAuthStore } from '../../store/authStore';

const mockGoogleSignin = GoogleSignin as jest.Mocked<typeof GoogleSignin>;
const mockAuthStore = useAuthStore as unknown as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  mockGoogleSignin.configure = jest.fn();
});

describe('LoginScreen', () => {

  describe('rendering', () => {
    it('displays app name', () => {
      mockAuthStore.mockReturnValue({
        login: jest.fn(),
      });

      const { getByText } = render(<LoginScreen />);
      expect(getByText('AviMoney')).toBeTruthy();
    });

    it('displays tagline', () => {
      mockAuthStore.mockReturnValue({
        login: jest.fn(),
      });

      const { getByText } = render(<LoginScreen />);
      expect(getByText('Smart finance, simplified.')).toBeTruthy();
    });

    it('displays welcome message', () => {
      mockAuthStore.mockReturnValue({
        login: jest.fn(),
      });

      const { getByText } = render(<LoginScreen />);
      expect(getByText('Welcome back')).toBeTruthy();
      expect(getByText('Sign in to continue')).toBeTruthy();
    });

    it('displays Google sign-in button', () => {
      mockAuthStore.mockReturnValue({
        login: jest.fn(),
      });

      const { getByText } = render(<LoginScreen />);
      expect(getByText('Continue with Google')).toBeTruthy();
    });

    it('displays logo icon', () => {
      mockAuthStore.mockReturnValue({
        login: jest.fn(),
      });

      const { getByText } = render(<LoginScreen />);
      expect(getByText('💰')).toBeTruthy();
    });
  });

  describe('Google Sign-In configuration', () => {
    it('configures GoogleSignin on mount', () => {
      mockAuthStore.mockReturnValue({
        login: jest.fn(),
      });

      render(<LoginScreen />);

      expect(mockGoogleSignin.configure).toHaveBeenCalledWith({
        webClientId: expect.any(String),
        offlineAccess: false,
      });
    });
  });
});
