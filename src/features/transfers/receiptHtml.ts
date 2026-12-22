import { maskAccountNumber, payoutMethodLabel } from "@/features/recipients";
import type { Transfer } from "@/lib/api";
import { formatMoney, formatRate } from "@/lib/money";
import { formatReceiptDateTime, getFirstName } from "@/lib/utils";
import { color, palette } from "@/theme";
import { transferStatusChip } from "./transferStatus";

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const receiptTimestampFor = (transfer: Transfer): number =>
  transfer.statusTimestamps?.delivered ??
  transfer.statusTimestamps?.refunded ??
  transfer.statusTimestamps?.[transfer.status] ??
  transfer.createdAt;

export const receiptHeadlineLabel = (transfer: Transfer): string => {
  const firstName = getFirstName(transfer.recipientName);
  if (transfer.status === "delivered") return `${firstName} received`;
  if (transfer.status === "refunded") return `Refunded for ${firstName}`;
  if (transfer.status === "failed") return `Failed for ${firstName}`;
  return `Sending to ${firstName}`;
};

export const receiptAccountLine = (transfer: Transfer): string | null => {
  if (!transfer.recipientAccountNumber && !transfer.recipientPayoutMethod) {
    return null;
  }
  const method = transfer.recipientPayoutMethod
    ? payoutMethodLabel(transfer.recipientPayoutMethod)
    : "Account";
  if (!transfer.recipientAccountNumber) return method;
  const masked = maskAccountNumber(
    transfer.recipientAccountNumber,
    transfer.recipientPayoutMethod ?? "bank_account",
  );
  return `${method} · ${masked}`;
};

export const buildReceiptHtml = (
  transfer: Transfer,
  senderName: string,
): string => {
  const chip = transferStatusChip(transfer.status);
  const chipColors = color.status[chip.tone];
  const accountLine = receiptAccountLine(transfer);
  const showRate = transfer.send.currency !== transfer.receive.currency;

  const rows: { label: string; value: string; bold?: boolean }[] = [
    { label: "To", value: transfer.recipientName },
    ...(accountLine ? [{ label: "Account", value: accountLine }] : []),
    { label: "From", value: senderName },
    { label: "You sent", value: formatMoney(transfer.send) },
    { label: "Fee", value: formatMoney(transfer.fee) },
    { label: "Total paid", value: formatMoney(transfer.total), bold: true },
    ...(showRate ? [{ label: "Rate", value: formatRate(transfer.rate) }] : []),
    { label: "Reference", value: transfer.reference, bold: true },
  ];

  const rowsMarkup = rows
    .map(
      (row) => `
        <div class="row">
          <span class="label">${escapeHtml(row.label)}</span>
          <span class="value ${row.bold ? "bold" : ""}">${escapeHtml(row.value)}</span>
        </div>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Fika receipt ${escapeHtml(transfer.reference)}</title>
<style>
  body {
    margin: 0;
    padding: 32px 24px;
    background: ${palette.sand50};
    color: ${palette.navy};
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-variant-numeric: tabular-nums;
  }
  .ticket {
    max-width: 440px;
    margin: 0 auto;
    background: ${palette.white};
    border-radius: 12px;
    padding: 24px 20px;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 18px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 20px;
    font-weight: 700;
    letter-spacing: -0.03em;
  }
  .chip {
    font-size: 12px;
    font-weight: 600;
    padding: 4px 8px;
    border-radius: 8px;
    color: ${chipColors.fg};
    background: ${chipColors.bg};
  }
  .eyebrow {
    font-size: 13px;
    color: ${palette.slate500};
    margin: 0 0 4px;
  }
  .amount {
    font-size: 36px;
    font-weight: 600;
    letter-spacing: -0.02em;
    margin: 0 0 4px;
  }
  .date {
    font-size: 13px;
    color: ${palette.slate500};
    margin: 0;
  }
  .divider {
    border: 0;
    border-top: 1px dashed ${palette.sand300};
    margin: 18px 0;
  }
  .rows {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .row {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    font-size: 14px;
  }
  .label {
    color: ${palette.slate500};
  }
  .value {
    font-weight: 500;
    text-align: right;
  }
  .bold {
    font-weight: 600;
  }
  .disclaimer {
    margin: 20px 0 0;
    font-size: 12px;
    line-height: 1.5;
    color: ${palette.slate500};
  }
</style>
</head>
<body>
  <div class="ticket">
    <div class="top">
      <div class="brand">
        <svg width="22" height="22" viewBox="0 0 30 30">
          <circle cx="15" cy="15" r="12.5" fill="none" stroke="${palette.amber500}" stroke-width="2.6" />
          <path d="M6.5 19.5 C 10 9, 19 8, 23.5 11" fill="none" stroke="${palette.navy}" stroke-width="2.6" stroke-linecap="round" />
          <circle cx="23.5" cy="11" r="3" fill="${palette.navy}" />
        </svg>
        <span>fika</span>
      </div>
      <span class="chip">${escapeHtml(chip.label)}</span>
    </div>
    <p class="eyebrow">${escapeHtml(receiptHeadlineLabel(transfer))}</p>
    <p class="amount">${escapeHtml(formatMoney(transfer.receive))}</p>
    <p class="date">${escapeHtml(formatReceiptDateTime(receiptTimestampFor(transfer)))}</p>
    <hr class="divider" />
    <div class="rows">${rowsMarkup}</div>
    <p class="disclaimer">Fika is a demo app. This receipt is for illustration and is not proof of payment.</p>
  </div>
</body>
</html>`;
};
