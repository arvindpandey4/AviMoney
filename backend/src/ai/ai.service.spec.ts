import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { AiService } from './ai.service';
import { AnalyticsService } from '../analytics/analytics.service';
import { BudgetService } from '../budget/budget.service';

// ── Constants ────────────────────────────────────────────────────────────────

const USER_ID = '6625f1a2b3c4d5e6f7a8b9c0';

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeDashboard() {
  return {
    totalSpent: 5000,
    remainingBudget: 25000,
    recommendedDailySpend: 833,
    todaySpent: 400,
    spendingStatus: 'SAFE' as const,
  };
}

function makePrediction() {
  return {
    averageDailySpend: 400,
    predictedMonthlySpend: 12000,
    riskScore: 0.4,
    riskLevel: 'LOW' as const,
  };
}

function makeCategoryData() {
  return {
    totalSpent: 5000,
    categoryBreakdown: [
      { category: 'Food', amount: 2000, percentage: 40 },
      { category: 'Transport', amount: 1500, percentage: 30 },
    ],
    topCategories: [
      { category: 'Food', amount: 2000 },
      { category: 'Transport', amount: 1500 },
    ],
  };
}

function makeBudgetEntity(amount = 30000) {
  return { amount };
}

function makeGroqResponse(content: string) {
  return {
    ok: true,
    json: jest.fn().mockResolvedValue({
      choices: [{ message: { content } }],
    }),
  };
}

