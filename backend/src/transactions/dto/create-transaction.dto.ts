import {
  IsNumber,
  IsString,
  IsNotEmpty,
  IsIn,
  IsPositive,
  ValidateIf,
} from 'class-validator';

export class CreateTransactionDto {
  @IsNumber()
  @IsPositive()
  amount: number;

  @IsString()
  @IsNotEmpty()
  merchant: string;

  @IsString()
  @IsNotEmpty()
  category: string;

  @IsIn(['debit', 'credit'])
  type: string;

  @IsIn(['sms', 'manual'])
  source: string;

  @IsNumber()
  timestamp: number;

  // Required only when source is "sms"
  @ValidateIf((o) => o.source === 'sms')
  @IsString()
  @IsNotEmpty()
  smsHash?: string;
}
