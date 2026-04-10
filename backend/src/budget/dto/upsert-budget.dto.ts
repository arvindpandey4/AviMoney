import { IsNumber, IsPositive } from 'class-validator';

export class UpsertBudgetDto {
  @IsNumber()
  @IsPositive()
  amount: number;
}
