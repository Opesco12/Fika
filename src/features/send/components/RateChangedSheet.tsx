import { Button, Icon, Sheet } from "@/components/ui";
import type { Quote } from "@/lib/api";
import { formatMoney, formatRate } from "@/lib/money";
import { getFirstName } from "@/lib/utils";
import {
  border,
  color,
  fontFamily,
  fontScale,
  motion,
  radius,
  size,
  space,
  text,
} from "@/theme";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { formatReceiveDelta } from "../sendMath";

export type RateChangedSheetProps = {
  visible: boolean;
  recipientName: string;
  previousQuote: Quote | null;
  nextQuote: Quote | null;
  onAccept: (quote: Quote) => void;
  onCancel: () => void;
};

export const RateChangedSheet = ({
  visible,
  recipientName,
  previousQuote,
  nextQuote,
  onAccept,
  onCancel,
}: RateChangedSheetProps) => {
  const stacked = useWindowDimensions().fontScale >= fontScale.stackedLayout;

  if (!previousQuote || !nextQuote) {
    return (
      <Sheet
        visible={false}
        onClose={onCancel}
      >
        <View />
      </Sheet>
    );
  }

  const firstName = getFirstName(recipientName);
  const previousRate = formatRate(previousQuote.exchangeRate);
  const nextRate = formatRate(nextQuote.exchangeRate);
  const receiveDelta = formatReceiveDelta(previousQuote, nextQuote);
  const nextMeta = receiveDelta ? `${nextRate} · ${receiveDelta}` : nextRate;
  const totalChanged =
    previousQuote.total.amountMinor !== nextQuote.total.amountMinor;
  const summaryLine = totalChanged
    ? `You’ll now pay ${formatMoney(nextQuote.total)} instead of ${formatMoney(previousQuote.total)}. The new rate is locked for ${motion.rateLockSeconds} seconds.`
    : `You still pay ${formatMoney(nextQuote.total)}. The new rate is locked for ${motion.rateLockSeconds} seconds.`;

  return (
    <Sheet
      visible={visible}
      onClose={onCancel}
    >
      <View style={styles.header}>
        <View
          style={styles.iconTile}
          importantForAccessibility="no"
          accessibilityElementsHidden
        >
          <Icon
            name="clock"
            size={size.icon.md}
            color={color.status.pending.fg}
          />
        </View>
        <Text
          accessibilityRole="header"
          style={styles.title}
        >
          The rate changed
        </Text>
        <Text style={styles.description}>
          Your {motion.rateLockSeconds}-second lock ran out, so we got a new
          quote. Nothing has been sent.
        </Text>
      </View>

      <View style={styles.comparison}>
        <View style={stacked ? styles.rowStacked : styles.row}>
          <Text style={styles.beforeLabel}>Before</Text>
          <View style={stacked ? styles.valuesStart : styles.valuesEnd}>
            <Text style={styles.beforeAmount}>
              {formatMoney(previousQuote.receive)}
            </Text>
            <Text style={styles.meta}>{previousRate}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={stacked ? styles.rowStacked : styles.row}>
          <Text style={styles.nowLabel}>{firstName} gets now</Text>
          <View style={stacked ? styles.valuesStart : styles.valuesEnd}>
            <Text style={styles.nowAmount}>
              {formatMoney(nextQuote.receive)}
            </Text>
            <Text style={styles.meta}>{nextMeta}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.summary}>{summaryLine}</Text>

      <View style={styles.actions}>
        <Button
          label="Accept new rate"
          onPress={() => onAccept(nextQuote)}
        />
        <Button
          label="Cancel"
          variant="secondary"
          onPress={onCancel}
        />
      </View>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  header: {
    gap: space.sm,
  },
  iconTile: {
    width: size.listTile,
    height: size.listTile,
    borderRadius: radius.default,
    backgroundColor: color.status.pending.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    ...text.heading,
    color: color.text.primary,
  },
  description: {
    ...text.label,
    color: color.text.secondary,
  },
  comparison: {
    borderRadius: radius.default,
    backgroundColor: color.surface.sunken,
    padding: space.lg,
    gap: space.md,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: space.md,
  },
  rowStacked: {
    gap: space.xs,
  },
  valuesEnd: {
    alignItems: "flex-end",
    gap: space.xxs,
    flexShrink: 1,
  },
  valuesStart: {
    alignItems: "flex-start",
    gap: space.xxs,
  },
  beforeLabel: {
    ...text.label,
    color: color.text.secondary,
  },
  beforeAmount: {
    ...text.label,
    color: color.text.secondary,
    textDecorationLine: "line-through",
    fontVariant: ["tabular-nums"],
  },
  nowLabel: {
    ...text.label,
    fontFamily: fontFamily.bodySemibold,
    color: color.text.primary,
  },
  nowAmount: {
    ...text.amountMd,
    color: color.text.primary,
    fontVariant: ["tabular-nums"],
  },
  meta: {
    ...text.caption,
    color: color.text.secondary,
    fontVariant: ["tabular-nums"],
  },
  divider: {
    height: border.hairline,
    backgroundColor: color.border.divider,
  },
  summary: {
    ...text.caption,
    color: color.text.secondary,
  },
  actions: {
    gap: space.sm,
  },
});
