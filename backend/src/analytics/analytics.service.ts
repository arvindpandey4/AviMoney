import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Transaction, TransactionDocument } from '../transactions/schemas/transaction.schema';
import { BudgetService } from '../budget/budget.service';

type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';
type SpendingStatus = 'SAFE' | 'WARNING' | 'OVERSPEND';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(Transaction.name)
    private transactionModel: Model<TransactionDocument>,
    private budgetService: BudgetService,
  ) {}

  async getDashboard(userId: string): Promise<{
    totalSpent: number;
    remainingBudget: number;
    recommendedDailySpend: number;
    todaySpent: number;
    spendingStatus: SpendingStatus;
  }> {
    const budget = await this.budgetService.findByUserId(userId);
    if (!budget) throw new NotFoundException('No budget found');

    const now = new Date();
    const userObjectId = new Types.ObjectId(userId);

    // Month bounds (UTC)
    const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0));
    const endOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59));

    // Today bounds (UTC)
    const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0));
    const endOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59));

    // totalSpent: debit transactions from start of month to now
    const [monthResult] = await this.transactionModel.aggregate([
      {
        $match: {
          userId: userObjectId,
          type: 'debit',
          timestamp: { $gte: startOfMonth.getTime(), $lte: now.getTime() },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const totalSpent: number = monthResult?.total ?? 0;

    // todaySpent: debit transactions within today
    const [todayResult] = await this.transactionModel.aggregate([
      {
        $match: {
          userId: userObjectId,
          type: 'debit',
          timestamp: { $gte: startOfToday.getTime(), $lte: endOfToday.getTime() },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const todaySpent: number = todayResult?.total ?? 0;

    // Clamp remainingBudget to 0 to avoid negative recommendedDailySpend
    const remainingBudget = Math.max(0, budget.amount - totalSpent);

    // daysRemaining: uses current time to avoid rounding drift, always at least 1
    const daysRemaining = Math.max(
      1,
      Math.floor((endOfMonth.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) + 1,
    );

    const recommendedDailySpend = Number((remainingBudget / daysRemaining).toFixed(2));

    // spendingStatus — guard zero budget to avoid false WARNING
    let spendingStatus: SpendingStatus;
    if (budget.amount === 0) {
      spendingStatus = 'SAFE';
    } else if (todaySpent > recommendedDailySpend) {
      spendingStatus = 'OVERSPEND';
    } else if (todaySpent >= 0.8 * recommendedDailySpend) {
      spendingStatus = 'WARNING';
    } else {
      spendingStatus = 'SAFE';
    }

    return {
      totalSpent,
      remainingBudget,
      recommendedDailySpend,
      todaySpent,
      spendingStatus,
    };
  }

  async getCategoryBreakdown(userId: string): Promise<{
    totalSpent: number;
    categoryBreakdown: { category: string; amount: number; percentage: number }[];
    topCategories: { category: string; amount: number }[];
  }> {
    const now = new Date();
    const userObjectId = new Types.ObjectId(userId);

    const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0));
    const endOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59));

    const results: { _id: string; amount: number }[] = await this.transactionModel.aggregate([
      {
        $match: {
          userId: userObjectId,
          type: 'debit',
          timestamp: { $gte: startOfMonth.getTime(), $lte: endOfMonth.getTime() },
        },
      },
      {
        $group: {
          _id: '$category',
          amount: { $sum: '$amount' },
        },
      },
      { $sort: { amount: -1 } },
    ]);

    const totalSpent = results.reduce((sum, r) => sum + r.amount, 0);

    const categoryBreakdown = results.map((r) => ({
      category: r._id,
      amount: Number(r.amount.toFixed(2)),
      percentage: totalSpent > 0 ? Number(((r.amount / totalSpent) * 100).toFixed(2)) : 0,
    }));

    const topCategories = categoryBreakdown.slice(0, 5).map(({ category, amount }) => ({
      category,
      amount,
    }));

    return {
      totalSpent: Number(totalSpent.toFixed(2)),
      categoryBreakdown,
      topCategories,
    };
  }

  async getPrediction(userId: string): Promise<{
    averageDailySpend: number;
    predictedMonthlySpend: number;
    riskScore: number;
    riskLevel: RiskLevel;
  }> {
    const budget = await this.budgetService.findByUserId(userId);
    if (!budget) throw new NotFoundException('No budget found');

    const now = new Date();
    const userObjectId = new Types.ObjectId(userId);

    // Start of current month (UTC)
    const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0));

    // Last 7 days window start (start of day, 6 days ago = 7-day inclusive window)
    const last7DaysStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6, 0, 0, 0),
    );

    // Clamp to start of month per spec: only current month transactions
    const windowStart = Math.max(last7DaysStart.getTime(), startOfMonth.getTime());

    // daysInMonth for predicted monthly spend
    const daysInMonth = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0),
    ).getUTCDate();

    // Fetch all debit transactions in the clamped window
    const transactions = await this.transactionModel.find({
      userId: userObjectId,
      type: 'debit',
      timestamp: { $gte: windowStart, $lte: now.getTime() },
    }).lean();

    // Aggregate spend per day using ISO date key (YYYY-MM-DD) — stable and unambiguous
    const spendByDay = new Map<string, number>();
    for (const tx of transactions) {
      const key = new Date(tx.timestamp).toISOString().slice(0, 10);
      spendByDay.set(key, (spendByDay.get(key) ?? 0) + tx.amount);
    }

    // Sum over exactly 7 days; zero-spend days contribute 0
    let totalSpend = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6 + i),
      );
      const key = d.toISOString().slice(0, 10);
      totalSpend += spendByDay.get(key) ?? 0;
    }

    // effectiveDays: use fewer than 7 days early in the month to avoid underestimating
    const effectiveDays = Math.min(
      7,
      Math.ceil((now.getTime() - startOfMonth.getTime()) / (1000 * 60 * 60 * 24)) + 1,
    );

    const averageDailySpend = Number((totalSpend / effectiveDays).toFixed(2));
    const predictedMonthlySpend = Number((averageDailySpend * daysInMonth).toFixed(2));

    // Guard against zero budget to avoid division by zero / Infinity
    const riskScore = budget.amount > 0
      ? Number((predictedMonthlySpend / budget.amount).toFixed(4))
      : 0;

    let riskLevel: RiskLevel;
    if (riskScore < 0.9) {
      riskLevel = 'LOW';
    } else if (riskScore <= 1.1) {
      riskLevel = 'MEDIUM';
    } else {
      riskLevel = 'HIGH';
    }

    return { averageDailySpend, predictedMonthlySpend, riskScore, riskLevel };
  }
}