async function buildService(overrides: {
  apiKey?: string | undefined;
  budgetEntity?: any;
  fetchImpl?: jest.Mock;
  analyticsOverrides?: Partial<AnalyticsService>;
} = {}) {
  const {
    apiKey = 'test-api-key',
    budgetEntity = makeBudgetEntity(),
    fetchImpl,
    analyticsOverrides = {},
  } = overrides;

  const configService: Partial<ConfigService> = {
    get: jest.fn().mockImplementation((key: string) => {
      if (key === 'GROQ_API_KEY') return apiKey;
      if (key === 'GROQ_MODEL') return 'llama3-8b-8192';
      return undefined;
    }),
  };

  const analyticsService: Partial<AnalyticsService> = {
    getDashboard: jest.fn().mockResolvedValue(makeDashboard()),
    getPrediction: jest.fn().mockResolvedValue(makePrediction()),
    getCategoryBreakdown: jest.fn().mockResolvedValue(makeCategoryData()),
    ...analyticsOverrides,
  };

  const budgetService: Partial<BudgetService> = {
    findByUserId: jest.fn().mockResolvedValue(budgetEntity),
  };

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      AiService,
      { provide: ConfigService, useValue: configService },
      { provide: AnalyticsService, useValue: analyticsService },
      { provide: BudgetService, useValue: budgetService },
    ],
  }).compile();

  const service = module.get<AiService>(AiService);

  // Inject fetch mock if provided
  if (fetchImpl) {
    (global as any).fetch = fetchImpl;
  }

  return service;
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('AiService', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    // Reset global fetch after each test
    (global as any).fetch = undefined;
  });

  // ── Missing API key ───────────────────────────────────────────────────────────

  describe('missing GROQ_API_KEY', () => {
    it('returns fallback message when GROQ_API_KEY is not configured', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AiService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockReturnValue(undefined), // no key for any config
            },
          },
          {
            provide: AnalyticsService,
            useValue: {
              getDashboard: jest.fn().mockResolvedValue(makeDashboard()),
              getPrediction: jest.fn().mockResolvedValue(makePrediction()),
              getCategoryBreakdown: jest.fn().mockResolvedValue(makeCategoryData()),
            },
          },
          {
            provide: BudgetService,
            useValue: { findByUserId: jest.fn().mockResolvedValue(makeBudgetEntity()) },
          },
        ],
      }).compile();

      const service = module.get<AiService>(AiService);
      const result = await service.getInsight(USER_ID);
      expect(result.insight).toBe('AI service not configured.');
    });
  });

  // ── No budget ─────────────────────────────────────────────────────────────────

  describe('no budget set', () => {
    it('returns budget prompt message when user has no budget', async () => {
      const service = await buildService({ budgetEntity: null });
      const result = await service.getInsight(USER_ID);
      expect(result.insight).toBe('Please set a monthly budget to receive insights.');
    });
  });

  // ── Successful Groq response ──────────────────────────────────────────────────

  describe('successful Groq API call', () => {
    it('returns the insight string from Groq response', async () => {
      const fetchMock = jest.fn().mockResolvedValue(makeGroqResponse('Spend less on Food.'));
      const service = await buildService({ fetchImpl: fetchMock });
      const result = await service.getInsight(USER_ID);
      expect(result.insight).toBe('Spend less on Food.');
    });

    it('calls Groq API with POST method and correct Authorization header', async () => {
      const fetchMock = jest.fn().mockResolvedValue(makeGroqResponse('Good job.'));
      const service = await buildService({ fetchImpl: fetchMock });
      await service.getInsight(USER_ID);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, options] = fetchMock.mock.calls[0];
      expect(url).toContain('groq.com');
      expect(options.method).toBe('POST');
      expect(options.headers.Authorization).toBe('Bearer test-api-key');
    });

    it('includes financial data in the request body', async () => {
      const fetchMock = jest.fn().mockResolvedValue(makeGroqResponse('Advice here.'));
      const service = await buildService({ fetchImpl: fetchMock });
      await service.getInsight(USER_ID);

      const body = JSON.parse(fetchMock.mock.calls[0][1].body);
      expect(body).toHaveProperty('model', 'llama3-8b-8192');
      expect(body).toHaveProperty('messages');
      expect(body.messages).toHaveLength(2);
      expect(body.messages[0].role).toBe('system');
      expect(body.messages[1].role).toBe('user');
    });
  });

  // ── Caching ───────────────────────────────────────────────────────────────────

  describe('response caching', () => {
    it('returns cached result on second call with same financial fingerprint', async () => {
      const fetchMock = jest.fn().mockResolvedValue(makeGroqResponse('Cached insight.'));
      const service = await buildService({ fetchImpl: fetchMock });

      const first = await service.getInsight(USER_ID);
      const second = await service.getInsight(USER_ID);

      expect(first.insight).toBe('Cached insight.');
      expect(second.insight).toBe('Cached insight.');
      // Groq should only be called once — second call hits cache
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });

  // ── Groq API failure ──────────────────────────────────────────────────────────

  describe('Groq API failure', () => {
    it('returns fallback message when Groq returns non-OK status', async () => {
      const fetchMock = jest.fn().mockResolvedValue({ ok: false, status: 500 });
      const service = await buildService({ fetchImpl: fetchMock });
      const result = await service.getInsight(USER_ID);
      expect(result.insight).toContain('Unable to generate insight');
    });

    it('returns fallback message when fetch throws (network error)', async () => {
      const fetchMock = jest.fn().mockRejectedValue(new Error('Network error'));
      const service = await buildService({ fetchImpl: fetchMock });
      const result = await service.getInsight(USER_ID);
      expect(result.insight).toContain('Unable to generate insight');
    });

    it('returns fallback message when Groq response has no choices', async () => {
      const fetchMock = jest.fn().mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({ choices: [] }),
      });
      const service = await buildService({ fetchImpl: fetchMock });
      const result = await service.getInsight(USER_ID);
      expect(result.insight).toBe('Unable to generate insight at this time.');
    });

    it('returns fallback message when Groq response content is empty string', async () => {
      const fetchMock = jest.fn().mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({
          choices: [{ message: { content: '' } }],
        }),
      });
      const service = await buildService({ fetchImpl: fetchMock });
      const result = await service.getInsight(USER_ID);
      expect(result.insight).toBe('Unable to generate insight at this time.');
    });
  });

  // ── Return shape ──────────────────────────────────────────────────────────────

  it('always returns an object with an insight string field', async () => {
    const fetchMock = jest.fn().mockResolvedValue(makeGroqResponse('Some advice.'));
    const service = await buildService({ fetchImpl: fetchMock });
    const result = await service.getInsight(USER_ID);
    expect(result).toHaveProperty('insight');
    expect(typeof result.insight).toBe('string');
    expect(result.insight.length).toBeGreaterThan(0);
  });
});
