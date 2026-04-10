import { create } from 'zustand';
import { AlertData } from '../types';
import { getAlerts, markAlertAsRead } from '../services/alertService';

interface AlertState {
  alerts: AlertData[];
  loading: boolean;
  error: string | null;
  unreadCount: number;
  fetch: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
}

export const useAlertStore = create<AlertState>((set, get) => ({
  alerts: [],
  loading: false,
  error: null,
  unreadCount: 0,

  fetch: async () => {
    set({ loading: true, error: null });
    try {
      const alerts = await getAlerts();
      const unreadCount = alerts.filter((a) => !a.isRead).length;
      set({ alerts, unreadCount, loading: false });
    } catch {
      set({ error: 'Failed to load alerts', loading: false });
    }
  },

  markRead: async (id: string) => {
    try {
      await markAlertAsRead(id);
      set((state) => {
        const alerts = state.alerts.map((a) =>
          a._id === id ? { ...a, isRead: true } : a,
        );
        return { alerts, unreadCount: alerts.filter((a) => !a.isRead).length };
      });
    } catch {
      // silently fail — UI stays consistent
    }
  },

  markAllRead: async () => {
    const unread = get().alerts.filter((a) => !a.isRead);
    await Promise.allSettled(unread.map((a) => markAlertAsRead(a._id)));
    set((state) => ({
      alerts: state.alerts.map((a) => ({ ...a, isRead: true })),
      unreadCount: 0,
    }));
  },
}));
