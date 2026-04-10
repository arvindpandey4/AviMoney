import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
  Alert,
} from 'react-native';
import { useTransactionStore } from '../store/transactionStore';
import TransactionItem from '../components/TransactionItem';
import FloatingButton from '../components/FloatingButton';
import AddTransactionModal from '../components/AddTransactionModal';
import EditTransactionModal from '../components/EditTransactionModal';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import { TransactionsSkeleton } from '../components/Skeleton';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { CreateTransactionPayload, Transaction } from '../types';

const TransactionsScreen: React.FC = () => {
  const { transactions, loading, error, fetch, add, update, remove } = useTransactionStore();
  const [addVisible, setAddVisible] = useState(false);
  const [editTarget, setEditTarget] = useState<Transaction | null>(null);

  useEffect(() => {
    fetch();
  }, []);

  const onRefresh = useCallback(() => fetch(), []);

  const handleAdd = useCallback(async (payload: CreateTransactionPayload) => {
    await add(payload);
  }, [add]);

  const handleEdit = useCallback((item: Transaction) => {
    setEditTarget(item);
  }, []);

  const handleSave = useCallback(async (
    id: string,
    payload: { amount?: number; merchant?: string; category?: string },
  ) => {
    await update(id, payload);
  }, [update]);

  const handleDelete = useCallback(async (id: string) => {
    try {
      await remove(id);
    } catch {
      Alert.alert('Error', 'Failed to delete transaction. Please try again.');
    }
  }, [remove]);

  const renderItem = useCallback(
    ({ item }: { item: Transaction }) => (
      <TransactionItem item={item} onEdit={handleEdit} onDelete={handleDelete} />
    ),
    [handleEdit, handleDelete],
  );

  const keyExtractor = useCallback((item: Transaction) => item.id, []);

  const isFirstLoad = loading && transactions.length === 0;
  const hasError = !!error && transactions.length === 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.heading}>Transactions</Text>

        {isFirstLoad ? (
          <TransactionsSkeleton />
        ) : hasError ? (
          <ErrorState message={error!} onRetry={onRefresh} />
        ) : (
          <FlatList
            data={transactions}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            refreshControl={
              <RefreshControl refreshing={loading} onRefresh={onRefresh} tintColor={colors.primary} />
            }
            contentContainerStyle={[
              styles.listContent,
              transactions.length === 0 && styles.listEmpty,
            ]}
            showsVerticalScrollIndicator={false}
            removeClippedSubviews
            maxToRenderPerBatch={15}
            windowSize={10}
            ListEmptyComponent={
              <EmptyState
                icon="💸"
                title="No transactions yet"
                subtitle="Tap the + button to log your first expense."
                actionLabel="Add Transaction"
                onAction={() => setAddVisible(true)}
              />
            }
          />
        )}
      </View>

      <FloatingButton onPress={() => setAddVisible(true)} />

      <AddTransactionModal
        visible={addVisible}
        onClose={() => setAddVisible(false)}
        onSubmit={handleAdd}
      />

      <EditTransactionModal
        visible={editTarget !== null}
        transaction={editTarget}
        onClose={() => setEditTarget(null)}
        onSave={handleSave}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  heading: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: '700',
    marginBottom: spacing.lg,
  },
  listContent: {
    paddingBottom: 100,
  },
  listEmpty: {
    flex: 1,
  },
});

export default TransactionsScreen;
