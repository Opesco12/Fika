import {
  AmountText,
  Button,
  EmptyState,
  ErrorState,
  Screen,
  Skeleton,
  StatusChip,
} from "@/components/ui";
import { formatMoney, formatRate } from "@/lib/money";
import { useProfileStore } from "@/lib/profile/profileStore";
import { formatReceiptDateTime } from "@/lib/utils";
import {
  border,
  color,
  fontFamily,
  fontScale,
  radius,
  size,
  space,
  text,
} from "@/theme";
import * as Haptics from "expo-haptics";
import * as Print from "expo-print";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import { useRef, useState } from "react";
import {
  AccessibilityInfo,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import ViewShot, { type ViewShotRef } from "react-native-view-shot";
import { useTransferQuery } from "../api";
import {
  buildReceiptHtml,
  receiptAccountLine,
  receiptHeadlineLabel,
  receiptTimestampFor,
} from "../receiptHtml";
import { transferStatusChip } from "../transferStatus";

const scallopCount = 13;

export const ReceiptScreen = () => {
  const router = useRouter();
  const stacked = useWindowDimensions().fontScale >= fontScale.stackedLayout;
  const { id } = useLocalSearchParams<{ id?: string }>();
  const transferId = typeof id === "string" ? id : undefined;

  const transferQuery = useTransferQuery(transferId, { poll: false });
  const transfer = transferQuery.data;

  const firstName = useProfileStore((state) => state.firstName);
  const lastName = useProfileStore((state) => state.lastName);
  const senderName =
    [firstName, lastName].filter(Boolean).join(" ").trim() || "Amara Okafor";

  const shotRef = useRef<ViewShotRef>(null);
  const [exportingMode, setExportingMode] = useState<"pdf" | "image" | null>(
    null,
  );
  const [exportError, setExportError] = useState<string | null>(null);

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/home");
  };

  const shareFile = async (
    uri: string,
    mimeType: string,
    uti: string,
    reference: string,
  ): Promise<void> => {
    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      setExportError("Sharing isn’t available on this device.");
      return;
    }
    await Sharing.shareAsync(uri, {
      mimeType,
      UTI: uti,
      dialogTitle: `Fika receipt ${reference}`,
    });
    void Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success,
    ).catch(() => undefined);
    AccessibilityInfo.announceForAccessibility("Receipt ready to share.");
  };

  const handleSavePdf = async () => {
    if (!transfer || exportingMode !== null) return;
    setExportError(null);
    setExportingMode("pdf");
    try {
      const html = buildReceiptHtml(transfer, senderName);
      const { uri } = await Print.printToFileAsync({ html });
      await shareFile(uri, "application/pdf", "com.adobe.pdf", transfer.reference);
    } catch {
      setExportError("We couldn’t create the PDF receipt. Try again.");
    } finally {
      setExportingMode(null);
    }
  };

  const handleShareImage = async () => {
    if (!transfer || exportingMode !== null) return;
    setExportError(null);
    setExportingMode("image");
    try {
      const uri = await shotRef.current?.capture?.();
      if (!uri) throw new Error("Receipt image capture failed.");
      await shareFile(uri, "image/png", "public.png", transfer.reference);
    } catch {
      setExportError("We couldn’t create the receipt image. Try again.");
    } finally {
      setExportingMode(null);
    }
  };

  if (!transferId) {
    return (
      <Screen
        title="Receipt"
        onBack={handleBack}
      >
        <EmptyState
          title="Receipt not found"
          description="Open a transfer from Home or Activity to view its receipt."
          action={{ label: "Back to home", onPress: handleBack }}
        />
      </Screen>
    );
  }

  if (transferQuery.isLoading) {
    return (
      <Screen
        title="Receipt"
        onBack={handleBack}
      >
        <Skeleton
          height={size.skeletonBalanceCard}
          width="100%"
        />
        <Skeleton
          height={size.skeletonDetailsCard}
          width="100%"
        />
      </Screen>
    );
  }

  if (transferQuery.isError || !transfer) {
    return (
      <Screen
        title="Receipt"
        onBack={handleBack}
      >
        <ErrorState
          title="We couldn’t load this receipt"
          description="Check your connection and try again."
          onRetry={() => void transferQuery.refetch()}
        />
      </Screen>
    );
  }

  const chip = transferStatusChip(transfer.status);
  const accountLine = receiptAccountLine(transfer);
  const showRate = transfer.send.currency !== transfer.receive.currency;
  const rowStyle = stacked ? styles.detailRowStacked : styles.detailRow;

  const detailRows: { label: string; value: string; bold?: boolean }[] = [
    { label: "To", value: transfer.recipientName },
    ...(accountLine ? [{ label: "Account", value: accountLine }] : []),
    { label: "From", value: senderName },
    { label: "You sent", value: formatMoney(transfer.send) },
    { label: "Fee", value: formatMoney(transfer.fee) },
    { label: "Total paid", value: formatMoney(transfer.total), bold: true },
    ...(showRate ? [{ label: "Rate", value: formatRate(transfer.rate) }] : []),
    { label: "Reference", value: transfer.reference, bold: true },
  ];

  const isBusy = exportingMode !== null;

  return (
    <Screen
      title="Receipt"
      onBack={handleBack}
      footer={
        <View style={styles.footerWrap}>
          {exportError ? (
            <Text
              accessibilityRole="alert"
              style={styles.exportError}
            >
              {exportError}
            </Text>
          ) : null}
          <View style={stacked ? styles.footerStacked : styles.footerRow}>
            <View style={styles.footerItem}>
              <Button
                label="Save PDF"
                variant="secondary"
                onPress={() => void handleSavePdf()}
                loading={exportingMode === "pdf"}
                disabled={isBusy}
              />
            </View>
            <View style={styles.footerItem}>
              <Button
                label="Share image"
                variant="primary"
                onPress={() => void handleShareImage()}
                loading={exportingMode === "image"}
                disabled={isBusy}
              />
            </View>
          </View>
        </View>
      }
    >
      <ViewShot
        ref={shotRef}
        options={{ format: "png", quality: 1 }}
        style={styles.captureFrame}
      >
        <View style={styles.ticket}>
          <View style={styles.brandRow}>
            <View
              style={styles.brandLockup}
              accessible={false}
            >
              <Svg
                width={size.receiptMark}
                height={size.receiptMark}
                viewBox="0 0 30 30"
              >
                <Circle
                  cx={15}
                  cy={15}
                  r={12.5}
                  fill="none"
                  stroke={color.accent.default}
                  strokeWidth={2.6}
                />
                <Path
                  d="M6.5 19.5 C 10 9, 19 8, 23.5 11"
                  fill="none"
                  stroke={color.text.primary}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                />
                <Circle
                  cx={23.5}
                  cy={11}
                  r={3}
                  fill={color.text.primary}
                />
              </Svg>
              <Text style={styles.wordmark}>fika</Text>
            </View>
            <StatusChip
              status={chip.tone}
              label={chip.label}
            />
          </View>

          <View style={styles.summary}>
            <Text style={styles.eyebrow}>{receiptHeadlineLabel(transfer)}</Text>
            <AmountText
              money={transfer.receive}
              size="amountXl"
              fit
            />
            <Text style={styles.dateText}>
              {formatReceiptDateTime(receiptTimestampFor(transfer))}
            </Text>
          </View>

          <View style={styles.dashedDivider} />

          <View style={styles.details}>
            {detailRows.map((row) => (
              <View
                key={row.label}
                style={rowStyle}
              >
                <Text style={styles.detailLabel}>{row.label}</Text>
                <Text
                  style={[
                    styles.detailValue,
                    stacked && styles.detailValueStacked,
                    row.bold && styles.detailValueBold,
                  ]}
                >
                  {row.value}
                </Text>
              </View>
            ))}
          </View>

          <Text style={styles.disclaimer}>
            Fika is a demo app. This receipt is for illustration and is not
            proof of payment.
          </Text>

          <View
            accessible={false}
            style={styles.scallopRow}
          >
            {Array.from({ length: scallopCount }, (_, index) => (
              <View
                key={index}
                style={styles.scallop}
              />
            ))}
          </View>
        </View>
      </ViewShot>
    </Screen>
  );
};

