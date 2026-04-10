import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TransactionDocument = Transaction & Document;

@Schema({ timestamps: true })
export class Transaction {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  merchant: string;

  @Prop({ default: '' })
  rawMerchant: string;

  @Prop({ required: true })
  category: string;

  @Prop({ required: true, enum: ['debit', 'credit'] })
  type: string;

  @Prop({ required: true, enum: ['sms', 'manual'] })
  source: string;

  @Prop({ required: true })
  timestamp: number;

  @Prop({ sparse: true, unique: true })
  smsHash: string;
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);
