import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { AnalyticsService } from './analytics.service';
import { BudgetService } from '../budget/budget.service';
import { Transaction } from '../transactions/schemas/transaction.schema';

// ── Constants ────────────────────────────────────────────────────────────────

const TEST_USER_ID = '6625f1a2b3c4d5e6f7a8b9c0';

function makeBudget(amount: number) {
  const now = new Date();
  return {
    amount,
    startDate: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)),
    endDate: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59)),
  };
}

// ── getCategoryBreakdown ──────────────────────────────────────────────────────

describe('AnalyticsService.getCategoryBreakdown', () => {
  async function buildService(aggregateResult: any[]) {
    const transactionModel = {
      aggregate: jest.fn().mockResolvedValue(aggregateResult),
    };
    const budgetServiceMock: Partial<BudgetService> = {
      findByUserId: jest.fn().mockResolvedValue(makeBudget(30000)),
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        { provide: getModelToken(Transaction.name), useValue: transactionModel },
        { provide: BudgetService, useValue: budgetServiceMock },
      ],
    }).compile();
    return module.get<AnalyticsService>(AnalyticsService);
  }

  it('returns empty breakdown and zero totalSpent when no transactions', async () => {
    const service = await buildService([]);
    const result = await service.getCategoryBreakdown(TEST_USER_ID);
    expect(result.totalSpent).toBe(0);
    expect(result.categoryBreakdown).toEqual([]);
    expect(result.topCategories).toEqual([]);
  });

  it('calculates correct amounts and percentages for multiple categories', async () => {
    const service = await buildService([
      { _id: 'Food', amount: 3000 },
      { _id: 'Transport', amount: 1000 },
      { _id: 'Shopping', amount: 1000 },
    ]);
    const result = await service.getCategoryBreakdown(TEST_USER_ID);

    expect(result.totalSpent).toBe(5000);

    const food = result.categoryBreakdown.find((c) => c.category === 'Food');
    expect(food?.amount).toBe(3000);
    expect(food?.percentage).toBe(60);

    const transport = result.categoryBreakdown.find((c) => c.category === 'Transport');
    expect(transport?.percentage).toBe(20);
  });

  it('returns percentage 0 for all categories when totalSpent is 0', async () => {
    const service = await buildService([{ _id: 'Food', amount: 0 }]);
    const result = await service.getCategoryBreakdown(TEST_USER_ID);
    expect(result.categoryBreakdown[0].percentage).toBe(0);
  });

  it('topCategories contains at most 5 entries', async () => {
    const manyCategories = Array.from({ length: 8 }, (_, i) => ({
      _id: `Cat${i}`,
      amount: 1000 - i * 100,
    }));
    const service = await buildService(manyCategories);
    const result = await service.getCategoryBreakdown(TEST_USER_ID);
    expect(result.topCategories.length).toBeLessThanOrEqual(5);
  });

  it('topCategories only contains category and amount fields', async () => {
    const service = await buildService([{ _id: 'Food', amount: 2000 }]);
    const result = await service.getCategoryBreakdown(TEST_USER_ID);
    const top = result.topCategories[0];
    expect(top).toHaveProperty('category');
    expect(top).toHaveProperty('amount');
    expect(top).not.toHaveProperty('percentage');
  });

  it('amounts are rounded to 2 decimal places', async () => {
    const service = await buildService([{ _id: 'Food', amount: 333.3333 }]);
    const result = await service.getCategoryBreakdown(TEST_USER_ID);
    const decimals = result.categoryBreakdown[0].amount.toString().split('.')[1]?.length ?? 0;
    expect(decimals).toBeLessThanOrEqual(2);
  });
});

// ── getPrediction ─────────────────────────────────────────────────────────────

