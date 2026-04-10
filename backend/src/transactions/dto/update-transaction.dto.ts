import { IsNumber, IsString, IsNotEmpty, IsPositive, IsOptional } from 'class-validator';

export class UpdateTransactionDto {
  @IsOptional()
  @IsNumber()
  @IsPositive()
  amount?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  merchant?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  category?: string;
}
