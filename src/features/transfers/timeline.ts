import type { TimelineStep, TimelineStepState } from "@/components/ui";
import type { RecipientCountry, Transfer, TransferStatus } from "@/lib/api";
import { currencies, formatMoney, formatRate } from "@/lib/money";
import { formatTimelineTimestamp, getFirstName } from "@/lib/utils";

const regularOrder: readonly TransferStatus[] = [
  "created",
  "paid",
  "converted",
  "payout_pending",
  "delivered",
];

const receiveCurrencyNoun = (code: Transfer["receive"]["currency"]): string => {
  switch (code) {
    case "GHS":
      return "cedi";
    case "KES":
      return "shillings";
    case "ZAR":
      return "rand";
    case "NGN":
      return "naira";
  }
};

export const destinationCityForTransfer = (
  transfer: Pick<Transfer, "recipientCity" | "recipientCountry">,
): string => {
  if (transfer.recipientCity) return transfer.recipientCity;
  const country: RecipientCountry | undefined = transfer.recipientCountry;
  switch (country) {
    case "GH":
      return "Accra";
    case "KE":
      return "Nairobi";
    case "ZA":
      return "Johannesburg";
    default:
      return "Destination";
  }
};

export const routeProgressForStatus = (status: TransferStatus): number => {
  switch (status) {
    case "created":
      return 0.15;
    case "paid":
      return 0.35;
    case "converted":
      return 0.55;
    case "payout_pending":
      return 0.75;
    case "delivered":
      return 1;
    case "failed":
    case "refunded":
      return 0.75;
  }
};

const stepStateAt = (
  stepIndex: number,
  currentIndex: number,
  isDelivered: boolean,
): TimelineStepState => {
  if (isDelivered) return "done";
  if (stepIndex < currentIndex) return "done";
  if (stepIndex === currentIndex) return "current";
  return "pending";
};

const timestampForStep = (
  transfer: Transfer,
  status: TransferStatus,
  state: TimelineStepState,
  now: number,
): string | undefined => {
  if (state === "pending") return undefined;
  const recorded =
    transfer.statusTimestamps?.[status] ??
    (status === "created" ? transfer.createdAt : undefined);
  if (state === "current") {
    return status === "payout_pending"
      ? "Now"
      : recorded !== undefined
        ? formatTimelineTimestamp(recorded, now)
        : "Now";
  }
  return recorded !== undefined ? formatTimelineTimestamp(recorded, now) : undefined;
};

export const buildTransferTimeline = (
  transfer: Transfer,
  now: number = Date.now(),
): TimelineStep[] => {
  const firstName = getFirstName(transfer.recipientName);
  const walletName = currencies[transfer.total.currency].walletName;
  const isSameCurrency = transfer.send.currency === transfer.receive.currency;
  const payoutLabel =
    transfer.recipientPayoutMethod === "bank_account"
      ? "bank account"
      : "mobile money";
  const payoutWaitCopy =
    transfer.recipientPayoutMethod === "bank_account"
      ? "This step usually completes the same day"
      : "This step usually takes a few minutes";

  if (transfer.status === "failed" || transfer.status === "refunded") {
    const isRefunded = transfer.status === "refunded";
    const feeSuffix =
      transfer.fee.amountMinor > 0 ? ", including the fee" : "";
    const failureReason =
      transfer.failureReason ??
      `The name on the account didn’t match ${transfer.recipientName}`;

    return [
      {
        id: "created",
        label: "Transfer created",
        time: timestampForStep(transfer, "created", "done", now),
        state: "done",
      },
      {
        id: "paid",
        label: "Payment received",
        meta: `${formatMoney(transfer.total)} from your ${walletName}`,
        time: timestampForStep(transfer, "paid", "done", now),
        state: "done",
      },
      {
        id: "converted",
        label: isSameCurrency
          ? `Ready in ${receiveCurrencyNoun(transfer.receive.currency)}`
          : `Converted to ${receiveCurrencyNoun(transfer.receive.currency)}`,
        meta: isSameCurrency
          ? "No currency conversion needed"
          : `At ${formatRate(transfer.rate)}`,
        time: timestampForStep(transfer, "converted", "done", now),
        state: "done",
      },
      {
        id: "failed",
        label: "Payout failed",
        meta: failureReason,
        time: timestampForStep(transfer, "failed", "done", now),
        state: "failed",
      },
      isRefunded
        ? {
            id: "refunded",
            label: "Refunded",
            meta: `${formatMoney(transfer.total)} returned${feeSuffix}`,
            time: timestampForStep(transfer, "refunded", "done", now),
            state: "refunded",
          }
        : {
            id: "refunding",
            label: "Returning your money",
            meta: `Returning ${formatMoney(transfer.total)} to your ${walletName}`,
            time: "Now",
            state: "current",
          },
    ];
  }

  const isDelivered = transfer.status === "delivered";
  const currentIndex = Math.max(0, regularOrder.indexOf(transfer.status));

  const createdState = stepStateAt(0, currentIndex, isDelivered);
  const paidState = stepStateAt(1, currentIndex, isDelivered);
  const convertedState = stepStateAt(2, currentIndex, isDelivered);
  const payoutState = stepStateAt(3, currentIndex, isDelivered);
  const deliveredState = stepStateAt(4, currentIndex, isDelivered);

  return [
    {
      id: "created",
      label: "Transfer created",
      time: timestampForStep(transfer, "created", createdState, now),
      state: createdState,
    },
    {
      id: "paid",
      label: "Payment received",
      meta: `${formatMoney(transfer.total)} from your ${walletName}`,
      time: timestampForStep(transfer, "paid", paidState, now),
      state: paidState,
    },
    {
      id: "converted",
      label: isSameCurrency
        ? `Ready in ${receiveCurrencyNoun(transfer.receive.currency)}`
        : `Converted to ${receiveCurrencyNoun(transfer.receive.currency)}`,
      meta: isSameCurrency
        ? "No currency conversion needed"
        : `At your locked rate, ${formatRate(transfer.rate)}`,
      time: timestampForStep(transfer, "converted", convertedState, now),
      state: convertedState,
    },
    {
      id: "payout_pending",
      label: `Sending to ${firstName}’s ${payoutLabel}`,
      meta: payoutWaitCopy,
      time: timestampForStep(transfer, "payout_pending", payoutState, now),
      state: payoutState,
    },
    {
      id: "delivered",
      label: "Delivered",
      meta: isDelivered
        ? `${formatMoney(transfer.receive)} arrived in ${firstName}’s ${payoutLabel}`
        : undefined,
      time: timestampForStep(transfer, "delivered", deliveredState, now),
      state: deliveredState,
    },
  ];
};
