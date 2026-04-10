/**
 * Phase 9 — alertStore
 * Tests fetch, markRead, and markAllRead operations.
 */

jest.mock('../../services/alertService');

import { getAlerts, markAlertAsRead } from '../../services/alertService';
import { useAlertStore } from '../../store/alertStore';

const mockGetAlerts = getAlerts as jest.Mock;
const mockMarkAlertAsRead = markAlertAsRead as jest.Mock;

const ALERT_1 = {
  _id: 'a1',
  type: 'OVERSPENDING' as const,
  severity: 'HIGH' as const,
  message: 'You have exceeded your daily spending limit.',
  isRead: false,
  createdAt: '2026-04-02T10:00:00.000Z',
};

const ALERT_2 = {
  _id: 'a2',
  type: 'BUDGET_THRESHOLD' as const,
  severity: 'MEDIUM' as const,
  message: 'You have used 80% of your monthly budget.',
  isRead: false,
  createdAt: '2026-04-01T15:30:00.000Z',
};

const ALERT_3_READ = {
  _id: 'a3',
  type: 'PREDICTION_RISK' as const,
  severity: 'LOW' as const,
  message: 'Your predicted spending is within budget.',
  isRead: true,
  createdAt: '2026-03-31T09:00:00.000Z',
};

beforeEach(() => {
  useAlertStore.setState({ alerts: [], loading: false, error: null, unreadCount: 0 });
  jest.clearAllMocks();
});

describe('alertStore', () => {

  describe('initial state', () => {
    it('starts with empty alerts, not loading, no error, zero unread', () => {
      const state = useAlertStore.getState();
      expect(state.alerts).toEqual([]);
      expect(state.loading).toBe(false);
      expect(state.error).toBeNull();
      expect(state.unreadCount).toBe(0);
    });
  });

  describe('fetch', () => {
    it('loads alerts and computes unreadCount on success', async () => {
      mockGetAlerts.mockResolvedValue([ALERT_1, ALERT_2, ALERT_3_READ]);

      await useAlertStore.getState().fetch();

      const state = useAlertStore.getState();
      expect(state.alerts).toHaveLength(3);
      expect(state.unreadCount).toBe(2);
      expect(state.loading).toBe(false);
      expect(state.error).toBeNull();
    });

    it('sets error when fetch fails', async () => {
      mockGetAlerts.mockRejectedValue(new Error('Network error'));

      await useAlertStore.getState().fetch();

      const state = useAlertStore.getState();
      expect(state.error).toBe('Failed to load alerts');
      expect(state.loading).toBe(false);
    });

    it('sets unreadCount to 0 when all alerts are read', async () => {
      mockGetAlerts.mockResolvedValue([ALERT_3_READ]);

      await useAlertStore.getState().fetch();

      expect(useAlertStore.getState().unreadCount).toBe(0);
    });

    it('sets loading true during fetch', async () => {
      let resolve: (v: any) => void;
      mockGetAlerts.mockReturnValue(new Promise((r) => { resolve = r; }));

      const fetchPromise = useAlertStore.getState().fetch();
      expect(useAlertStore.getState().loading).toBe(true);

      resolve!([]);
      await fetchPromise;
      expect(useAlertStore.getState().loading).toBe(false);
    });
  });

  describe('markRead', () => {
    it('marks a single alert as read and decrements unreadCount', async () => {
      useAlertStore.setState({ alerts: [ALERT_1, ALERT_2], loading: false, error: null, unreadCount: 2 });
      mockMarkAlertAsRead.mockResolvedValue({ success: true });

      await useAlertStore.getState().markRead('a1');

      const state = useAlertStore.getState();
      expect(state.alerts.find((a) => a._id === 'a1')?.isRead).toBe(true);
      expect(state.unreadCount).toBe(1);
    });

    it('does not affect other alerts', async () => {
      useAlertStore.setState({ alerts: [ALERT_1, ALERT_2], loading: false, error: null, unreadCount: 2 });
      mockMarkAlertAsRead.mockResolvedValue({ success: true });

      await useAlertStore.getState().markRead('a1');

      const state = useAlertStore.getState();
      expect(state.alerts.find((a) => a._id === 'a2')?.isRead).toBe(false);
    });

    it('silently fails when API call fails', async () => {
      useAlertStore.setState({ alerts: [ALERT_1], loading: false, error: null, unreadCount: 1 });
      mockMarkAlertAsRead.mockRejectedValue(new Error('Server error'));

      await useAlertStore.getState().markRead('a1');

      // State should remain unchanged on failure
      const state = useAlertStore.getState();
      expect(state.alerts[0].isRead).toBe(false);
    });
  });

  describe('markAllRead', () => {
    it('marks all alerts as read and sets unreadCount to 0', async () => {
      useAlertStore.setState({ alerts: [ALERT_1, ALERT_2, ALERT_3_READ], loading: false, error: null, unreadCount: 2 });
      mockMarkAlertAsRead.mockResolvedValue({ success: true });

      await useAlertStore.getState().markAllRead();

      const state = useAlertStore.getState();
      expect(state.alerts.every((a) => a.isRead)).toBe(true);
      expect(state.unreadCount).toBe(0);
    });

    it('calls markAlertAsRead only for unread alerts', async () => {
      useAlertStore.setState({ alerts: [ALERT_1, ALERT_2, ALERT_3_READ], loading: false, error: null, unreadCount: 2 });
      mockMarkAlertAsRead.mockResolvedValue({ success: true });

      await useAlertStore.getState().markAllRead();

      // Only 2 unread alerts should have been marked
      expect(mockMarkAlertAsRead).toHaveBeenCalledTimes(2);
      expect(mockMarkAlertAsRead).toHaveBeenCalledWith('a1');
      expect(mockMarkAlertAsRead).toHaveBeenCalledWith('a2');
    });

    it('does nothing when all alerts are already read', async () => {
      useAlertStore.setState({ alerts: [ALERT_3_READ], loading: false, error: null, unreadCount: 0 });

      await useAlertStore.getState().markAllRead();

      expect(mockMarkAlertAsRead).not.toHaveBeenCalled();
    });
  });
});