const styles = StyleSheet.create({
  captureFrame: {
    backgroundColor: color.bg.app,
  },
  ticket: {
    position: "relative",
    backgroundColor: color.surface.card,
    borderRadius: radius.default,
    paddingHorizontal: space.xl,
    paddingTop: space.xl,
    paddingBottom: space.xxl,
    gap: space.lg,
    overflow: "hidden",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.md,
  },
  brandLockup: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
  },
  wordmark: {
    ...text.amountSm,
    fontFamily: fontFamily.displayBold,
    color: color.text.primary,
    letterSpacing: -0.5,
  },
  summary: {
    gap: space.xs,
  },
  eyebrow: {
    ...text.caption,
    color: color.text.secondary,
  },
  dateText: {
    ...text.caption,
    color: color.text.secondary,
    fontVariant: ["tabular-nums"],
  },
  dashedDivider: {
    borderTopWidth: border.hairline,
    borderStyle: "dashed",
    borderColor: color.surface.sheetHandle,
  },
  details: {
    gap: space.md,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: space.md,
  },
  detailRowStacked: {
    gap: space.xxs,
  },
  detailLabel: {
    ...text.label,
    color: color.text.secondary,
  },
  detailValue: {
    ...text.label,
    fontFamily: fontFamily.bodyMedium,
    color: color.text.primary,
    textAlign: "right",
    flexShrink: 1,
    fontVariant: ["tabular-nums"],
  },
  detailValueStacked: {
    textAlign: "left",
  },
  detailValueBold: {
    fontFamily: fontFamily.bodySemibold,
  },
  disclaimer: {
    ...text.chip,
    fontFamily: fontFamily.body,
    color: color.text.secondary,
  },
  scallopRow: {
    position: "absolute",
    left: space.xs,
    right: space.xs,
    bottom: -(size.receiptScallop / 2),
    flexDirection: "row",
    justifyContent: "space-between",
  },
  scallop: {
    width: size.receiptScallop,
    height: size.receiptScallop,
    borderRadius: radius.full,
    backgroundColor: color.bg.app,
  },
  footerWrap: {
    gap: space.sm,
  },
  exportError: {
    ...text.caption,
    color: color.text.danger,
    textAlign: "center",
  },
  footerRow: {
    flexDirection: "row",
    gap: space.md,
  },
  footerStacked: {
    gap: space.md,
  },
  footerItem: {
    flex: 1,
  },
});
