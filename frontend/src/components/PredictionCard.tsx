import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PredictionData } from '../types';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';

const RISK_COLOR: Record<string, string> = {
  LOW: colors.primary,
  MEDIUM: colors.lightBlue,
  HIGH: colors.blue,
};

interface PredictionCardProps {
  data: PredictionData;
}

const PredictionCard: React.FC<PredictionCardProps> = ({ data }) => {
  const riskColor = RISK_COLOR[data.riskLevel] ?? colors.primary;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Spending Prediction</Text>
        <View style={[styles.badge, { borderColor: riskColor }]}>
          <Text style={[styles.badgeText, { color: riskColor }]}>{data.riskLevel} RISK</Text>
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Predicted Monthly</Text>
          <Text style={styles.statValue}>₹{data.predictedMonthlySpend.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Avg Daily</Text>
          <Text style={styles.statValue}>₹{data.averageDailySpend.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.elevated,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  badge: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  stat: {
    flex: 1,
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: spacing.xs,
  },
  statValue: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
});

export default PredictionCard;
