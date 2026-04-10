import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAuthStore } from '../store/authStore';
import { useBudgetStore } from '../store/budgetStore';
import Button from '../components/Button';
import Input from '../components/Input';
import AnimatedCard from '../components/AnimatedCard';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';

const SettingsScreen: React.FC = () => {
  const { user, logout } = useAuthStore();
  const { budget, loading, saving, error, fetch, save } = useBudgetStore();
  const [budgetInput, setBudgetInput] = useState('');

  useEffect(() => {
    fetch();
  }, []);

  useEffect(() => {
    if (budget) {
      setBudgetInput(String(budget.amount));
    }
  }, [budget]);

  const handleSaveBudget = useCallback(async () => {
    const amount = parseFloat(budgetInput);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Validation', 'Please enter a valid budget amount.');
      return;
    }
    await save(amount);
    Alert.alert('Saved', 'Budget updated successfully.');
  }, [budgetInput, save]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>Settings</Text>

        {/* User profile card */}
        {user && (
          <AnimatedCard delay={0}>
            <View style={styles.profileCard}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>
              </View>
            </View>
          </AnimatedCard>
        )}

        {/* Budget section */}
        <AnimatedCard delay={60}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Monthly Budget</Text>

            {loading ? (
              <ActivityIndicator color={colors.primary} style={styles.loader} />
            ) : (
              <>
                {!budget && !loading && (
                  <View style={styles.noBudgetHint}>
                    <Text style={styles.noBudgetText}>
                      No budget set yet. Add one to start tracking.
                    </Text>
                  </View>
                )}
                {error ? <Text style={styles.errorText}>{error}</Text> : null}
                <Input
                  label="Budget Amount (₹)"
                  placeholder="e.g. 30000"
                  value={budgetInput}
                  onChangeText={setBudgetInput}
                  keyboardType="decimal-pad"
                  containerStyle={styles.inputField}
                />
                <Button
                  label="Save Budget"
                  onPress={handleSaveBudget}
                  loading={saving}
                />
              </>
            )}
          </View>
        </AnimatedCard>

        {/* Sign out */}
        <AnimatedCard delay={120}>
          <View style={styles.section}>
            <Button label="Sign Out" onPress={logout} variant="secondary" />
          </View>
        </AnimatedCard>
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
  profileCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  userEmail: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.md,
  },
  loader: {
    marginVertical: spacing.md,
  },
  noBudgetHint: {
    backgroundColor: colors.elevated,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.lightBlue,
  },
  noBudgetText: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
  },
  inputField: {
    marginBottom: spacing.md,
  },
  errorText: {
    color: colors.textMuted,
    fontSize: 13,
    marginBottom: spacing.sm,
  },
});

export default SettingsScreen;
