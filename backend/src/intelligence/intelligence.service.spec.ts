import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { IntelligenceService } from './intelligence.service';
import { AnalyticsService } from '../analytics/analytics.service';
import { Transaction } from '../transactions/schemas/transaction.schema';

// ── Constants ────────────────────────────────────────────────────────────────

const USER_ID = '6625f1a2b3c4d5e6f7a8b9c0';

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeTx(amount: number, daysAgo = 0) {
  const ts = Date.now() - daysAgo * 86400000;
  return { _id: new Types.ObjectId(), userId: new Types.ObjectId(USER_ID), amount, type: 'debit', timestamp: ts };
}

function makeCategoryBreakdown(topCategory: string, topAmount: number, totalSpent: number) {
  return {
    totalSpent,
    categoryBreakdown: [
      { category: topCategory, amount: topAmount, percentage: (topAmount / totalSpent) * 100 },
    ],
    topCategories: [{ category: topCategory, amount: topAmount }],
  };
}

function makeDashboard(remainingBudget = 5000) {
  return {
    totalSpent: 5000,
    remainingBudget,
    recommendedDailySpend: 500,
    todaySpent: 300,
    spendingStatus: 'SAFE' as const,
  };
}

function makePrediction(predictedMonthlySpend = 8000) {
  return {
    averageDailySpend: 300,
    predictedMonthlySpend,
    riskScore: 0.8,
    riskLevel: 'LOW' as const,
  };
}

