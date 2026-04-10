import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AlertDocument = Alert & Document;

export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH';
export type AlertType =
  | 'OVERSPENDING'
  | 'BUDGET_THRESHOLD'
  | 'PREDICTION_RISK'
  | 'SPENDING_SPIKE';

@Schema({ timestamps: true })
export class Alert {
  @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ required: true })
  type: AlertType;

  @Prop({ required: true })
  message: string;

  @Prop({ required: true, enum: ['LOW', 'MEDIUM', 'HIGH'] })
  severity: AlertSeverity;

  @Prop({ default: false })
  isRead: boolean;

  @Prop({ default: () => new Date() })
  createdAt: Date;
}

export const AlertSchema = SchemaFactory.createForClass(Alert);
