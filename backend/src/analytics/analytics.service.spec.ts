import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { BudgetService } from '../budget/budget.service';
import { Transaction } from '../transactions/schemas/transaction.schema';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// Must be a valid 24-hex ObjectId string
const TEST_USER_ID = '6625f1a2b3c4d5e6f7a8b9c0';

function makeBudget(amount: number) {
  const now = new Date();
  const startDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const endDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59));
  return { amount, startDate, endDate };
}

function mockTransactionModel(aggregateResults: (any[] | undefined)[]) {
  let callIndex = 0;
  return {
    aggregate: jest.fn().mockImplementation(() => {
      const result = aggregateResults[callIndex] ?? [];
      callIndex++;
      return Promise.resolve(result);
    }),
  };
}

// ---------------------------------------------------------------------------
// Test suite
// ---------------------------------------------------------------------------

describe('AnalyticsService', () => {
  let service: AnalyticsService;

  async function buildService(
    budget: ReturnType<typeof makeBudget> | null,
    aggregateResults: (any[] | undefined)[],
  ) {
    const budgetServiceMock: Partial<BudgetService> = {
      findByUserId: jest.fn().mockResolvedValue(budget),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        { provide: getModelToken(Transaction.name), useValue: mockTransactionModel(aggregateResults) },
        { provide: BudgetService, useValue: budgetServiceMock },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
  }

  // -------------------------------------------------------------------------
  // Scenario 1 — Basic Case
  // -------------------------------------------------------------------------
  it('Scenario 1: totalSpent=3000, remainingBudget=27000, correct daily', async () => {
    await buildService(makeBudget(30000), [
      [{ _id: null, total: 3000 }],
      [{ _id: null, total: 0 }],
    ]);

    const result = await service.getDashboard(TEST_USER_ID);

    expect(result.totalSpent).toBe(3000);
    expect(result.remainingBudget).toBe(27000);

    const now = new Date();
    const endOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59));
    const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const expectedDays = Math.max(1, Math.ceil((endOfMonth.getTime() - startOfToday.getTime()) / 86400000));
    expect(result.recommendedDailySpend).toBeCloseTo(27000 / expectedDays, 2);
  });

  // -------------------------------------------------------------------------
  // Scenario 2 — Only Credit Transactions → totalSpent must be 0
  // -------------------------------------------------------------------------
  it('Scenario 2: credit-only transactions → totalSpent=0', async () => {
    await buildService(makeBudget(10000), [
      [],
      [],
    ]);

    const result = await service.getDashboard(TEST_USER_ID);

    expect(result.totalSpent).toBe(0);
    expect(result.remainingBudget).toBe(10000);
  });

  // -------------------------------------------------------------------------
  // Scenario 3 — Today's Spending
  // -------------------------------------------------------------------------
  it('Scenario 3: todaySpent = 500 + 300 = 800', async () => {
    await buildService(makeBudget(20000), [
      [{ _id: null, total: 800 }],
      [{ _id: null, total: 800 }],
    ]);

    const result = await service.getDashboard(TEST_USER_ID);

    expect(result.todaySpent).toBe(800);
  });

  // -------------------------------------------------------------------------
  // Scenario 4 — Overspending: recommended=800, todaySpent=1200 → OVERSPEND
  // -------------------------------------------------------------------------
  it('Scenario 4: todaySpent > recommendedDailySpend → OVERSPEND', async () => {
    const now = new Date();
    const endOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59));
    const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const daysRemaining = Math.max(1, Math.ceil((endOfMonth.getTime() - startOfToday.getTime()) / 86400000));

    const remaining = 800 * daysRemaining;
    const totalSpent = 5000;

    await buildService(makeBudget(remaining + totalSpent), [
      [{ _id: null, total: totalSpent }],
      [{ _id: null, total: 1200 }],
    ]);

    const result = await service.getDashboard(TEST_USER_ID);

    expect(result.recommendedDailySpend).toBeCloseTo(800, 1);
    expect(result.todaySpent).toBe(1200);
    expect(result.spendingStatus).toBe('OVERSPEND');
  });

  // -------------------------------------------------------------------------
  // Scenario 5 — Warning Zone: recommended=1000, todaySpent=850 → WARNING
  // -------------------------------------------------------------------------
  it('Scenario 5: todaySpent >= 0.8 * recommended → WARNING', async () => {
    const now = new Date();
    const endOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59));
    const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const daysRemaining = Math.max(1, Math.ceil((endOfMonth.getTime() - startOfToday.getTime()) / 86400000));

    const remaining = 1000 * daysRemaining;
    const totalSpent = 2000;

    await buildService(makeBudget(remaining + totalSpent), [
      [{ _id: null, total: totalSpent }],
      [{ _id: null, total: 850 }],
    ]);

    const result = await service.getDashboard(TEST_USER_ID);

    expect(result.recommendedDailySpend).toBeCloseTo(1000, 1);
    expect(result.todaySpent).toBe(850);
    expect(result.spendingStatus).toBe('WARNING');
  });

  // -------------------------------------------------------------------------
  // Scenario 6 — End of Month: daysRemaining clamped to 1 → daily = remaining
  // -------------------------------------------------------------------------
  it('Scenario 6: daysRemaining=0 → recommendedDailySpend = remainingBudget', async () => {
    const remaining = 5000;
    const totalSpent = 25000;
    const RealDate = global.Date;

    // Simulate being on the very last moment of the month
    const fakeNow = new Date(Date.UTC(
      new RealDate().getUTCFullYear(),
      new RealDate().getUTCMonth() + 1,
      0, 23, 59, 59,
    ));

    jest.spyOn(global, 'Date').mockImplementation((...args: any[]) => {
      if (args.length === 0) return fakeNow;
      // @ts-ignore
      return new RealDate(...args);
    });
    (global.Date as any).UTC = RealDate.UTC;

    try {
      await buildService(makeBudget(remaining + totalSpent), [
        [{ _id: null, total: totalSpent }],
        [{ _id: null, total: 0 }],
      ]);

      const result = await service.getDashboard(TEST_USER_ID);

      // daysRemaining = 0 → clamped to 1 → daily = remaining / 1 = remaining
      expect(result.recommendedDailySpend).toBeCloseTo(remaining, 1);
    } finally {
      jest.restoreAllMocks();
    }
  });

  // -------------------------------------------------------------------------
  // Scenario 7 — No Budget → NotFoundException
  // -------------------------------------------------------------------------
  it('Scenario 7: no budget → throws NotFoundException', async () => {
    await buildService(null, []);

    await expect(service.getDashboard(TEST_USER_ID)).rejects.toThrow(NotFoundException);
  });
});
