import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  MerchantMapping,
  MerchantMappingDocument,
} from './schemas/merchant-mapping.schema';

export interface NormalizationResult {
  merchant: string;
  rawMerchant: string;
  category: string;
}

// Seed rules — loaded into Mongo on first boot if collection is empty
const SEED_MAPPINGS = [
  { rawPatterns: ['AMAZON', 'AMZN', 'AMAZON PAY'], normalizedName: 'AMAZON', category: 'Shopping' },
  { rawPatterns: ['SWIGGY'], normalizedName: 'SWIGGY', category: 'Food' },
  { rawPatterns: ['ZOMATO'], normalizedName: 'ZOMATO', category: 'Food' },
  { rawPatterns: ['UBER', 'UBER*'], normalizedName: 'UBER', category: 'Transport' },
  { rawPatterns: ['OLA', 'OLA CABS'], normalizedName: 'OLA', category: 'Transport' },
  { rawPatterns: ['NETFLIX'], normalizedName: 'NETFLIX', category: 'Entertainment' },
  { rawPatterns: ['SPOTIFY'], normalizedName: 'SPOTIFY', category: 'Entertainment' },
  { rawPatterns: ['HOTSTAR', 'DISNEY+', 'DISNEY+ HOTSTAR'], normalizedName: 'DISNEY+ HOTSTAR', category: 'Entertainment' },
  { rawPatterns: ['BIGBASKET', 'BIG BASKET'], normalizedName: 'BIGBASKET', category: 'Groceries' },
  { rawPatterns: ['BLINKIT', 'GROFERS'], normalizedName: 'BLINKIT', category: 'Groceries' },
  { rawPatterns: ['ZEPTO'], normalizedName: 'ZEPTO', category: 'Groceries' },
  { rawPatterns: ['FLIPKART', 'FK'], normalizedName: 'FLIPKART', category: 'Shopping' },
  { rawPatterns: ['MYNTRA'], normalizedName: 'MYNTRA', category: 'Shopping' },
  { rawPatterns: ['IRCTC'], normalizedName: 'IRCTC', category: 'Travel' },
  { rawPatterns: ['MAKEMYTRIP', 'MMT'], normalizedName: 'MAKEMYTRIP', category: 'Travel' },
  { rawPatterns: ['GOIBIBO'], normalizedName: 'GOIBIBO', category: 'Travel' },
  { rawPatterns: ['PHONEPE', 'PHONE PE'], normalizedName: 'PHONEPE', category: 'Transfer' },
  { rawPatterns: ['PAYTM'], normalizedName: 'PAYTM', category: 'Transfer' },
  { rawPatterns: ['GPAY', 'GOOGLE PAY'], normalizedName: 'GOOGLE PAY', category: 'Transfer' },
];

@Injectable()
export class DataQualityService implements OnModuleInit {
  private readonly logger = new Logger(DataQualityService.name);
  private mappings: MerchantMappingDocument[] = [];

  constructor(
    @InjectModel(MerchantMapping.name)
    private merchantMappingModel: Model<MerchantMappingDocument>,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedIfEmpty();
    await this.loadMappings();
  }

  private async seedIfEmpty(): Promise<void> {
    const count = await this.merchantMappingModel.countDocuments();
    if (count === 0) {
      await this.merchantMappingModel.insertMany(SEED_MAPPINGS);
      this.logger.log('Seeded merchant mappings');
    }
  }

  private async loadMappings(): Promise<void> {
    this.mappings = await this.merchantMappingModel.find().exec();
    this.logger.log(`Loaded ${this.mappings.length} merchant mappings`);
  }

  /**
   * Normalize a raw merchant string and assign a category.
   * Deterministic — no AI involved.
   */
  normalize(rawMerchant: string): NormalizationResult {
    const cleaned = this.clean(rawMerchant);

    for (const mapping of this.mappings) {
      for (const pattern of mapping.rawPatterns) {
        if (cleaned.includes(pattern.toUpperCase())) {
          return {
            merchant: mapping.normalizedName,
            rawMerchant,
            category: mapping.category,
          };
        }
      }
    }

    return {
      merchant: cleaned || rawMerchant,
      rawMerchant,
      category: 'uncategorized',
    };
  }

  /**
   * Clean raw merchant string:
   * - Remove special characters
   * - Trim whitespace
   * - Convert to uppercase
   */
  private clean(raw: string): string {
    return raw
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toUpperCase();
  }
}
