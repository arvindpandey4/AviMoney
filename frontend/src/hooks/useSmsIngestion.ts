import { useEffect } from 'react';
import { Platform } from 'react-native';
import {
  requestSmsPermissions,
  subscribeSmsTransactions,
} from '../services/smsService';
import { useAuthStore } from '../store/authStore';

/**
 * Initializes SMS ingestion pipeline when the user is authenticated.
 * - Requests permissions on first run
 * - Subscribes to incoming SMS transaction events
 * - Cleans up on unmount / logout
 */
export const useSmsIngestion = (): void => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated || Platform.OS !== 'android') return;

    let unsubscribe: (() => void) | null = null;

    const init = async () => {
      const granted = await requestSmsPermissions();
      if (!granted) {
        console.warn('[useSmsIngestion] SMS permissions not granted');
        return;
      }
      unsubscribe = subscribeSmsTransactions();
    };

    init();

    return () => {
      unsubscribe?.();
    };
  }, [isAuthenticated]);
};
