import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { DataQualityService } from './data-quality.service';
import { MerchantMapping } from './schemas/merchant-mapping.schema';

// ── Seed data (mirrors the service's SEED_MAPPINGS) ──────────────────────────

const MOCK_MAPPINGS = [
  { rawPatterns: ['AMAZON', 'AMZN', 'AMAZON PAY'], normalizedName: 'AMAZON', category: 'Shopping' },
  { rawPatterns: ['SWIGGY'], normalizedName: 'SWIGGY', category: 'Food' },
  { rawPatterns: ['ZOMATO'], normalizedName: 'ZOMATO', category: 'Food' },
  { rawPatterns: ['UBER', 'UBER*'], normalizedName: 'UBER', category: 'Transport' },
  { rawPatterns: ['NETFLIX'], normalizedName: 'NETFLIX', category: 'Entertainment' },
  { rawPatterns: ['BIGBASKET', 'BIG BASKET'], normalizedName: 'BIGBASKET', category: 'Groceries' },
  { rawPatterns: ['FLIPKART', 'FK'], normalizedName: 'FLIPKART', category: 'Shopping' },
  { rawPatterns: ['IRCTC'], normalizedName: 'IRCTC', category: 'Travel' },
  { rawPatterns: ['PHONEPE', 'PHONE PE'], normalizedName: 'PHONEPE', category: 'Transfer' },
  { rawPatterns: ['GPAY', 'GOOGLE PAY'], normalizedName: 'GOOGLE PAY', category: 'Transfer' },
];

function buildMockModel() {
  return {
    countDocuments: jest.fn().mockResolvedValue(MOCK_MAPPINGS.length),
    insertMany: jest.fn().mockResolvedValue([]),
    find: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(MOCK_MAPPINGS) }),
  };
}

async function buildService() {
  const module: TestingModule = await Test.createTestingModule({
    providers: [
      DataQualityService,
      { provide: getModelToken(MerchantMapping.name), useValue: buildMockModel() },
    ],
  }).compile();

  const service = module.get<DataQualityService>(DataQualityService);
  // Manually trigger onModuleInit to load mappings
  await service.onModuleInit();
  return service;
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('DataQualityService', () => {

  // ── Known merchant matching ───────────────────────────────────────────────────

  describe('normalize — known merchants', () => {
    it('normalises "swiggy" to SWIGGY with category Food', async () => {
      const service = await buildService();
      const result = service.normalize('swiggy');
      expect(result.merchant).toBe('SWIGGY');
      expect(result.category).toBe('Food');
      expect(result.rawMerchant).toBe('swiggy');
    });

    it('normalises "AMAZON PAY" to AMAZON with category Shopping', async () => {
      const service = await buildService();
      const result = service.normalize('AMAZON PAY');
      expect(result.merchant).toBe('AMAZON');
      expect(result.category).toBe('Shopping');
    });

    it('normalises "amzn" (case-insensitive) to AMAZON', async () => {
      const service = await buildService();
      const result = service.normalize('amzn');
      expect(result.merchant).toBe('AMAZON');
    });

    it('normalises "UBER*EATS" to UBER with category Transport', async () => {
      const service = await buildService();
      const result = service.normalize('UBER*EATS');
      expect(result.merchant).toBe('UBER');
      expect(result.category).toBe('Transport');
    });

    it('normalises "Netflix" to NETFLIX with category Entertainment', async () => {
      const service = await buildService();
      const result = service.normalize('Netflix');
      expect(result.merchant).toBe('NETFLIX');
      expect(result.category).toBe('Entertainment');
    });

    it('normalises "IRCTC BOOKING" to IRCTC with category Travel', async () => {
      const service = await buildService();
      const result = service.normalize('IRCTC BOOKING');
      expect(result.merchant).toBe('IRCTC');
      expect(result.category).toBe('Travel');
    });

    it('normalises "GOOGLE PAY" to GOOGLE PAY with category Transfer', async () => {
      const service = await buildService();
      const result = service.normalize('GOOGLE PAY');
      expect(result.merchant).toBe('GOOGLE PAY');
      expect(result.category).toBe('Transfer');
    });
  });

  // ── Unknown merchant fallback ─────────────────────────────────────────────────

  describe('normalize — unknown merchants', () => {
    it('returns cleaned uppercase merchant and "uncategorized" for unknown input', async () => {
      const service = await buildService();
      const result = service.normalize('some random shop');
      expect(result.merchant).toBe('SOME RANDOM SHOP');
      expect(result.category).toBe('uncategorized');
    });

    it('preserves rawMerchant exactly as passed', async () => {
      const service = await buildService();
      const raw = 'My Local Kirana Store';
      const result = service.normalize(raw);
      expect(result.rawMerchant).toBe(raw);
    });

    it('strips special characters from unknown merchant', async () => {
      const service = await buildService();
      const result = service.normalize('shop@123!');
      expect(result.merchant).toBe('SHOP 123');
      expect(result.category).toBe('uncategorized');
    });

    it('handles empty string without throwing', async () => {
      const service = await buildService();
      expect(() => service.normalize('')).not.toThrow();
    });
  });

  // ── Seeding behaviour ─────────────────────────────────────────────────────────

  describe('onModuleInit seeding', () => {
    it('does NOT call insertMany when mappings already exist', async () => {
      const mockModel = buildMockModel();
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          DataQualityService,
          { provide: getModelToken(MerchantMapping.name), useValue: mockModel },
        ],
      }).compile();

      const service = module.get<DataQualityService>(DataQualityService);
      await service.onModuleInit();

      expect(mockModel.insertMany).not.toHaveBeenCalled();
    });

    it('calls insertMany when collection is empty', async () => {
      const mockModel = {
        ...buildMockModel(),
        countDocuments: jest.fn().mockResolvedValue(0),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          DataQualityService,
          { provide: getModelToken(MerchantMapping.name), useValue: mockModel },
        ],
      }).compile();

      const service = module.get<DataQualityService>(DataQualityService);
      await service.onModuleInit();

      expect(mockModel.insertMany).toHaveBeenCalledTimes(1);
    });
  });
});
