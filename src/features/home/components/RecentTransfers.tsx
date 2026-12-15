import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ErrorState, Skeleton } from '@/components/ui';
import type { Transfer } from '@/lib/api';
import { TransferRow } from '@/features/transfers';
import { color, fontFamily, size, space, text } from '@/theme';

export type RecentTransfersProps = {
  transfers: readonly Transfer[] | undefined;
  now: number;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onSeeAll: () => void;
  onOpenTransfer: (transfer: Transfer) => void;
  /** Rendered when the list loaded empty. */
  empty: ReactNode;
};

export const RecentTransfers = ({ transfers, now, isLoading, isError, onRetry, onSeeAll, onOpenTransfer, empty }: RecentTransfersProps) => {
  const renderBody = () => {
    if (transfers && transfers.length > 0) {
      return transfers.map((transfer) => <TransferRow key={transfer.id} transfer={transfer} now={now} onPress={onOpenTransfer} />);
    }
    if (transfers) return empty;
    if (isError) return <ErrorState description="Your recent transfers didn’t load. Your money is safe." onRetry={onRetry} />;
    if (isLoading) {
      return [0, 1, 2].map((index) => (
        <View key={index} style={styles.skeletonRow}>
          <Skeleton width={size.avatar} height={size.avatar} accessibilityLabel="Loading transfers" />
          <View style={styles.skeletonCopy}>
            <Skeleton width="60%" accessibilityLabel="Loading transfers" />
            <Skeleton width="40%" accessibilityLabel="Loading transfers" />
          </View>
        </View>
      ));
    }
    return null;
  };

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          Recent transfers
        </Text>
        {transfers && transfers.length > 0 ? (
          <Pressable onPress={onSeeAll} accessibilityRole="link" accessibilityLabel="See all activity" style={styles.seeAll}>
            <Text style={styles.link}>See all</Text>
          </Pressable>
        ) : null}
      </View>
      {renderBody()}
    </View>
  );
};

const styles = StyleSheet.create({
  section: { gap: space.xs },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: size.touchMin },
  title: { ...text.bodyLg, fontFamily: fontFamily.bodySemibold, color: color.text.primary },
  seeAll: { minHeight: size.touchMin, minWidth: size.touchMin, alignItems: 'flex-end', justifyContent: 'center' },
  link: { ...text.label, color: color.text.link, textDecorationLine: 'underline' },
  skeletonRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  skeletonCopy: { flex: 1, gap: space.sm },
});
