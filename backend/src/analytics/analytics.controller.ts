import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('dashboard')
  getDashboard(@Request() req) {
    return this.analyticsService.getDashboard(req.user.userId);
  }

  @Get('prediction')
  getPrediction(@Request() req) {
    return this.analyticsService.getPrediction(req.user.userId);
  }

  @Get('categories')
  getCategoryBreakdown(@Request() req) {
    return this.analyticsService.getCategoryBreakdown(req.user.userId);
  }
}
