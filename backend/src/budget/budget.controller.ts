import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { BudgetService } from './budget.service';
import { UpsertBudgetDto } from './dto/upsert-budget.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('budget')
@UseGuards(JwtAuthGuard)
export class BudgetController {
  constructor(private budgetService: BudgetService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  upsert(@Request() req, @Body() dto: UpsertBudgetDto) {
    return this.budgetService.upsert(req.user.userId, dto);
  }

  @Get()
  getCurrent(@Request() req) {
    return this.budgetService.getCurrent(req.user.userId);
  }
}