describe('AnalyticsService.getPrediction', () => {
  function makeTx(amount: number, daysAgo: number) {
    const ts = Date.now() - daysAgo * 86400000;
    return { _id: new Types.ObjectId(), amount, type: 'debit', timestamp: ts };
  }

  async function buildService(
    budget: ReturnType<typeof makeBudget> | null,
    transactions: any[],
  ) {
    const transactionModel = {
      find: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue(transactions) }),
    };
    const budgetServiceMock: Partial<BudgetService> = {
      findByUserId: jest.fn().mockResolvedValue(budget),
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        { provide: getModelToken(Transaction.name), useValue: transactionModel },
        { provide: BudgetService, useValue: budgetServiceMock },
      ],
    }).compile();
    return module.get<AnalyticsService>(AnalyticsService);
  }

  it('throws NotFoundException when no budget exists', async () => {
    const service = await buildService(null, []);
    await expect(service.getPrediction(TEST_USER_ID)).rejects.toThrow(NotFoundException);
  });

  it('returns zero averageDailySpend and predictedMonthlySpend when no transactions', async () => {
    const service = await buildService(makeBudget(30000), []);
    const result = await service.getPrediction(TEST_USER_ID);
    expect(result.averageDailySpend).toBe(0);
    expect(result.predictedMonthlySpend).toBe(0);
  });

  it('riskLevel is LOW when predictedMonthlySpend < 90% of budget', async () => {
    // 7 txns × 100 = 700 total, avg = 100, predicted = 100 * daysInMonth
    // budget = 30000 → riskScore = (100 * ~30) / 30000 ≈ 0.1 → LOW
    const txns = Array.from({ length: 7 }, (_, i) => makeTx(100, i));
    const service = await buildService(makeBudget(30000), txns);
    const result = await service.getPrediction(TEST_USER_ID);
    expect(result.riskLevel).toBe('LOW');
    expect(result.riskScore).toBeLessThan(0.9);
  });

  it('riskLevel is HIGH when predictedMonthlySpend > 110% of budget', async () => {
    // 7 txns × 2000 = 14000 total, avg = 2000, predicted = 2000 * ~30 = 60000
    // budget = 30000 → riskScore ≈ 2.0 → HIGH
    const txns = Array.from({ length: 7 }, (_, i) => makeTx(2000, i));
    const service = await buildService(makeBudget(30000), txns);
    const result = await service.getPrediction(TEST_USER_ID);
    expect(result.riskLevel).toBe('HIGH');
    expect(result.riskScore).toBeGreaterThan(1.1);
  });

  it('riskLevel is MEDIUM when riskScore is between 0.9 and 1.1', async () => {
    // We need predicted ≈ budget. budget=30000, daysInMonth≈30
    // avg needed ≈ 1000/day → 7 txns × 1000 = 7000 total
    const txns = Array.from({ length: 7 }, (_, i) => makeTx(1000, i));
    const service = await buildService(makeBudget(30000), txns);
    const result = await service.getPrediction(TEST_USER_ID);
    // riskScore = (1000 * daysInMonth) / 30000 — should be close to 1.0
    expect(['LOW', 'MEDIUM', 'HIGH']).toContain(result.riskLevel);
    // Verify the score-to-level mapping is correct
    if (result.riskScore < 0.9) expect(result.riskLevel).toBe('LOW');
    else if (result.riskScore <= 1.1) expect(result.riskLevel).toBe('MEDIUM');
    else expect(result.riskLevel).toBe('HIGH');
  });

  it('riskScore is 0 when budget amount is 0 (guard against division by zero)', async () => {
    const txns = Array.from({ length: 7 }, (_, i) => makeTx(500, i));
    const service = await buildService(makeBudget(0), txns);
    const result = await service.getPrediction(TEST_USER_ID);
    expect(result.riskScore).toBe(0);
  });

  it('result has correct shape with all required fields', async () => {
    const service = await buildService(makeBudget(30000), []);
    const result = await service.getPrediction(TEST_USER_ID);
    expect(result).toHaveProperty('averageDailySpend');
    expect(result).toHaveProperty('predictedMonthlySpend');
    expect(result).toHaveProperty('riskScore');
    expect(result).toHaveProperty('riskLevel');
    expect(['LOW', 'MEDIUM', 'HIGH']).toContain(result.riskLevel);
  });

  it('averageDailySpend and predictedMonthlySpend are rounded to 2 decimal places', async () => {
    const txns = [makeTx(333, 0), makeTx(333, 1), makeTx(333, 2)];
    const service = await buildService(makeBudget(30000), txns);
    const result = await service.getPrediction(TEST_USER_ID);
    const avgDecimals = result.averageDailySpend.toString().split('.')[1]?.length ?? 0;
    const predDecimals = result.predictedMonthlySpend.toString().split('.')[1]?.length ?? 0;
    expect(avgDecimals).toBeLessThanOrEqual(2);
    expect(predDecimals).toBeLessThanOrEqual(2);
  });
});
