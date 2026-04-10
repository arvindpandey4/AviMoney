import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewStyle } from 'react-native';
import { colors } from '../theme/colors';
import { radius } from '../theme/spacing';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 16,
  borderRadius = radius.sm,
  style,
}) => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 700, useNativeDriver: true }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.base,
        { width: width as any, height, borderRadius, opacity },
        style,
      ]}
    />
  );
};

// Preset skeleton layouts for each screen
export const HomeSkeleton: React.FC = () => (
  <View style={styles.container}>
    {/* Summary card */}
    <View style={styles.card}>
      <Skeleton height={12} width="40%" style={styles.mb8} />
      <Skeleton height={36} width="70%" style={styles.mb12} />
      <Skeleton height={6} style={styles.mb12} />
      <View style={styles.row}>
        <Skeleton height={14} width="30%" />
        <Skeleton height={24} width="20%" />
      </View>
    </View>
    {/* Prediction card */}
    <View style={styles.card}>
      <View style={styles.row}>
        <Skeleton height={14} width="50%" />
        <Skeleton height={20} width="20%" />
      </View>
      <View style={[styles.row, styles.mt12]}>
        <Skeleton height={28} width="40%" />
        <Skeleton height={28} width="40%" />
      </View>
    </View>
    {/* Insight card */}
    <View style={styles.card}>
      <Skeleton height={12} width="25%" style={styles.mb8} />
      <Skeleton height={14} style={styles.mb8} />
      <Skeleton height={14} width="80%" />
    </View>
    {/* Categories */}
    {[1, 2, 3].map((i) => (
      <View key={i} style={styles.catRow}>
        <View style={styles.row}>
          <Skeleton height={13} width="35%" />
          <Skeleton height={13} width="25%" />
        </View>
        <Skeleton height={8} style={styles.mt8} borderRadius={4} />
      </View>
    ))}
  </View>
);

export const InsightsSkeleton: React.FC = () => (
  <View style={styles.container}>
    <View style={styles.card}>
      <Skeleton height={12} width="50%" style={styles.mb8} />
      <Skeleton height={32} width="60%" />
    </View>
    {[1, 2, 3, 4].map((i) => (
      <View key={i} style={styles.catRow}>
        <View style={styles.row}>
          <Skeleton height={13} width="35%" />
          <Skeleton height={13} width="25%" />
        </View>
        <Skeleton height={8} style={styles.mt8} borderRadius={4} />
      </View>
    ))}
  </View>
);

export const TransactionsSkeleton: React.FC = () => (
  <View style={styles.container}>
    {[1, 2, 3, 4, 5, 6].map((i) => (
      <View key={i} style={styles.txRow}>
        <Skeleton width={36} height={36} borderRadius={18} style={styles.txIcon} />
        <View style={styles.txInfo}>
          <Skeleton height={14} width="55%" style={styles.mb8} />
          <Skeleton height={11} width="35%" />
        </View>
        <Skeleton height={15} width="22%" />
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.elevated,
  },
  container: {
    flex: 1,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catRow: {
    marginBottom: 16,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: 16,
    marginBottom: 8,
  },
  txIcon: {
    marginRight: 12,
  },
  txInfo: {
    flex: 1,
  },
  mb8: { marginBottom: 8 },
  mb12: { marginBottom: 12 },
  mt8: { marginTop: 8 },
  mt12: { marginTop: 12 },
});

export default Skeleton;
