import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Alert, AlertDocument, AlertType } from './schemas/alert.schema';
import { AnalyticsService } from '../analytics/analytics.service';
import { User, UserDocument } from '../auth/schemas/user.schema';

const COOLDOWN_MS = 6 * 60 * 60 * 1000; // 6 hours

@Injectable()
export class AlertService {
  constructor(
    @InjectModel(Alert.name) private alertModel: Model<AlertDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private analyticsService: AnalyticsService,
  ) {}

  async getAlertsForUser(userId: string): Promise<AlertDocument[]> {
    return this.alertModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .lean();
  }

  async markAsRead(alertId: string, userId: string): Promise<{ success: boolean }> {
    const alert = await this.alertModel.findOneAndUpdate(
      { _id: new Types.ObjectId(alertId), userId: new Types.ObjectId(userId) },
      { isRead: true },
    );
    if (!alert) throw new NotFoundException('Alert not found');
    return { success: true };
  }

  async evaluateAlertsForUser(userId: string): Promise<void> {
    let dashboard: Awaited<ReturnType<AnalyticsService['getDashboard']>>;
    let prediction: Awaited<ReturnType<AnalyticsService['getPrediction']>>;

    try {
      [dashboard, prediction] = await Promise.all([
        this.analyticsService.getDashboard(userId),
        this.analyticsService.getPrediction(userId),
      ]);
    } catch {
      // User has no budget set — skip evaluation
      return;
    }

    const { todaySpent, recommendedDailySpend, totalSpent, remainingBudget } = dashboard;
    const { averageDailySpend, riskLevel } = prediction;
    const budgetAmount = totalSpent + remainingBudget;

    const candidates: { type: AlertType; message: string; severity: 'LOW' | 'MEDIUM' | 'HIGH' }[] = [];

    // Rule 1: Overspending
    if (todaySpent > recommendedDailySpend) {
      candidates.push({
        type: 'OVERSPENDING',
        message: 'You are overspending today. Try to limit further expenses.',
        severity: 'HIGH',
      });
    }

    // Rule 2: Budget Threshold (80%)
    if (budgetAmount > 0 && totalSpent >= 0.8 * budgetAmount) {
      candidates.push({
        type: 'BUDGET_THRESHOLD',
        message: 'You have used 80% of your budget.',
        severity: 'MEDIUM',
      });
    }

    // Rule 3: Prediction Risk
    if (riskLevel === 'HIGH') {
      candidates.push({
        type: 'PREDICTION_RISK',
        message: 'You are likely to exceed your budget this month.',
        severity: 'HIGH',
      });
    }

    // Rule 4: Spending Spike
    if (averageDailySpend > 0 && todaySpent > 1.5 * averageDailySpend) {
      candidates.push({
        type: 'SPENDING_SPIKE',
        message: 'Your spending today is higher than usual.',
        severity: 'MEDIUM',
      });
    }

    const userObjectId = new Types.ObjectId(userId);
    const cooldownCutoff = new Date(Date.now() - COOLDOWN_MS);

    for (const candidate of candidates) {
      const recent = await this.alertModel.findOne({
        userId: userObjectId,
        type: candidate.type,
        createdAt: { $gte: cooldownCutoff },
      });

      if (!recent) {
        await this.alertModel.create({
          userId: userObjectId,
          type: candidate.type,
          message: candidate.message,
          severity: candidate.severity,
          isRead: false,
        });
      }
    }
  }

  async runScheduledEvaluation(): Promise<void> {
    const users = await this.userModel.find().lean();
    for (const user of users) {
      await this.evaluateAlertsForUser((user._id as Types.ObjectId).toString());
    }
  }
}
