import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Transaction } from '../types';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';

interface TransactionItemProps {
  item: Transaction;
  onEdit?: (item: Transaction) => void;
  onDelete?: (id: string) => void;
}

const TransactionItem: React.FC<TransactionItemProps> = ({ item, onEdit, onDelete }) => {
  const isDebit = item.type === 'debit';
  const amountColor = isDebit ? colors.blue : colors.primary;
  const amountPrefix = isDebit ? '-' : '+';
  const date = new Date(item.timestamp);
  const dateStr = date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

  const handleLongPress = () => {
    if (!onEdit && !onDelete) return;

    const options: { text: string; onPress?: () => void; style?: 'cancel' | 'destructive' }[] = [
      { text: 'Cancel', style: 'cancel' },
    ];

    if (onEdit) {
      options.push({ text: 'Edit', onPress: () => onEdit(item) });
    }

    if (onDelete) {
      options.push({
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          Alert.alert(
            'Delete Transaction',
            `Delete "${item.merchant}" for ₹${item.amount.toLocaleString('en-IN')}?`,
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: () => onDelete(item.id) },
            ],
          );
        },
      });
    }

    Alert.alert(item.merchant, `₹${item.amount.toLocaleString('en-IN')} · ${item.category}`, options);
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onLongPress={handleLongPress}
      delayLongPress={400}
      activeOpacity={0.75}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{isDebit ? '↑' : '↓'}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.merchant} numberOfLines={1}>{item.merchant}</Text>
        <Text style={styles.category}>{item.category} · {dateStr}</Text>
      </View>
      <Text style={[styles.amount, { color: amountColor }]}>
        {amountPrefix}₹{item.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.elevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  icon: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: '700',
  },
  info: {
    flex: 1,
  },
  merchant: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '500',
  },
  category: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
  },
});

export default memo(TransactionItem);
