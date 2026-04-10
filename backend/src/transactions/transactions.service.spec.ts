import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { TransactionsService } from './transactions.service';
import { DataQualityService } from '../data-quality/data-quality.service';
import { Transaction } from './schemas/transaction.schema';

// ── Constants ────────────────────────────────────────────────────────────────

const USER_ID = '6625f1a2b3c4d5e6f7a8b9c0';
const OTHER_USER_ID = '7735f1a2b3c4d5e6f7a8b9c1';
const TX_ID = '5515f1a2b3c4d5e6f7a8b9c2';

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeTransactionDoc(overrides: Partial<any> = {}) {
  return {
    _id: new Types.ObjectId(TX_ID),
    userId: new Types.ObjectId(USER_ID),
    amount: 500,
    merchant: 'SWIGGY',
    rawMerchant: 'swiggy',
    category: 'Food',
    type: 'debit',
    source: 'manual',
    timestamp: Date.now(),
    smsHash: undefined,
    ...overrides,
  };
}

function buildMockModel(overrides: Partial<any> = {}) {
  return {
    findOne: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockResolvedValue({ _id: new Types.ObjectId(TX_ID) }),
    find: jest.fn().mockReturnValue({ sort: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue([]) }) }),
    findById: jest.fn().mockResolvedValue(makeTransactionDoc()),
    findByIdAndUpdate: jest.fn().mockResolvedValue(null),
    findByIdAndDelete: jest.fn().mockResolvedValue(null),
    ...overrides,
  };
}

const mockDataQuality: Partial<DataQualityService> = {
  normalize: jest.fn().mockReturnValue({
    merchant: 'SWIGGY',
    rawMerchant: 'swiggy',
    category: 'Food',
  }),
};

async function buildService(modelOverrides: Partial<any> = {}) {
  const module: TestingModule = await Test.createTestingModule({
    providers: [
      TransactionsService,
      { provide: getModelToken(Transaction.name), useValue: buildMockModel(modelOverrides) },
      { provide: DataQualityService, useValue: mockDataQuality },
    ],
  }).compile();
  return module.get<TransactionsService>(TransactionsService);
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('TransactionsService', () => {

  // ── create ──────────────────────────────────────────────────────────────────

  describe('create', () => {
    it('creates a manual transaction and returns its id', async () => {
      const service = await buildService();
      const result = await service.create(USER_ID, {
        amount: 500,
        merchant: 'swiggy',
        category: 'Food',
        type: 'debit',
        source: 'manual',
        timestamp: Date.now(),
      });
      expect(result).toHaveProperty('id');
      expect(typeof result.id).toBe('string');
    });

    it('creates an SMS transaction without duplicate check when no smsHash', async () => {
      const service = await buildService();
      const result = await service.create(USER_ID, {
        amount: 200,
        merchant: 'AMAZON',
        category: 'Shopping',
        type: 'debit',
        source: 'sms',
        timestamp: Date.now(),
        // no smsHash — should not trigger dedup check
      });
      expect(result).toHaveProperty('id');
    });

    it('throws ConflictException for duplicate SMS transaction (same smsHash)', async () => {
      const service = await buildService({
        findOne: jest.fn().mockResolvedValue(makeTransactionDoc({ smsHash: 'abc123' })),
      });
      await expect(
        service.create(USER_ID, {
          amount: 500,
          merchant: 'swiggy',
          category: 'Food',
          type: 'debit',
          source: 'sms',
          timestamp: Date.now(),
          smsHash: 'abc123',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('calls DataQualityService.normalize with the raw merchant', async () => {
      const service = await buildService();
      await service.create(USER_ID, {
        amount: 100,
        merchant: 'swiggy',
        category: 'Food',
        type: 'debit',
        source: 'manual',
        timestamp: Date.now(),
      });
      expect(mockDataQuality.normalize).toHaveBeenCalledWith('swiggy');
    });
  });

  // ── findAll ──────────────────────────────────────────────────────────────────

  describe('findAll', () => {
    it('returns an empty array when user has no transactions', async () => {
      const service = await buildService();
      const result = await service.findAll(USER_ID);
      expect(result).toEqual([]);
    });

    it('returns mapped transaction objects with correct shape', async () => {
      const doc = makeTransactionDoc();
      const service = await buildService({
        find: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue([doc]),
          }),
        }),
      });
      const result = await service.findAll(USER_ID);
      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        id: TX_ID,
        amount: 500,
        merchant: 'SWIGGY',
        category: 'Food',
        type: 'debit',
        source: 'manual',
      });
      expect(result[0]).toHaveProperty('timestamp');
    });
  });

  // ── update ───────────────────────────────────────────────────────────────────

  describe('update', () => {
    it('returns { success: true } on valid update', async () => {
      const service = await buildService();
      const result = await service.update(USER_ID, TX_ID, { amount: 750 });
      expect(result).toEqual({ success: true });
    });

    it('throws NotFoundException when transaction does not exist', async () => {
      const service = await buildService({ findById: jest.fn().mockResolvedValue(null) });
      await expect(service.update(USER_ID, TX_ID, { amount: 100 })).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when userId does not match', async () => {
      const service = await buildService({
        findById: jest.fn().mockResolvedValue(makeTransactionDoc({ userId: new Types.ObjectId(OTHER_USER_ID) })),
      });
      await expect(service.update(USER_ID, TX_ID, { amount: 100 })).rejects.toThrow(ForbiddenException);
    });
  });

  // ── remove ───────────────────────────────────────────────────────────────────

  describe('remove', () => {
    it('returns { success: true } on valid delete', async () => {
      const service = await buildService();
      const result = await service.remove(USER_ID, TX_ID);
      expect(result).toEqual({ success: true });
    });

    it('throws NotFoundException when transaction does not exist', async () => {
      const service = await buildService({ findById: jest.fn().mockResolvedValue(null) });
      await expect(service.remove(USER_ID, TX_ID)).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when userId does not match', async () => {
      const service = await buildService({
        findById: jest.fn().mockResolvedValue(makeTransactionDoc({ userId: new Types.ObjectId(OTHER_USER_ID) })),
      });
      await expect(service.remove(USER_ID, TX_ID)).rejects.toThrow(ForbiddenException);
    });
  });
});
