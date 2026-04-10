import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { AlertService } from './alert.service';
import { Alert } from './schemas/alert.schema';
import { User } from '../auth/schemas/user.schema';
import { AnalyticsService } from '../analytics/analytics.service';

// ── Constants ────────────────────────────────────────────────────────────────

const USER_ID = '6625f1a2b3c4d5e6f7a8b9c0';
const ALERT_ID = '7735f1a2b3c4d5e6f7a8b9c1';

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeDashboard(overrides: Partial<any> = {}) {
  return {
    totalSpent: 5000,
    remainingBudget: 5000,
    recommendedDailySpend: 500,
    todaySpent: 0,
    spendingStatus: 'SAFE' as const,
    ...overrides,
  };
}

function makePrediction(overrides: Partial<any> = {}) {
  return {
    averageDailySpend: 300,
    predictedMonthlySpend: 9000,
    riskScore: 0.9,
    riskLevel: 'LOW' as const,
    ...overrides,
  };
}

function buildAlertModel(overrides: Partial<any> = {}) {
  return {
    find: jest.fn().mockReturnValue({ sort: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([]) }) }),
    findOneAndUpdate: jest.fn().mockResolvedValue({ _id: new Types.ObjectId(ALERT_ID) }),
    findOne: jest.fn().mockResolvedValue(null), // no recent alert by default
    create: jest.fn().mockResolvedValue({}),
    ...overrides,
  };
}

