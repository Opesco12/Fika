import { queryKeys, type Transfer, type TransferStatus } from "@/lib/api";
import { currencies, formatMoney, formatRate } from "@/lib/money";
import { getFirstName } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useEffect, useRef } from "react";
import { AccessibilityInfo } from "react-native";

export const announcementForTransferStatus = (transfer: Transfer): string => {
  const firstName = getFirstName(transfer.recipientName);
  const walletName = currencies[transfer.total.currency].walletName;

  switch (transfer.status) {
    case "created":
      return `Transfer created for ${transfer.recipientName}.`;
    case "paid":
      return `Payment received. ${formatMoney(transfer.total)} taken from your ${walletName}.`;
    case "converted":
      return `Converted at ${formatRate(transfer.rate)}.`;
    case "payout_pending":
      return `Sending ${formatMoney(transfer.receive)} to ${firstName}.`;
    case "delivered":
      return `Transfer delivered. ${formatMoney(transfer.receive)} arrived for ${transfer.recipientName}.`;
    case "failed":
      return `Payout failed for ${transfer.recipientName}. Returning ${formatMoney(transfer.total)} to your ${walletName}.`;
    case "refunded":
      return `Transfer refunded. ${formatMoney(transfer.total)} is back in your ${walletName}.`;
  }
};

const playStatusHaptic = (status: TransferStatus): void => {
  if (status === "delivered") {
    void Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success,
    ).catch(() => undefined);
    return;
  }
  if (status === "failed") {
    void Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Error,
    ).catch(() => undefined);
    return;
  }
  if (status === "refunded") {
    void Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Warning,
    ).catch(() => undefined);
    return;
  }
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
    () => undefined,
  );
};

/**
 * Fires haptics, screen-reader announcements, and query refreshes once per
 * transfer status transition (never on initial mount or duplicate renders).
 */
export const useTransferSideEffects = (transfer: Transfer | undefined): void => {
  const queryClient = useQueryClient();
  const lastSeenRef = useRef<{ id: string; status: TransferStatus } | null>(
    null,
  );

  useEffect(() => {
    if (!transfer) return;

    const previous = lastSeenRef.current;
    if (!previous || previous.id !== transfer.id) {
      lastSeenRef.current = { id: transfer.id, status: transfer.status };
      return;
    }

    if (previous.status === transfer.status) return;
    lastSeenRef.current = { id: transfer.id, status: transfer.status };

    playStatusHaptic(transfer.status);
    AccessibilityInfo.announceForAccessibility(
      announcementForTransferStatus(transfer),
    );

    void queryClient.invalidateQueries({
      queryKey: queryKeys.transfers("all"),
    });
    void queryClient.invalidateQueries({
      queryKey: queryKeys.transfers(transfer.activityType),
    });
    if (transfer.status === "delivered" || transfer.status === "refunded") {
      void queryClient.invalidateQueries({ queryKey: queryKeys.wallets });
    }

    // TODO(phase 7): writeWidgetData(...) and liveActivity.update(...) on status transition.
  }, [queryClient, transfer]);
};
