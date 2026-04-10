import React, { useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { useDashboardStore } from '../store/dashboardStore';
import { IntelligenceInsight } from '../types';
import CategoryBar from '../components/CategoryBar';
import AnimatedCard from '../components/AnimatedCard';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import { InsightsSkeleton } from '../components/Skeleton';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';

// ── Priority config ───────────────────────────────────────────────────────────

const PRIORITY_CONFIG = {
  HIGH:   { color: '#FF6B6B', bg: 'rgba(255,107,107,0.10)', icon: '🔴' },
  MEDIUM: { color: '#FFB347', bg: 'rgba(255,179,71,0.10)',  icon: '🟡' },
  LOW:    { color: colors.lightBlue, bg: 'rgba(109,182,254,0.10)', icon: '🔵' },
} as const;

const TYPE_LABEL: Record<string, string> = {
  TREND:              'Spending Trend',
  CATEGORY_OVERSPEND: 'Category Overspend',
  ANOMALY:            'Anomaly Detected',
  SAVINGS_SUGGESTION: 'Savings Tip',
  WEEKLY_SUMMARY:     'Weekly Summary',
};

// ── Insight card ──────────────────────────────────────────────────────────────

const InsightRow: React.FC<{ item: IntelligenceInsight; index: number }> = ({ item, index }) => {
  const cfg = PRIORITY_CONFIG[item.priority];
  const label = TYPE_LABEL[item.type] ?? item.type;

  return (
    <AnimatedCard delay={index * 50}>
      <View style={[styles.insightRow, { backgroundColor: cfg.bg }]}>
        <View style={[styles.insightAccent, { backgroundColor: cfg.color }]} />
        <View style={styles.insightBody}>
          <View style={styles.insightHeader}>
            <Text style={styles.insightIcon}>{cfg.icon}</Text>
            <Text style={[styles.insightType, { color: cfg.color }]}>{label}</Text>
          </View>
          <Text style={styles.insightMessage}>{item.message}</Text>
        </View>
      </View>
    </AnimatedCard>
  );
};

// ── Main screen ───────────────────────────────────────────────────────────────

const InsightsScreen: React.FC = () => {
  const { categories, intelligenceInsights, loading, error, fetch } = useDashboardStore();

  useEffect(() => {
    fetch();
  }, []);

  const onRefresh = useCallback(() => fetch(true), []);

  const isFirstLoad = loading && !categories;
  const hasError = !!error && !categories;

  if (hasError) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ErrorState message={error!} onRetry={onRefresh} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Insights</Text>

        {isFirstLoad ? (
          <InsightsSkeleton />
        ) : categories ? (
          <>
            {/* ── Total spent card ── */}
            <AnimatedCard delay={0}>
              <View style={styles.totalCard}>
                <Text style={styles.totalLabel}>Total Spent This Month</Text>
                <Text style={styles.totalAmount}>
                  ₹{categories.totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </Text>
              </View>
            </AnimatedCard>

            {/* ── Category breakdown ── */}
            <Text style={styles.sectionTitle}>Category Breakdown</Text>

            {categories.categoryBreakdown.length === 0 ? (
              <EmptyState
                icon="📊"
                title="No spending data yet"
                subtitle="Add transactions to see your category breakdown."
              />
            ) : (
              categories.categoryBreakdown.map((item, index) => (
                <AnimatedCard key={item.category} delay={index * 40}>
                  <CategoryBar item={item} />
                </AnimatedCard>
              ))
            )}

            {/* ── Intelligence insights ── */}
            {intelligenceInsights.length > 0 && (
              <>
                <Text style={[styles.sectionTitle, styles.sectionTitleSpaced]}>
                  Behavioural Insights
                </Text>
                {intelligenceInsights.map((item, index) => (
                  <InsightRow key={`${item.type}-${index}`} item={item} index={index} />
                ))}
              </>
            )}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  heading: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: '700',
    marginBottom: spacing.lg,
  },
  totalCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  totalLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    marginBottom: spacing.xs,
  },
  totalAmount: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: '700',
  },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.md,
  },
  sectionTitleSpaced: {
    marginTop: spacing.xl,
  },
  // Insight row
  insightRow: {
    flexDirection: 'row',
    borderRadius: radius.md,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  insightAccent: {
    width: 3,
    alignSelf: 'stretch',
  },
  insightBody: {
    flex: 1,
    padding: spacing.md,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: 6,
  },
  insightIcon: {
    fontSize: 13,
  },
  insightType: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  insightMessage: {
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 20,
  },
});

export default InsightsScreen;
