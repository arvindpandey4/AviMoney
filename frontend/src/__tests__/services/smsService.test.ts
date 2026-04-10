/**
 * Phase 7 — smsService
 * Tests SMS permission handling and transaction subscription.
 */

jest.mock('react-native', () => ({
  NativeModules: {
    SmsModule: {
      requestPermissions: jest.fn(),
      checkPermissions: jest.fn(),
    },
  },
  NativeEventEmitter: jest.fn().mockImplementation(() => ({
    addListener: jest.fn().mockReturnValue({ remove: jest.fn() }),
  })),
  Platform: {
    OS: 'android',
  },
}));

jest.mock('../../services/transactionService');
jest.mock('../../store/transactionStore');
jest.mock('../../store/dashboardStore');

import { NativeModules } from 'react-native';
import { requestSmsPermissions, checkSmsPermissions, subscribeSmsTransactions } from '../../services/smsService';
import { createTransaction } from '../../services/transactionService';
import { useTransactionStore } from '../../store/transactionStore';
import { useDashboardStore } from '../../store/dashboardStore';

const mockSmsModule = NativeModules.SmsModule;
const mockCreateTransaction = createTransaction as jest.Mock;
const mockTransactionStore = useTransactionStore as unknown as jest.Mock;
const mockDashboardStore = useDashboardStore as unknown as jest.Mock;

describe('smsService', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('requestSmsPermissions', () => {
    it('requests permissions on Android', async () => {
      mockSmsModule.requestPermissions.mockResolvedValue(true);

      const result = await requestSmsPermissions();

      expect(mockSmsModule.requestPermissions).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('returns false when permission denied', async () => {
      mockSmsModule.requestPermissions.mockResolvedValue(false);

      const result = await requestSmsPermissions();

      expect(result).toBe(false);
    });

    it('returns false when module throws error', async () => {
      mockSmsModule.requestPermissions.mockRejectedValue(new Error('Permission error'));

      const result = await requestSmsPermissions();

      expect(result).toBe(false);
    });
  });

  describe('checkSmsPermissions', () => {
    it('checks if permissions are granted', async () => {
      mockSmsModule.checkPermissions.mockResolvedValue(true);

      const result = await checkSmsPermissions();

      expect(mockSmsModule.checkPermissions).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('returns false when permissions not granted', async () => {
      mockSmsModule.checkPermissions.mockResolvedValue(false);

      const result = await checkSmsPermissions();

      expect(result).toBe(false);
    });

    it('returns false when module throws error', async () => {
      mockSmsModule.checkPermissions.mockRejectedValue(new Error('Check error'));

      const result = await checkSmsPermissions();

      expect(result).toBe(false);
    });
  });

  describe('subscribeSmsTransactions', () => {
    it('returns unsubscribe function', () => {
      const unsubscribe = subscribeSmsTransactions();
      expect(typeof unsubscribe).toBe('function');
    });

    it('calling unsubscribe does not throw', () => {
      const unsubscribe = subscribeSmsTransactions();
      expect(() => unsubscribe()).not.toThrow();
    });
  });
});