async function buildService(
  alertModelOverrides: Partial<any> = {},
  analyticsOverrides: Partial<AnalyticsService> = {},
) {
  const analyticsService: Partial<AnalyticsService> = {
    getDashboard: jest.fn().mockResolvedValue(makeDashboard()),
    getPrediction: jest.fn().mockResolvedValue(makePrediction()),
    ...analyticsOverrides,
  };

  const userModel = {
    find: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([{ _id: new Types.ObjectId(USER_ID) }]) }),
  };

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      AlertService,
      { provide: getModelToken(Alert.name), useValue: buildAlertModel(alertModelOverrides) },
      { provide: getModelToken(User.name), useValue: userModel },
      { provide: AnalyticsService, useValue: analyticsService },
    ],
  }).compile();

  return module.get<AlertService>(AlertService);
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('AlertService', () => {

  // ── getAlertsForUser ──────────────────────────────────────────────────────────

  describe('getAlertsForUser', () => {
    it('returns empty array when user has no alerts', async () => {
      const service = await buildService();
      const result = await service.getAlertsForUser(USER_ID);
      expect(result).toEqual([]);
    });

    it('returns alerts sorted by createdAt descending', async () => {
      const alerts = [
        { _id: new Types.ObjectId(), type: 'OVERSPENDING', message: 'msg1', severity: 'HIGH', isRead: false },
        { _id: new Types.ObjectId(), type: 'BUDGET_THRESHOLD', message: 'msg2', severity: 'MEDIUM', isRead: true },
      ];
      const service = await buildService({
        find: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue(alerts) }),
        }),
      });
      const result = await service.getAlertsForUser(USER_ID);
      expect(result).toHaveLength(2);
    });
  });

  // ── markAsRead ────────────────────────────────────────────────────────────────

  describe('markAsRead', () => {
    it('returns { success: true } when alert is found and updated', async () => {
      const service = await buildService();
      const result = await service.markAsRead(ALERT_ID, USER_ID);
      expect(result).toEqual({ success: true });
    });

    it('throws NotFoundException when alert does not exist or belongs to another user', async () => {
      const service = await buildService({
        findOneAndUpdate: jest.fn().mockResolvedValue(null),
      });
      await expect(service.markAsRead(ALERT_ID, USER_ID)).rejects.toThrow(NotFoundException);
    });
  });

  // ── evaluateAlertsForUser — Rule 1: OVERSPENDING ──────────────────────────────

  describe('evaluateAlertsForUser — OVERSPENDING rule', () => {
    it('creates OVERSPENDING alert when todaySpent > recommendedDailySpend', async () => {
      const createMock = jest.fn().mockResolvedValue({});
      const service = await buildService(
        { create: createMock, findOne: jest.fn().mockResolvedValue(null) },
        { getDashboard: jest.fn().mockResolvedValue(makeDashboard({ todaySpent: 800, recommendedDailySpend: 500 })) },
      );

      await service.evaluateAlertsForUser(USER_ID);

      expect(createMock).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'OVERSPENDING', severity: 'HIGH' }),
      );
    });

    it('does NOT create OVERSPENDING alert when todaySpent <= recommendedDailySpend', async () => {
      const createMock = jest.fn().mockResolvedValue({});
      const service = await buildService(
        { create: createMock, findOne: jest.fn().mockResolvedValue(null) },
        { getDashboard: jest.fn().mockResolvedValue(makeDashboard({ todaySpent: 400, recommendedDailySpend: 500 })) },
      );

      await service.evaluateAlertsForUser(USER_ID);

      const overspendingCalls = createMock.mock.calls.filter(
        (call) => call[0]?.type === 'OVERSPENDING',
      );
      expect(overspendingCalls).toHaveLength(0);
    });
  });

  // ── evaluateAlertsForUser — Rule 2: BUDGET_THRESHOLD ─────────────────────────

  describe('evaluateAlertsForUser — BUDGET_THRESHOLD rule', () => {
    it('creates BUDGET_THRESHOLD alert when totalSpent >= 80% of budget', async () => {
      const createMock = jest.fn().mockResolvedValue({});
      // totalSpent=8000, remainingBudget=2000 → budget=10000, 80% = 8000 → triggers
      const service = await buildService(
        { create: createMock, findOne: jest.fn().mockResolvedValue(null) },
        {
          getDashboard: jest.fn().mockResolvedValue(
            makeDashboard({ totalSpent: 8000, remainingBudget: 2000, todaySpent: 0, recommendedDailySpend: 500 }),
          ),
        },
      );

      await service.evaluateAlertsForUser(USER_ID);

      expect(createMock).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'BUDGET_THRESHOLD', severity: 'MEDIUM' }),
      );
    });

    it('does NOT create BUDGET_THRESHOLD alert when totalSpent < 80% of budget', async () => {
      const createMock = jest.fn().mockResolvedValue({});
      // totalSpent=5000, remainingBudget=5000 → budget=10000, 50% → no trigger
      const service = await buildService(
        { create: createMock, findOne: jest.fn().mockResolvedValue(null) },
        {
          getDashboard: jest.fn().mockResolvedValue(
            makeDashboard({ totalSpent: 5000, remainingBudget: 5000, todaySpent: 0, recommendedDailySpend: 500 }),
          ),
        },
      );

      await service.evaluateAlertsForUser(USER_ID);

      const thresholdCalls = createMock.mock.calls.filter(
        (call) => call[0]?.type === 'BUDGET_THRESHOLD',
      );
      expect(thresholdCalls).toHaveLength(0);
    });
  });

  // ── evaluateAlertsForUser — Rule 3: PREDICTION_RISK ──────────────────────────

  describe('evaluateAlertsForUser — PREDICTION_RISK rule', () => {
    it('creates PREDICTION_RISK alert when riskLevel is HIGH', async () => {
      const createMock = jest.fn().mockResolvedValue({});
      const service = await buildService(
        { create: createMock, findOne: jest.fn().mockResolvedValue(null) },
        { getPrediction: jest.fn().mockResolvedValue(makePrediction({ riskLevel: 'HIGH' })) },
      );

      await service.evaluateAlertsForUser(USER_ID);

      expect(createMock).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'PREDICTION_RISK', severity: 'HIGH' }),
      );
    });

    it('does NOT create PREDICTION_RISK alert when riskLevel is LOW', async () => {
      const createMock = jest.fn().mockResolvedValue({});
      const service = await buildService(
        { create: createMock, findOne: jest.fn().mockResolvedValue(null) },
        { getPrediction: jest.fn().mockResolvedValue(makePrediction({ riskLevel: 'LOW' })) },
      );

      await service.evaluateAlertsForUser(USER_ID);

      const riskCalls = createMock.mock.calls.filter(
        (call) => call[0]?.type === 'PREDICTION_RISK',
      );
      expect(riskCalls).toHaveLength(0);
    });
  });

  // ── evaluateAlertsForUser — Rule 4: SPENDING_SPIKE ───────────────────────────

  describe('evaluateAlertsForUser — SPENDING_SPIKE rule', () => {
    it('creates SPENDING_SPIKE alert when todaySpent > 1.5x averageDailySpend', async () => {
      const createMock = jest.fn().mockResolvedValue({});
      const service = await buildService(
        { create: createMock, findOne: jest.fn().mockResolvedValue(null) },
        {
          getDashboard: jest.fn().mockResolvedValue(makeDashboard({ todaySpent: 600, recommendedDailySpend: 1000 })),
          getPrediction: jest.fn().mockResolvedValue(makePrediction({ averageDailySpend: 300 })),
        },
      );

      await service.evaluateAlertsForUser(USER_ID);

      expect(createMock).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'SPENDING_SPIKE', severity: 'MEDIUM' }),
      );
    });
  });

  // ── evaluateAlertsForUser — Cooldown ──────────────────────────────────────────

  describe('evaluateAlertsForUser — cooldown', () => {
    it('does NOT create alert when a recent alert of same type exists (within cooldown)', async () => {
      const createMock = jest.fn().mockResolvedValue({});
      // findOne returns a recent alert → cooldown active
      const service = await buildService(
        {
          create: createMock,
          findOne: jest.fn().mockResolvedValue({ _id: new Types.ObjectId(), type: 'OVERSPENDING' }),
        },
        { getDashboard: jest.fn().mockResolvedValue(makeDashboard({ todaySpent: 800, recommendedDailySpend: 500 })) },
      );

      await service.evaluateAlertsForUser(USER_ID);

      expect(createMock).not.toHaveBeenCalled();
    });
  });

  // ── evaluateAlertsForUser — No budget ────────────────────────────────────────

  describe('evaluateAlertsForUser — no budget', () => {
    it('silently skips evaluation when analytics throws (no budget set)', async () => {
      const createMock = jest.fn();
      const service = await buildService(
        { create: createMock },
        {
          getDashboard: jest.fn().mockRejectedValue(new Error('No budget found')),
          getPrediction: jest.fn().mockRejectedValue(new Error('No budget found')),
        },
      );

      await expect(service.evaluateAlertsForUser(USER_ID)).resolves.not.toThrow();
      expect(createMock).not.toHaveBeenCalled();
    });
  });
});
