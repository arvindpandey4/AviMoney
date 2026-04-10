import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';

interface SummaryCardProps {
  remainingBudget: number;
  totalSpent: number;
  budgetAmount: number;
  spendingStatus: 'SAFE' | 'WARNING' | 'OVERSPEND';
}

const STATUS_COLOR: Record<string, string> = {
  SAFE: colors.primary,
  WARNING: colors.lightBlue,
  OVERSPEND: colors.blue,
};

const SummaryCard: React.FC<SummaryCardProps> = ({
  remainingBudget,
  totalSpent,
  budgetAmount,
  spendingStatus,
}) => {
  const progress = budgetAmount > 0 ? Math.min(totalSpent / budgetAmount, 1) : 0;
  const barColor = STATUS_COLOR[spendingStatus] ?? colors.primary;

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Remaining Budget</Text>
      <Text style={styles.amount}>₹{remainingBudget.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` as any, backgroundColor: barColor }]} />
      </View>

      <View style={styles.row}>
        <View>
          <Text style={styles.subLabel}>Spent</Text>
          <Text style={styles.subValue}>₹{totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
        </View>
        <View style={styles.statusBadge}>
          <Text style={[styles.statusText, { color: barColor }]}>{spendingStatus}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 13,
    marginBottom: spacing.xs,
  },
  amount: {
    color: colors.textPrimary,
    fontSize: 32,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  progressTrack: {
    height: 6,
    backgroundColor: colors.elevated,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subLabel: {
    color: colors.textMuted,
    fontSize: 12,
  },
  subValue: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.elevated,
    borderRadius: radius.sm,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default SummaryCard;
