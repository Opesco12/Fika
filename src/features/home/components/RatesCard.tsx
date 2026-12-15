import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, Skeleton } from '@/components/ui';
import { currencies, formatRateValue, type Rate } from '@/lib/money';
import { formatUpdatedAgo } from '@/lib/utils';
import { color, fontFamily, size, space, text } from '@/theme';

export type RatesCardProps = {
  rates: readonly Rate[] | undefined;
  /** When the rates were fetched (TanStack Query `dataUpdatedAt`). */
  updatedAt: number;
  now: number;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
};

export const RatesCard = ({ rates, updatedAt, now, isLoading, isError, onRetry }: RatesCardProps) => {
  const base = rates?.[0]?.fromCurrency ?? 'NGN';
  const meta = rates && updatedAt ? `Per ${currencies[base].symbol} · ${formatUpdatedAgo(updatedAt, now)}` : null;

  return (
    <Card padding="lg">
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>
          Today’s rates
        </Text>
        {meta ? <Text style={styles.meta}>{meta}</Text> : null}
      </View>

      {isLoading && !rates ? (
        <View style={styles.grid}>
          {[0, 1, 2].map((index) => (
            <View key={index} style={styles.rate}>
              <Skeleton width="50%" height={size.icon.sm} accessibilityLabel="Loading rates" />
              <Skeleton width="80%" height={size.icon.lg} accessibilityLabel="Loading rates" />
            </View>
          ))}
        </View>
      ) : null}

      {isError && !rates ? (
        <View style={styles.errorRow}>
          <Text style={styles.meta}>Rates didn’t load.</Text>
          <Pressable onPress={onRetry} accessibilityRole="button" hitSlop={space.md} style={styles.retry}>
            <Text style={styles.link}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {rates ? (
        <View style={styles.grid}>
          {rates.map((rate) => {
            const value = formatRateValue(rate);
            return (
              <View key={rate.toCurrency} accessible accessibilityLabel={`1 ${rate.toCurrency} costs ${value}`} style={styles.rate}>
                <Text style={styles.unit}>1 {rate.toCurrency}</Text>
                <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
                  {value}
                </Text>
              </View>
            );
          })}
        </View>
      ) : null}
    </Card>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: space.md, rowGap: space.xxs },
  title: { ...text.label, fontFamily: fontFamily.bodySemibold, color: color.text.primary },
  meta: { ...text.chip, fontFamily: fontFamily.body, color: color.text.secondary },
  grid: { flexDirection: 'row', gap: space.sm },
  rate: { flex: 1, minWidth: 0, gap: space.xxs },
  unit: { ...text.chip, fontFamily: fontFamily.body, color: color.text.secondary },
  value: { ...text.amountSm, color: color.text.primary, fontVariant: ['tabular-nums'] },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  retry: { minHeight: size.touchMin, justifyContent: 'center' },
  link: { ...text.label, color: color.text.link, textDecorationLine: 'underline' },
});
