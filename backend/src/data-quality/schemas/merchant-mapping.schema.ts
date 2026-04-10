import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type MerchantMappingDocument = MerchantMapping & Document;

@Schema({ collection: 'merchant_mappings' })
export class MerchantMapping {
  @Prop({ type: [String], required: true })
  rawPatterns: string[];

  @Prop({ required: true })
  normalizedName: string;

  @Prop({ required: true })
  category: string;
}

export const MerchantMappingSchema = SchemaFactory.createForClass(MerchantMapping);
