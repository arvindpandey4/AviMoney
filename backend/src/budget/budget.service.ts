import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Budget, BudgetDocument } from './schemas/budget.schema';
import { UpsertBudgetDto } from './dto/upsert-budget.dto';

@Injectable()
export class BudgetService {
  constructor(
    @InjectModel(Budget.name)
    private budgetModel: Model<BudgetDocument>,
  ) {}

  private getMonthBounds(): { startDate: Date; endDate: Date } {
    const now = new Date();
    const startDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0));
    const endDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59));
    return { startDate, endDate };
  }

  async upsert(userId: string, dto: UpsertBudgetDto): Promise<{ id: string; amount: number }> {
    const { startDate, endDate } = this.getMonthBounds();

    const budget = await this.budgetModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      { amount: dto.amount, startDate, endDate },
      { upsert: true, new: true },
    );

    return { id: budget._id.toString(), amount: budget.amount };
  }

  async getCurrent(userId: string): Promise<{ amount: number; startDate: string; endDate: string }> {
    const budget = await this.budgetModel.findOne({ userId: new Types.ObjectId(userId) });
    if (!budget) throw new NotFoundException('No budget found');

    return {
      amount: budget.amount,
      startDate: budget.startDate.toISOString(),
      endDate: budget.endDate.toISOString(),
    };
  }

  async findByUserId(userId: string): Promise<BudgetDocument | null> {
    return this.budgetModel.findOne({ userId: new Types.ObjectId(userId) });
  }
}
