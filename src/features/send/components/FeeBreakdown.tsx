import { Card } from "@/components/ui";
import type { Quote } from "@/lib/api";
import { formatMoney } from "@/lib/money";
import { border, color, fontFamily, fontScale, space, text } from "@/theme";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";

export type FeeBreakdownProps = {
  quote: Quote | null;
  arrivalLabel: string;
};

export const FeeBreakdown = ({ quote, arrivalLabel }: FeeBreakdownProps) => {
  const stacked = useWindowDimensions().fontScale >= fontScale.stackedLayout;
  const rowStyle = stacked ? styles.rowStacked : styles.row;

  return (
    <Card>
      <View style={styles.list}>
        <View style={rowStyle}>
          <Text style={styles.label}>Transfer fee</Text>
          <Text style={styles.value}>
            {quote ? formatMoney(quote.fee) : "—"}
          </Text>
        </View>
        <View style={rowStyle}>
          <Text style={styles.label}>Arrives</Text>
          <Text style={styles.value}>{arrivalLabel}</Text>
        </View>
        <View style={styles.divider} />
        <View style={rowStyle}>
          <Text style={styles.totalLabel}>Total to pay</Text>
          <Text style={styles.totalValue}>
            {quote ? formatMoney(quote.total) : "—"}
          </Text>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  list: {
    gap: space.md,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: space.md,
  },
  rowStacked: {
    gap: space.xxs,
  },
  label: {
    ...text.label,
    color: color.text.secondary,
  },
  value: {
    ...text.label,
    fontFamily: fontFamily.bodyMedium,
    color: color.text.primary,
    fontVariant: ["tabular-nums"],
  },
  divider: {
    height: border.hairline,
    backgroundColor: color.border.default,
  },
  totalLabel: {
    ...text.rowTitle,
    color: color.text.primary,
  },
  totalValue: {
    ...text.rowTitle,
    color: color.text.primary,
    fontVariant: ["tabular-nums"],
  },
});