async function buildService(
  last7Txns: any[] = [],
  prev7Txns: any[] = [],
  analyticsOverrides: Partial<AnalyticsService> = {},
) {
  let callCount = 0;
  const transactionModel = {
    find: jest.fn().mockImplementation(() => ({
      lean: jest.fn().mockResolvedValue(callCount++ === 0 ? last7Txns : prev7Txns),
    })),
  };

  const analyticsService: Partial<AnalyticsService> = {
    getCategoryBreakdown: jest.fn().mockResolvedValue(makeCategoryBreakdown('Food', 2000, 5000)),
    getPrediction: jest.fn().mockResolvedValue(makePrediction()),
    getDashboard: jest.fn().mockResolvedValue(makeDashboard()),
    ...analyticsOverrides,
  };

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      IntelligenceService,
      { provide: getModelToken(Transaction.name), useValue: transactionModel },
      { provide: AnalyticsService, useValue: analyticsService },
    ],
  }).compile();

  return module.get<IntelligenceService>(IntelligenceService);
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('IntelligenceService', () => {

  // ── Always includes WEEKLY_SUMMARY ───────────────────────────────────────────

  it('always includes a WEEKLY_SUMMARY insight', async () => {
    const service = await buildService();
    const insights = await service.getInsights(USER_ID);
    const summary = insights.find((i) => i.type === 'WEEKLY_SUMMARY');
    expect(summary).toBeDefined();
    expect(summary?.priority).toBe('LOW');
  });

  // ── TREND insight ─────────────────────────────────────────────────────────────

  describe('TREND insight', () => {
    it('generates TREND insight when last 7 days avg > 1.2x previous 7 days avg', async () => {
      // prev7: 7 txns × 100 = 700 total, avg = 100
      // last7: 7 txns × 200 = 1400 total, avg = 200 → 200 > 100 * 1.2 → triggers
      const last7 = Array.from({ length: 7 }, (_, i) => makeTx(200, i));
      const prev7 = Array.from({ length: 7 }, (_, i) => makeTx(100, i + 7));

      const service = await buildService(last7, prev7);
      const insights = await service.getInsights(USER_ID);

      const trend = insights.find((i) => i.type === 'TREND');
      expect(trend).toBeDefined();
      expect(trend?.priority).toBe('MEDIUM');
    });

    it('does NOT generate TREND insight when spending is stable', async () => {
      const last7 = Array.from({ length: 7 }, (_, i) => makeTx(100, i));
      const prev7 = Array.from({ length: 7 }, (_, i) => makeTx(100, i + 7));

      const service = await buildService(last7, prev7);
      const insights = await service.getInsights(USER_ID);

      const trend = insights.find((i) => i.type === 'TREND');
      expect(trend).toBeUndefined();
    });

    it('does NOT generate TREND insight when prev7 avg is 0 (no prior data)', async () => {
      const last7 = Array.from({ length: 7 }, (_, i) => makeTx(500, i));
      const service = await buildService(last7, []); // no prev7 transactions
      const insights = await service.getInsights(USER_ID);

      const trend = insights.find((i) => i.type === 'TREND');
      expect(trend).toBeUndefined();
    });
  });

  // ── CATEGORY_OVERSPEND insight ────────────────────────────────────────────────

  describe('CATEGORY_OVERSPEND insight', () => {
    it('generates CATEGORY_OVERSPEND when top category > 40% of total', async () => {
      // topAmount=2500, totalSpent=5000 → 50% > 40% → triggers
      const service = await buildService([], [], {
        getCategoryBreakdown: jest.fn().mockResolvedValue(makeCategoryBreakdown('Food', 2500, 5000)),
      });
      const insights = await service.getInsights(USER_ID);

      const overspend = insights.find((i) => i.type === 'CATEGORY_OVERSPEND');
      expect(overspend).toBeDefined();
      expect(overspend?.priority).toBe('HIGH');
      expect(overspend?.message).toContain('Food');
    });

    it('does NOT generate CATEGORY_OVERSPEND when top category <= 40% of total', async () => {
      // topAmount=1500, totalSpent=5000 → 30% ≤ 40% → no trigger
      const service = await buildService([], [], {
        getCategoryBreakdown: jest.fn().mockResolvedValue(makeCategoryBreakdown('Food', 1500, 5000)),
      });
      const insights = await service.getInsights(USER_ID);

      const overspend = insights.find((i) => i.type === 'CATEGORY_OVERSPEND');
      expect(overspend).toBeUndefined();
    });

    it('does NOT generate CATEGORY_OVERSPEND when totalSpent is 0', async () => {
      const service = await buildService([], [], {
        getCategoryBreakdown: jest.fn().mockResolvedValue({ totalSpent: 0, categoryBreakdown: [], topCategories: [] }),
      });
      const insights = await service.getInsights(USER_ID);

      const overspend = insights.find((i) => i.type === 'CATEGORY_OVERSPEND');
      expect(overspend).toBeUndefined();
    });
  });

  // ── ANOMALY insight ───────────────────────────────────────────────────────────

  describe('ANOMALY insight', () => {
    it('generates ANOMALY when a single transaction exceeds 2x average daily spend', async () => {
      // 6 txns × 100 + 1 txn × 1000 → total=1600, avg=1600/7≈228 → 1000 > 228*2=456 → triggers
      const last7 = [
        ...Array.from({ length: 6 }, (_, i) => makeTx(100, i)),
        makeTx(1000, 0),
      ];

      const service = await buildService(last7, []);
      const insights = await service.getInsights(USER_ID);

      const anomaly = insights.find((i) => i.type === 'ANOMALY');
      expect(anomaly).toBeDefined();
      expect(anomaly?.priority).toBe('HIGH');
    });

    it('does NOT generate ANOMALY when all transactions are within normal range', async () => {
      const last7 = Array.from({ length: 7 }, (_, i) => makeTx(200, i));

      const service = await buildService(last7, []);
      const insights = await service.getInsights(USER_ID);

      const anomaly = insights.find((i) => i.type === 'ANOMALY');
      expect(anomaly).toBeUndefined();
    });

    it('generates at most one ANOMALY insight even with multiple anomalous transactions', async () => {
      // 6 txns × 50 + 1 txn × 5000 → total=5300, avg=5300/7≈757 → 5000 > 757*2=1514 → triggers
      // All 7 are "anomalous" relative to avg, but service breaks after first → only 1 ANOMALY
      const last7 = [
        ...Array.from({ length: 6 }, (_, i) => makeTx(50, i + 1)),
        makeTx(5000, 0),
      ];

      const service = await buildService(last7, []);
      const insights = await service.getInsights(USER_ID);

      const anomalies = insights.filter((i) => i.type === 'ANOMALY');
      expect(anomalies).toHaveLength(1);
    });
  });

  // ── SAVINGS_SUGGESTION insight ────────────────────────────────────────────────

  describe('SAVINGS_SUGGESTION insight', () => {
    it('generates SAVINGS_SUGGESTION when predicted spend > remaining budget', async () => {
      // predictedMonthlySpend=12000 > remainingBudget=5000 → triggers
      const service = await buildService([], [], {
        getPrediction: jest.fn().mockResolvedValue(makePrediction(12000)),
        getDashboard: jest.fn().mockResolvedValue(makeDashboard(5000)),
      });
      const insights = await service.getInsights(USER_ID);

      const suggestion = insights.find((i) => i.type === 'SAVINGS_SUGGESTION');
      expect(suggestion).toBeDefined();
      expect(suggestion?.priority).toBe('MEDIUM');
      expect(suggestion?.message).toContain('₹');
    });

    it('does NOT generate SAVINGS_SUGGESTION when predicted spend <= remaining budget', async () => {
      // predictedMonthlySpend=3000 <= remainingBudget=5000 → no trigger
      const service = await buildService([], [], {
        getPrediction: jest.fn().mockResolvedValue(makePrediction(3000)),
        getDashboard: jest.fn().mockResolvedValue(makeDashboard(5000)),
      });
      const insights = await service.getInsights(USER_ID);

      const suggestion = insights.find((i) => i.type === 'SAVINGS_SUGGESTION');
      expect(suggestion).toBeUndefined();
    });

    it('skips SAVINGS_SUGGESTION gracefully when analytics throws (no budget)', async () => {
      const service = await buildService([], [], {
        getPrediction: jest.fn().mockRejectedValue(new Error('No budget')),
        getDashboard: jest.fn().mockRejectedValue(new Error('No budget')),
      });

      await expect(service.getInsights(USER_ID)).resolves.not.toThrow();
    });
  });

  // ── Return shape ──────────────────────────────────────────────────────────────

  it('every insight has type, message, and priority fields', async () => {
    const service = await buildService();
    const insights = await service.getInsights(USER_ID);

    for (const insight of insights) {
      expect(insight).toHaveProperty('type');
      expect(insight).toHaveProperty('message');
      expect(insight).toHaveProperty('priority');
      expect(['LOW', 'MEDIUM', 'HIGH']).toContain(insight.priority);
    }
  });
});
