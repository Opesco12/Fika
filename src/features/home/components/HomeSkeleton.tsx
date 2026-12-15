import { StyleSheet, View } from 'react-native';
import { Skeleton } from '@/components/ui';
import { size, space } from '@/theme';

/** Placeholder for the balance card, quick actions, rates and recent transfers while Home loads. */
export const HomeSkeleton = () => (
  <View accessible accessibilityRole="progressbar" accessibilityLabel="Loading your wallets" style={styles.container}>
    <Skeleton height={size.skeletonBalanceCard} accessibilityLabel="Loading balance" />
    <View style={styles.actions}>
      {[0, 1, 2, 3].map((index) => (
        <View key={index} style={styles.action}>
          <Skeleton width={size.quickAction} height={size.quickAction} />
          <Skeleton width="70%" />
        </View>
      ))}
    </View>
    <Skeleton height={size.skeletonRatesCard} />
    {[0, 1, 2].map((index) => (
      <View key={index} style={styles.row}>
        <Skeleton width={size.avatar} height={size.avatar} />
        <View style={styles.rowCopy}>
          <Skeleton width="60%" />
          <Skeleton width="40%" />
        </View>
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  container: { gap: space.lg },
  actions: { flexDirection: 'row', gap: space.sm },
  action: { flex: 1, alignItems: 'center', gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  rowCopy: { flex: 1, gap: space.sm },
});
