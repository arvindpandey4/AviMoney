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
import { useBudgetStore } from '../store/budgetStore';
import SummaryCard from '../components/SummaryCard';
import PredictionCard from '../components/PredictionCard';
import InsightCard from '../components/InsightCard';
import CategoryBar from '../components/CategoryBar';
import AnimatedCard from '../components/AnimatedCard';
import ErrorState from '../components/ErrorState';
import { HomeSkeleton } from '../components/Skeleton';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

const HomeScreen: React.FC = () => {
  const { dashboard, prediction, categories, insight, loading, error, fetch } = useDashboardStore();
  const { budget, fetch: fetchBudget } = useBudgetStore();

  useEffect(() => {
    fetch();
    fetchBudget();
  }, []);

  const onRefresh = useCallback(() => {
    fetch(true);
    fetchBudget();
  }, []);

  const isFirstLoad = loading && !dashboard;
  const hasError = !!error && !dashboard;
  const noBudget = !budget && !loading;

  if (hasError) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ErrorState message={error!} onRetry={onRefresh} />
      </SafeAreaView>
    );
  }

  const topCategories = categories?.categoryBreakdown.slice(0, 3) ?? [];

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
        <Text style={styles.heading}>Overview</Text>

        {isFirstLoad ? (
          <HomeSkeleton />
        ) : (
          <>
            {noBudget && (
              <AnimatedCard delay={0}>
                <View style={styles.noBudgetBanner}>
                  <Text style={styles.noBudgetText}>
                    Set your budget in Settings to get full insights.
                  </Text>
                </View>
              </AnimatedCard>
            )}

            {dashboard && (
              <AnimatedCard delay={0}>
                <SummaryCard
                  remainingBudget={dashboard.remainingBudget}
                  totalSpent={dashboard.totalSpent}
                  budgetAmount={budget?.amount ?? 0}
                  spendingStatus={dashboard.spendingStatus}
                />
              </AnimatedCard>
            )}

            {prediction && (
              <AnimatedCard delay={60}>
                <PredictionCard data={prediction} />
              </AnimatedCard>
            )}

            {insight && (
              <AnimatedCard delay={120}>
                <InsightCard data={insight} />
              </AnimatedCard>
            )}

            {topCategories.length > 0 && (
              <AnimatedCard delay={180}>
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Top Categories</Text>
                  {topCategories.map((cat) => (
                    <CategoryBar key={cat.category} item={cat} />
                  ))}
                </View>
              </AnimatedCard>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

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
  noBudgetBanner: {
    backgroundColor: colors.elevated,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.lightBlue,
  },
  noBudgetText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  section: {
    marginTop: spacing.xs,
  },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.md,
  },
});

export default HomeScreen;
