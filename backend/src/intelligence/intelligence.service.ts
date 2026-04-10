import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Transaction, TransactionDocument } from '../transactions/schemas/transaction.schema';
import { AnalyticsService } from '../analytics/analytics.service';

export interface Insight {
  type: string;
  message: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
}

@Injectable()
export class IntelligenceService {
  constructor(
    @InjectModel(Transaction.name)
    private transactionModel: Model<TransactionDocument>,
    private analyticsService: AnalyticsService,
  ) {}

  async getInsights(userId: string): Promise<Insight[]> {
    const insights: Insight[] = [];
    const userObjectId = new Types.ObjectId(userId);
    const now = new Date();

    // --- Date windows ---
    const last7Start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6, 0, 0, 0));
    const prev7Start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 13, 0, 0, 0));
    const prev7End   = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 7, 23, 59, 59));

    // --- Fetch transactions for both windows ---
    const [last7Txns, prev7Txns] = await Promise.all([
      this.transactionModel.find({
        userId: userObjectId,
        type: 'debit',
        timestamp: { $gte: last7Start.getTime(), $lte: now.getTime() },
      }).lean(),
      this.transactionModel.find({
        userId: userObjectId,
        type: 'debit',
        timestamp: { $gte: prev7Start.getTime(), $lte: prev7End.getTime() },
      }).lean(),
    ]);

    // --- 1. Trend Analysis ---
    const last7Total = last7Txns.reduce((s, t) => s + t.amount, 0);
    const prev7Total = prev7Txns.reduce((s, t) => s + t.amount, 0);
    const last7Avg = last7Total / 7;
    const prev7Avg = prev7Total / 7;

    if (prev7Avg > 0 && last7Avg > prev7Avg * 1.2) {
      insights.push({
        type: 'TREND',
        message: 'Your spending has increased compared to last week.',
        priority: 'MEDIUM',
      });
    }

    // --- 2. Category Overspend ---
    const { categoryBreakdown, totalSpent } = await this.analyticsService.getCategoryBreakdown(userId);
    if (totalSpent > 0 && categoryBreakdown.length > 0) {
      const top = categoryBreakdown[0];
      if (top.amount / totalSpent > 0.4) {
        insights.push({
          type: 'CATEGORY_OVERSPEND',
          message: `You are spending heavily on ${top.category}. Consider reducing it.`,
          priority: 'HIGH',
        });
      }
    }

    // --- 3. Anomaly Detection ---
    const avgDailySpend = last7Total / 7;
    if (avgDailySpend > 0) {
      for (const tx of last7Txns) {
        if (tx.amount > avgDailySpend * 2) {
          insights.push({
            type: 'ANOMALY',
            message: 'Unusual high transaction detected.',
            priority: 'HIGH',
          });
          break; // one anomaly insight is enough
        }
      }
    }

    // --- 4. Savings Suggestion ---
    try {
      const prediction = await this.analyticsService.getPrediction(userId);
      const dashboard = await this.analyticsService.getDashboard(userId);

      if (prediction.predictedMonthlySpend > dashboard.remainingBudget) {
        const now2 = new Date();
        const daysRemaining = Math.max(
          1,
          new Date(Date.UTC(now2.getUTCFullYear(), now2.getUTCMonth() + 1, 0)).getUTCDate() - now2.getUTCDate() + 1,
        );
        const reduction = Number(
          ((prediction.predictedMonthlySpend - dashboard.remainingBudget) / daysRemaining).toFixed(2),
        );
        if (reduction > 0) {
          insights.push({
            type: 'SAVINGS_SUGGESTION',
            message: `Reduce daily spending by ₹${reduction} to stay within budget.`,
            priority: 'MEDIUM',
          });
        }
      }
    } catch {
      // No budget set — skip savings suggestion
    }

    // --- 5. Weekly Summary ---
    const weeklyAvg = Number((last7Total / 7).toFixed(2));
    const topCat = categoryBreakdown[0]?.category ?? 'N/A';
    insights.push({
      type: 'WEEKLY_SUMMARY',
      message: `This week you spent ₹${Number(last7Total.toFixed(2))}. Most spending was on ${topCat}. Average daily spend: ₹${weeklyAvg}.`,
      priority: 'LOW',
    });

    return insights;
  }
}
