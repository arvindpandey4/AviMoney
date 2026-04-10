import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import Input from './Input';
import Button from './Button';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { CreateTransactionPayload } from '../types';

interface AddTransactionModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateTransactionPayload) => Promise<void>;
}

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Other'];

const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ visible, onClose, onSubmit }) => {
  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState('Food');
  const [type, setType] = useState<'debit' | 'credit'>('debit');
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setAmount('');
    setMerchant('');
    setCategory('Food');
    setType('debit');
  };

  const handleSubmit = async () => {
    const parsedAmount = parseFloat(amount);
    if (!merchant.trim() || isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Validation', 'Please enter a valid merchant and amount.');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        amount: parsedAmount,
        merchant: merchant.trim(),
        category,
        type,
        source: 'manual',
        timestamp: Date.now(),
      });
      reset();
      onClose();
    } catch {
      Alert.alert('Error', 'Failed to add transaction. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Add Transaction</Text>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Type toggle */}
            <View style={styles.typeRow}>
              {(['debit', 'credit'] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.typeBtn, type === t && styles.typeBtnActive]}
                  onPress={() => setType(t)}
                >
                  <Text style={[styles.typeBtnText, type === t && styles.typeBtnTextActive]}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Input
              label="Merchant"
              placeholder="e.g. Swiggy"
              value={merchant}
              onChangeText={setMerchant}
              containerStyle={styles.field}
            />

            <Input
              label="Amount (₹)"
              placeholder="0.00"
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              containerStyle={styles.field}
            />

            {/* Category picker */}
            <Text style={styles.fieldLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catChip, category === cat && styles.catChipActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.catChipText, category === cat && styles.catChipTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.actions}>
              <Button label="Cancel" onPress={onClose} variant="secondary" style={styles.actionBtn} />
              <Button label="Add" onPress={handleSubmit} loading={loading} style={styles.actionBtn} />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheet: {
    backgroundColor: colors.backgroundSecondary,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: colors.elevated,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: spacing.lg,
  },
  typeRow: {
    flexDirection: 'row',
    backgroundColor: colors.elevated,
    borderRadius: radius.md,
    padding: 4,
    marginBottom: spacing.md,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: radius.sm,
  },
  typeBtnActive: {
    backgroundColor: colors.primary,
  },
  typeBtnText: {
    color: colors.textMuted,
    fontWeight: '600',
    fontSize: 14,
  },
  typeBtnTextActive: {
    color: colors.backgroundPrimary,
  },
  field: {
    marginBottom: spacing.md,
  },
  fieldLabel: {
    color: colors.textSecondary,
    fontSize: 14,
    marginBottom: spacing.sm,
  },
  categoryScroll: {
    marginBottom: spacing.lg,
  },
  catChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.elevated,
    borderRadius: radius.lg,
    marginRight: spacing.sm,
  },
  catChipActive: {
    backgroundColor: colors.primary,
  },
  catChipText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  catChipTextActive: {
    color: colors.backgroundPrimary,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  actionBtn: {
    flex: 1,
  },
});

export default AddTransactionModal;
