import { Module } from '@nestjs/common';
import { AnalyticsModule } from '../analytics/analytics.module';
import { BudgetModule } from '../budget/budget.module';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';

@Module({
  imports: [AnalyticsModule, BudgetModule],
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}
