import { NativeModules, NativeEventEmitter, Platform } from 'react-native';
import { createTransaction } from './transactionService';
import { useTransactionStore } from '../store/transactionStore';
import { useDashboardStore } from '../store/dashboardStore';

const { SmsModule } = NativeModules;

// Only active on Android
const isAndroid = Platform.OS === 'android';

export interface SmsTransactionEvent {
  amount: number;
  type: 'debit' | 'credit';
  merchant: string;
  timestamp: number;
  smsHash: string;
}

/**
 * Request READ_SMS + RECEIVE_SMS permissions.
 * Returns true if granted.
 */
export const requestSmsPermissions = async (): Promise<boolean> => {
  if (!isAndroid || !SmsModule) return false;
  try {
    return await SmsModule.requestPermissions();
  } catch {
    return false;
  }
};

/**
 * Check if SMS permissions are already granted.
 */
export const checkSmsPermissions = async (): Promise<boolean> => {
  if (!isAndroid || !SmsModule) return false;
  try {
    return await SmsModule.checkPermissions();
  } catch {
    return false;
  }
};

/**
 * Subscribe to incoming parsed SMS transactions.
 * Automatically calls POST /transactions for each valid event.
 * Returns an unsubscribe function.
 */
export const subscribeSmsTransactions = (): (() => void) => {
  if (!isAndroid || !SmsModule) return () => {};

  const emitter = new NativeEventEmitter(SmsModule);

  const subscription = emitter.addListener(
    'onSmsTransaction',
    async (event: SmsTransactionEvent) => {
      try {
        await createTransaction({
          amount: event.amount,
          type: event.type,
          category: 'uncategorized',
          merchant: event.merchant,
          source: 'sms',
          timestamp: event.timestamp,
          smsHash: event.smsHash,
          note: event.merchant,
        });

        // Refresh transaction list and dashboard so UI reflects the new SMS transaction
        useTransactionStore.getState().fetch();
        useDashboardStore.getState().fetch(true);
      } catch (err: any) {
        // 409 Conflict = duplicate, silently ignore
        if (err?.response?.status !== 409) {
          console.warn('[SmsService] Failed to create SMS transaction:', err?.message);
        }
      }
    },
  );

  return () => subscription.remove();
};
