import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Transaction, TransactionDocument } from './schemas/transaction.schema';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { DataQualityService } from '../data-quality/data-quality.service';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectModel(Transaction.name)
    private transactionModel: Model<TransactionDocument>,
    private readonly dataQualityService: DataQualityService,
  ) {}

  async create(userId: string, dto: CreateTransactionDto): Promise<{ id: string }> {
    // Reject duplicate SMS transactions based on smsHash
    if (dto.source === 'sms' && dto.smsHash) {
      const existing = await this.transactionModel.findOne({ smsHash: dto.smsHash });
      if (existing) {
        throw new ConflictException('Duplicate SMS transaction');
      }
    }

    // Normalize merchant and assign category via Data Quality Engine
    const { merchant, rawMerchant, category } = this.dataQualityService.normalize(dto.merchant);

    const transaction = await this.transactionModel.create({
      ...dto,
      merchant,
      rawMerchant,
      category,
      userId: new Types.ObjectId(userId),
    });

    return { id: transaction._id.toString() };
  }

  async findAll(userId: string) {
    const transactions = await this.transactionModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ timestamp: -1 })
      .exec();

    return transactions.map((t) => ({
      id: t._id.toString(),
      amount: t.amount,
      merchant: t.merchant,
      category: t.category,
      type: t.type,
      source: t.source,
      timestamp: t.timestamp,
    }));
  }

  async update(userId: string, id: string, dto: UpdateTransactionDto): Promise<{ success: true }> {
    const transaction = await this.transactionModel.findById(id);

    if (!transaction) throw new NotFoundException('Transaction not found');
    if (transaction.userId.toString() !== userId) throw new ForbiddenException();

    // Only allow updating amount, merchant, category — enforced by DTO + explicit pick
    const { amount, merchant, category } = dto;
    const update: Partial<{ amount: number; merchant: string; category: string }> = {};
    if (amount !== undefined) update.amount = amount;
    if (merchant !== undefined) update.merchant = merchant;
    if (category !== undefined) update.category = category;

    await this.transactionModel.findByIdAndUpdate(id, update);

    return { success: true };
  }

  async remove(userId: string, id: string): Promise<{ success: true }> {
    const transaction = await this.transactionModel.findById(id);

    if (!transaction) throw new NotFoundException('Transaction not found');
    if (transaction.userId.toString() !== userId) throw new ForbiddenException();

    await this.transactionModel.findByIdAndDelete(id);

    return { success: true };
  }
}
