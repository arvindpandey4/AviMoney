import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { BudgetService } from './budget.service';
import { Budget } from './schemas/budget.schema';

// ── Constants ────────────────────────────────────────────────────────────────

const USER_ID = '6625f1a2b3c4d5e6f7a8b9c0';
const BUDGET_ID = '7735f1a2b3c4d5e6f7a8b9c1';

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeBudgetDoc(amount = 30000) {
  const now = new Date();
  return {
    _id: new Types.ObjectId(BUDGET_ID),
    userId: new Types.ObjectId(USER_ID),
    amount,
    startDate: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)),
    endDate: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59)),
    toISOString: () => '',
  };
}

async function buildService(modelOverrides: Partial<any> = {}) {
  const defaultModel = {
    findOneAndUpdate: jest.fn().mockResolvedValue({ ...makeBudgetDoc(), _id: new Types.ObjectId(BUDGET_ID) }),
    findOne: jest.fn().mockResolvedValue(makeBudgetDoc()),
    ...modelOverrides,
  };

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      BudgetService,
      { provide: getModelToken(Budget.name), useValue: defaultModel },
    ],
  }).compile();

  return module.get<BudgetService>(BudgetService);
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('BudgetService', () => {

  // ── upsert ───────────────────────────────────────────────────────────────────

  describe('upsert', () => {
    it('returns id and amount on successful upsert', async () => {
      const service = await buildService();
      const result = await service.upsert(USER_ID, { amount: 30000 });
      expect(result).toHaveProperty('id');
      expect(result.amount).toBe(30000);
    });

    it('sets startDate to first day of current month (UTC)', async () => {
      let capturedUpdate: any;
      const service = await buildService({
        findOneAndUpdate: jest.fn().mockImplementation((_filter, update) => {
          capturedUpdate = update;
          return Promise.resolve({ _id: new Types.ObjectId(BUDGET_ID), amount: update.amount });
        }),
      });

      await service.upsert(USER_ID, { amount: 20000 });

      const now = new Date();
      const expectedStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0));
      expect(capturedUpdate.startDate.getUTCDate()).toBe(1);
      expect(capturedUpdate.startDate.getUTCMonth()).toBe(expectedStart.getUTCMonth());
    });

    it('sets endDate to last day of current month (UTC)', async () => {
      let capturedUpdate: any;
      const service = await buildService({
        findOneAndUpdate: jest.fn().mockImplementation((_filter, update) => {
          capturedUpdate = update;
          return Promise.resolve({ _id: new Types.ObjectId(BUDGET_ID), amount: update.amount });
        }),
      });

      await service.upsert(USER_ID, { amount: 20000 });

      const now = new Date();
      const lastDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).getUTCDate();
      expect(capturedUpdate.endDate.getUTCDate()).toBe(lastDay);
    });
  });

  // ── getCurrent ────────────────────────────────────────────────────────────────

  describe('getCurrent', () => {
    it('returns amount and ISO date strings when budget exists', async () => {
      const service = await buildService();
      const result = await service.getCurrent(USER_ID);
      expect(result).toHaveProperty('amount', 30000);
      expect(result).toHaveProperty('startDate');
      expect(result).toHaveProperty('endDate');
      expect(typeof result.startDate).toBe('string');
      expect(typeof result.endDate).toBe('string');
    });

    it('throws NotFoundException when no budget exists for user', async () => {
      const service = await buildService({ findOne: jest.fn().mockResolvedValue(null) });
      await expect(service.getCurrent(USER_ID)).rejects.toThrow(NotFoundException);
    });
  });

  // ── findByUserId ──────────────────────────────────────────────────────────────

  describe('findByUserId', () => {
    it('returns the budget document when found', async () => {
      const service = await buildService();
      const result = await service.findByUserId(USER_ID);
      expect(result).not.toBeNull();
      expect(result?.amount).toBe(30000);
    });

    it('returns null when no budget exists', async () => {
      const service = await buildService({ findOne: jest.fn().mockResolvedValue(null) });
      const result = await service.findByUserId(USER_ID);
      expect(result).toBeNull();
    });
  });
});
