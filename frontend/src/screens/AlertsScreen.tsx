import React, { useCallback, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
  TouchableOpacity,
  ListRenderItem,
} from 'react-native';
import { useAlertStore } from '../store/alertStore';
import { AlertData } from '../types';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';

// ── Severity config ──────────────────────────────────────────────────────────

const SEVERITY_CONFIG = {
  HIGH:   { color: '#FF6B6B', bg: 'rgba(255,107,107,0.12)', icon: '🔴' },
  MEDIUM: { color: '#FFB347', bg: 'rgba(255,179,71,0.12)',  icon: '🟡' },
  LOW:    { color: colors.lightBlue, bg: 'rgba(109,182,254,0.12)', icon: '🔵' },
} as const;

const TYPE_LABEL: Record<AlertData['type'], string> = {
  OVERSPENDING:     'Overspending',
  BUDGET_THRESHOLD: 'Budget Threshold',
  PREDICTION_RISK:  'Prediction Risk',
  SPENDING_SPIKE:   'Spending Spike',
};

// ── Alert row ────────────────────────────────────────────────────────────────

interface AlertRowProps {
  item: AlertData;
  onPress: (id: string) => void;
}

const AlertRow: React.FC<AlertRowProps> = ({ item, onPress }) => {
  const cfg = SEVERITY_CONFIG[item.severity];
  const date = new Date(item.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <TouchableOpacity
      style={[styles.row, !item.isRead && styles.rowUnread]}
      onPress={() => !item.isRead && onPress(item._id)}
      activeOpacity={0.75}
    >
      {/* Left accent bar */}
      <View style={[styles.accent, { backgroundColor: cfg.color }]} />

      {/* Icon bubble */}
      <View style={[styles.iconBubble, { backgroundColor: cfg.bg }]}>
        <Text style={styles.iconText}>{cfg.icon}</Text>
      </View>

      {/* Content */}
      <View style={styles.rowContent}>
        <View style={styles.rowHeader}>
          <Text style={[styles.typeLabel, { color: cfg.color }]}>
            {TYPE_LABEL[item.type]}
          </Text>
          {!item.isRead && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.message}>{item.message}</Text>
        <Text style={styles.date}>{date}</Text>
      </View>
    </TouchableOpacity>
  );
};

// ── Empty state ───────────────────────────────────────────────────────────────

const EmptyAlerts: React.FC = () => (
  <View style={styles.emptyContainer}>
    <Text style={styles.emptyIcon}>🔔</Text>
    <Text style={styles.emptyTitle}>All clear</Text>
    <Text style={styles.emptySubtitle}>No alerts right now. Keep up the good spending habits.</Text>
  </View>
);

// ── Main screen ───────────────────────────────────────────────────────────────

const AlertsScreen: React.FC = () => {
  const { alerts, loading, error, unreadCount, fetch, markRead, markAllRead } = useAlertStore();

  useEffect(() => {
    fetch();
  }, []);

  const onRefresh = useCallback(() => fetch(), []);

  const renderItem: ListRenderItem<AlertData> = useCallback(
    ({ item }) => <AlertRow item={item} onPress={markRead} />,
    [markRead],
  );

  const keyExtractor = useCallback((item: AlertData) => item._id, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.heading}>Alerts</Text>
            {unreadCount > 0 && (
              <Text style={styles.unreadLabel}>{unreadCount} unread</Text>
            )}
          </View>
          {unreadCount > 0 && (
            <TouchableOpacity onPress={markAllRead} style={styles.markAllBtn}>
              <Text style={styles.markAllText}>Mark all read</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Error banner */}
        {!!error && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <FlatList
          data={alerts}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
          contentContainerStyle={[
            styles.listContent,
            alerts.length === 0 && styles.listEmpty,
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={!loading ? <EmptyAlerts /> : null}
        />
      </View>
    </SafeAreaView>
  );
};

// ── Styles ────────────────────────────────────────────────────────────────────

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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  heading: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: '700',
  },
  unreadLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  markAllBtn: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.primary,
    marginTop: 4,
  },
  markAllText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  errorBanner: {
    backgroundColor: 'rgba(255,107,107,0.12)',
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 13,
  },
  listContent: {
    paddingBottom: 100,
    gap: spacing.sm,
  },
  listEmpty: {
    flex: 1,
  },
  // Row
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  rowUnread: {
    backgroundColor: colors.elevated,
  },
  accent: {
    width: 3,
    alignSelf: 'stretch',
  },
  iconBubble: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.sm,
  },
  iconText: {
    fontSize: 16,
  },
  rowContent: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingRight: spacing.md,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: 4,
  },
  typeLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  message: {
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  date: {
    color: colors.textMuted,
    fontSize: 11,
  },
  // Empty
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default AlertsScreen;
