// --- Analytics ---

export interface DashboardData {
  totalSpent: number;
  remainingBudget: number;
  recommendedDailySpend: number;
  todaySpent: number;
  spendingStatus: 'SAFE' | 'WARNING' | 'OVERSPEND';
}

export interface PredictionData {
  averageDailySpend: number;
  predictedMonthlySpend: number;
  riskScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface CategoryItem {
  category: string;
  amount: number;
  percentage: number;
}

export interface CategoryData {
  totalSpent: number;
  categoryBreakdown: CategoryItem[];
  topCategories: { category: string; amount: number }[];
}

// --- AI ---

export interface AiInsight {
  insight: string;
  recommendation?: string;
}

// --- Transactions ---

export interface Transaction {
  id: string;
  amount: number;
  merchant: string;
  category: string;
  type: 'debit' | 'credit';
  source: 'sms' | 'manual';
  timestamp: number;
}

export interface CreateTransactionPayload {
  amount: number;
  merchant: string;
  category: string;
  type: 'debit' | 'credit';
  source: 'manual' | 'sms';
  timestamp: number;
  smsHash?: string;
  note?: string;
}

// --- Budget ---

export interface BudgetData {
  amount: number;
  startDate: string;
  endDate: string;
}

// --- Alerts ---

export type AlertType = 'OVERSPENDING' | 'BUDGET_THRESHOLD' | 'PREDICTION_RISK' | 'SPENDING_SPIKE';
export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH';

export interface AlertData {
  _id: string;
  type: AlertType;
  message: string;
  severity: AlertSeverity;
  isRead: boolean;
  createdAt: string;
}

// --- Intelligence ---

export type InsightPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface IntelligenceInsight {
  type: string;
  message: string;
  priority: InsightPriority;
}
