import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AiInsight } from '../types';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';

interface InsightCardProps {
  data: AiInsight;
}

const InsightCard: React.FC<InsightCardProps> = ({ data }) => {
  return (
    <View style={styles.card}>
      <View style={styles.iconRow}>
        <Text style={styles.icon}>💡</Text>
        <Text style={styles.title}>AI Insight</Text>
      </View>
      <Text style={styles.insight}>{data.insight}</Text>
      {data.recommendation ? (
        <Text style={styles.recommendation}>{data.recommendation}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  icon: {
    fontSize: 18,
  },
  title: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  insight: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
  },
  recommendation: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: spacing.sm,
    lineHeight: 20,
  },
});

export default InsightCard;
