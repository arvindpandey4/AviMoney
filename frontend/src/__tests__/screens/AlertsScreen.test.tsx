/**
 * Phase 9 — AlertsScreen
 * Tests alert display, filtering, and mark as read functionality.
 */

jest.mock('../../store/alertStore');

import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import AlertsScreen from '../../screens/AlertsScreen';
import { useAlertStore } from '../../store/alertStore';

const mockAlertStore = useAlertStore as unknown as jest.Mock;

const MOCK_ALERTS = [
  {
    _id: 'a1',
    type: 'OVERSPENDING' as const,
    severity: 'HIGH' as const,
    message: 'You have exceeded your daily spending limit.',
    isRead: false,
    createdAt: '2026-04-02T10:00:00.000Z',
  },
  {
    _id: 'a2',
    type: 'BUDGET_THRESHOLD' as const,
    severity: 'MEDIUM' as const,
    message: 'You have used 80% of your monthly budget.',
    isRead: true,
    createdAt: '2026-04-01T15:30:00.000Z',
  },
  {
    _id: 'a3',
    type: 'PREDICTION_RISK' as const,
    severity: 'LOW' as const,
    message: 'Your predicted spending is within budget.',
    isRead: false,
    createdAt: '2026-03-31T09:00:00.000Z',
  },
];

beforeEach(() => {
  jest.clearAllMocks();
});

describe('AlertsScreen', () => {

  describe('initial load', () => {
    it('calls fetch on mount', () => {
      const mockFetch = jest.fn();

      mockAlertStore.mockReturnValue({
        alerts: [],
        loading: false,
        error: null,
        unreadCount: 0,
        fetch: mockFetch,
        markRead: jest.fn(),
        markAllRead: jest.fn(),
      });

      render(<AlertsScreen />);

      expect(mockFetch).toHaveBeenCalled();
    });

    it('displays heading', () => {
      mockAlertStore.mockReturnValue({
        alerts: [],
        loading: false,
        error: null,
        unreadCount: 0,
        fetch: jest.fn(),
        markRead: jest.fn(),
        markAllRead: jest.fn(),
      });

      const { getByText } = render(<AlertsScreen />);
      expect(getByText('Alerts')).toBeTruthy();
    });
  });

  describe('alert list', () => {
    it('displays all alerts', () => {
      mockAlertStore.mockReturnValue({
        alerts: MOCK_ALERTS,
        loading: false,
        error: null,
        unreadCount: 2,
        fetch: jest.fn(),
        markRead: jest.fn(),
        markAllRead: jest.fn(),
      });

      const { getByText } = render(<AlertsScreen />);
      expect(getByText('You have exceeded your daily spending limit.')).toBeTruthy();
      expect(getByText('You have used 80% of your monthly budget.')).toBeTruthy();
      expect(getByText('Your predicted spending is within budget.')).toBeTruthy();
    });

    it('displays alert type labels', () => {
      mockAlertStore.mockReturnValue({
        alerts: MOCK_ALERTS,
        loading: false,
        error: null,
        unreadCount: 2,
        fetch: jest.fn(),
        markRead: jest.fn(),
        markAllRead: jest.fn(),
      });

      const { getByText } = render(<AlertsScreen />);
      expect(getByText('Overspending')).toBeTruthy();
      expect(getByText('Budget Threshold')).toBeTruthy();
      expect(getByText('Prediction Risk')).toBeTruthy();
    });
  });

  describe('unread count', () => {
    it('displays unread count when alerts are unread', () => {
      mockAlertStore.mockReturnValue({
        alerts: MOCK_ALERTS,
        loading: false,
        error: null,
        unreadCount: 2,
        fetch: jest.fn(),
        markRead: jest.fn(),
        markAllRead: jest.fn(),
      });

      const { getByText } = render(<AlertsScreen />);
      expect(getByText('2 unread')).toBeTruthy();
    });

    it('displays mark all read button when unread alerts exist', () => {
      mockAlertStore.mockReturnValue({
        alerts: MOCK_ALERTS,
        loading: false,
        error: null,
        unreadCount: 2,
        fetch: jest.fn(),
        markRead: jest.fn(),
        markAllRead: jest.fn(),
      });

      const { getByText } = render(<AlertsScreen />);
      expect(getByText('Mark all read')).toBeTruthy();
    });

    it('does not display unread count when all alerts are read', () => {
      mockAlertStore.mockReturnValue({
        alerts: [MOCK_ALERTS[1]],
        loading: false,
        error: null,
        unreadCount: 0,
        fetch: jest.fn(),
        markRead: jest.fn(),
        markAllRead: jest.fn(),
      });

      const { queryByText } = render(<AlertsScreen />);
      expect(queryByText(/unread/)).toBeNull();
    });
  });

  describe('empty state', () => {
    it('displays empty state when no alerts', () => {
      mockAlertStore.mockReturnValue({
        alerts: [],
        loading: false,
        error: null,
        unreadCount: 0,
        fetch: jest.fn(),
        markRead: jest.fn(),
        markAllRead: jest.fn(),
      });

      const { getByText } = render(<AlertsScreen />);
      expect(getByText('All clear')).toBeTruthy();
      expect(getByText('No alerts right now. Keep up the good spending habits.')).toBeTruthy();
    });

    it('does not display empty state while loading', () => {
      mockAlertStore.mockReturnValue({
        alerts: [],
        loading: true,
        error: null,
        unreadCount: 0,
        fetch: jest.fn(),
        markRead: jest.fn(),
        markAllRead: jest.fn(),
      });

      const { queryByText } = render(<AlertsScreen />);
      expect(queryByText('All clear')).toBeNull();
    });
  });

  describe('error handling', () => {
    it('displays error banner when fetch fails', () => {
      mockAlertStore.mockReturnValue({
        alerts: [],
        loading: false,
        error: 'Failed to load alerts',
        unreadCount: 0,
        fetch: jest.fn(),
        markRead: jest.fn(),
        markAllRead: jest.fn(),
      });

      const { getByText } = render(<AlertsScreen />);
      expect(getByText('Failed to load alerts')).toBeTruthy();
    });
  });
});
