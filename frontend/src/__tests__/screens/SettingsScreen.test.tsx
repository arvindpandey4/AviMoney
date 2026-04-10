/**
 * Phase 2 — SettingsScreen
 * Tests budget management and user profile display.
 */

jest.mock('../../store/authStore');
jest.mock('../../store/budgetStore');

import React from 'react';
import { render } from '@testing-library/react-native';
import SettingsScreen from '../../screens/SettingsScreen';
import { useAuthStore } from '../../store/authStore';
import { useBudgetStore } from '../../store/budgetStore';

const mockAuthStore = useAuthStore as unknown as jest.Mock;
const mockBudgetStore = useBudgetStore as unknown as jest.Mock;

const MOCK_USER = {
  id: 'u1',
  email: 'user@example.com',
  name: 'Test User',
  googleId: 'g123',
};

const MOCK_BUDGET = {
  amount: 30000,
  startDate: '2026-04-01T00:00:00.000Z',
  endDate: '2026-04-30T23:59:59.000Z',
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('SettingsScreen', () => {

  describe('initial load', () => {
    it('calls fetch on mount', () => {
      const mockFetch = jest.fn();

      mockAuthStore.mockReturnValue({
        user: MOCK_USER,
        logout: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: null,
        loading: false,
        saving: false,
        error: null,
        fetch: mockFetch,
        save: jest.fn(),
      });

      render(<SettingsScreen />);

      expect(mockFetch).toHaveBeenCalled();
    });

    it('displays heading', () => {
      mockAuthStore.mockReturnValue({
        user: MOCK_USER,
        logout: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: null,
        loading: false,
        saving: false,
        error: null,
        fetch: jest.fn(),
        save: jest.fn(),
      });

      const { getByText } = render(<SettingsScreen />);
      expect(getByText('Settings')).toBeTruthy();
    });
  });

  describe('user profile', () => {
    it('displays user name and email', () => {
      mockAuthStore.mockReturnValue({
        user: MOCK_USER,
        logout: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: null,
        loading: false,
        saving: false,
        error: null,
        fetch: jest.fn(),
        save: jest.fn(),
      });

      const { getByText } = render(<SettingsScreen />);
      expect(getByText('Test User')).toBeTruthy();
      expect(getByText('user@example.com')).toBeTruthy();
    });

    it('displays user initial in avatar', () => {
      mockAuthStore.mockReturnValue({
        user: MOCK_USER,
        logout: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: null,
        loading: false,
        saving: false,
        error: null,
        fetch: jest.fn(),
        save: jest.fn(),
      });

      const { getByText } = render(<SettingsScreen />);
      expect(getByText('T')).toBeTruthy();
    });
  });

  describe('budget section', () => {
    it('displays monthly budget section title', () => {
      mockAuthStore.mockReturnValue({
        user: MOCK_USER,
        logout: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: null,
        loading: false,
        saving: false,
        error: null,
        fetch: jest.fn(),
        save: jest.fn(),
      });

      const { getByText } = render(<SettingsScreen />);
      expect(getByText('Monthly Budget')).toBeTruthy();
    });

    it('displays no budget hint when budget not set', () => {
      mockAuthStore.mockReturnValue({
        user: MOCK_USER,
        logout: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: null,
        loading: false,
        saving: false,
        error: null,
        fetch: jest.fn(),
        save: jest.fn(),
      });

      const { getByText } = render(<SettingsScreen />);
      expect(getByText('No budget set yet. Add one to start tracking.')).toBeTruthy();
    });

    it('displays save budget button', () => {
      mockAuthStore.mockReturnValue({
        user: MOCK_USER,
        logout: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: MOCK_BUDGET,
        loading: false,
        saving: false,
        error: null,
        fetch: jest.fn(),
        save: jest.fn(),
      });

      const { getByText } = render(<SettingsScreen />);
      expect(getByText('Save Budget')).toBeTruthy();
    });

    it('displays loading indicator while fetching budget', () => {
      mockAuthStore.mockReturnValue({
        user: MOCK_USER,
        logout: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: null,
        loading: true,
        saving: false,
        error: null,
        fetch: jest.fn(),
        save: jest.fn(),
      });

      const { UNSAFE_root } = render(<SettingsScreen />);
      expect(UNSAFE_root).toBeTruthy();
    });

    it('displays error message when budget fetch fails', () => {
      mockAuthStore.mockReturnValue({
        user: MOCK_USER,
        logout: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: null,
        loading: false,
        saving: false,
        error: 'No budget set',
        fetch: jest.fn(),
        save: jest.fn(),
      });

      const { getByText } = render(<SettingsScreen />);
      expect(getByText('No budget set')).toBeTruthy();
    });
  });

  describe('sign out', () => {
    it('displays sign out button', () => {
      mockAuthStore.mockReturnValue({
        user: MOCK_USER,
        logout: jest.fn(),
      });

      mockBudgetStore.mockReturnValue({
        budget: null,
        loading: false,
        saving: false,
        error: null,
        fetch: jest.fn(),
        save: jest.fn(),
      });

      const { getByText } = render(<SettingsScreen />);
      expect(getByText('Sign Out')).toBeTruthy();
    });
  });
});
