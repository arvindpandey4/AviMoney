import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { AlertService } from './alert.service';

@Injectable()
export class AlertScheduler {
  private readonly logger = new Logger(AlertScheduler.name);

  constructor(private readonly alertService: AlertService) {}

  @Cron('0 */30 * * * *') // every 30 minutes
  async handleAlertEvaluation(): Promise<void> {
    this.logger.log('Running scheduled alert evaluation...');
    try {
      await this.alertService.runScheduledEvaluation();
      this.logger.log('Alert evaluation complete.');
    } catch (err) {
      this.logger.error('Alert evaluation failed', err);
    }
  }
}
