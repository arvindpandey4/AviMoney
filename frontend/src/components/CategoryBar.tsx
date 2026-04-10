import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CategoryItem } from '../types';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';

interface CategoryBarProps {
  item: CategoryItem;
}

const CategoryBar: React.FC<CategoryBarProps> = ({ item }) => {
  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.category}>{item.category}</Text>
        <Text style={styles.amount}>₹{item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${item.percentage}%` as any }]} />
      </View>
      <Text style={styles.percentage}>{item.percentage.toFixed(1)}%</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  category: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  amount: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  track: {
    height: 8,
    backgroundColor: colors.elevated,
    borderRadius: radius.sm,
    overflow: 'hidden',
    marginBottom: 4,
  },
  fill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
  },
  percentage: {
    color: colors.textMuted,
    fontSize: 11,
  },
});

export default memo(CategoryBar);
