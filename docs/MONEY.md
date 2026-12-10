# Fika — Money, rates & transfers

Getting money wrong is the one bug Fika can't have. Follow these rules exactly.

## 1. Representation

```ts
export type CurrencyCode = 'NGN' | 'GHS' | 'KES' | 'ZAR';

export type Money = {
  amountMinor: number;   // integer: kobo, pesewas, cents
  currency: CurrencyCode;
};
```

- **Never store or calculate money as a float.** `₦501,500.00` is `{ amountMinor: 50150000, currency: 'NGN' }`.
- All four currencies use 2 minor digits. Keep the digit count in currency metadata anyway, so adding a currency stays safe.
- Exchange rates are decimals by nature: keep them as **strings** from the API (e.g. `"135.42"`), and convert with a fixed scale inside `lib/money` only.
- Rounding: convert at the end, round **half-up** on the recipient amount, and show the user exactly the rounded number that will be sent.

## 2. Currency metadata (`lib/money/currencies.ts`)

| Code | Symbol | Country | Minor digits | Example |
|---|---|---|---|---|
| NGN | ₦ | Nigeria | 2 | ₦501,500.00 |
| GHS | ₵ | Ghana | 2 | ₵3,692.22 |
| KES | KSh | Kenya | 2 | KSh25,000.00 |
| ZAR | R | South Africa | 2 | R3,500.00 |

## 3. Formatting

- One function: `formatMoney(money, { decimals?: boolean })` in `lib/money/format.ts`.
- Format: symbol + grouped number, no space, 2 decimals (`₵3,692.22`).
- Don't rely on `Intl.NumberFormat#formatToParts`: it is missing or unreliable on some JS engines. Group digits manually inside `formatMoney` and unit-test it.
- Signed amounts in Activity: `+₵450.00` for money in, plain for sent (the meta line shows `−₦501,500.00` debited).

## 4. Quotes & the rate lock

```ts
export type Quote = {
  id: string;
  send: Money;            // what the user types
  fee: Money;             // in send currency
  total: Money;           // send + fee
  receive: Money;         // what the recipient gets
  rate: string;           // "135.42" = 1 receive unit costs 135.42 send units
  expiresAt: number;      // epoch ms, 30s after creation
};
```

- The rate is locked for `motion.rateLockSeconds` (30s). The UI counts down from `expiresAt`, **never** from a ticking counter, so it stays correct after the app is backgrounded.
- On expiry: request a new quote automatically. If the receive amount changes, show the old and new amounts and ask the user to confirm again. Never send with an expired quote.
- Two-way entry: the user can type the send amount OR the receive amount; the other side is derived from the quote.

## 5. Sending: never twice

- When the send flow starts, `useSendDraftStore` creates an **`idempotencyKey`** (UUID v4). It is reused for every retry of that transfer and cleared only after success or when the user abandons the draft.
- The confirm action disables itself on first press (`loading` state).
- If `createTransfer` times out: **don't resend blindly**. Poll `getTransfer` (or retry with the same key, which returns the existing transfer).
- Never queue a payment offline to send later. If offline, block the action and say so.

## 6. Transfer lifecycle

```ts
export type TransferStatus =
  | 'created'
  | 'paid'            // debited from wallet
  | 'converted'       // FX done at locked rate
  | 'payout_pending'  // sending to bank / mobile money
  | 'delivered'
  | 'failed'
  | 'refunded';
```

| Status | Chip label | Chip tone | Timeline step |
|---|---|---|---|
| created / paid / converted / payout_pending | On its way | pending (amber) | current step pulses |
| delivered | Delivered | success | all done |
| failed | Failed | danger | failed step shows reason |
| refunded | Refunded | neutral | shows "money returned" |

Tracking polls `getTransfer` every 3s while the screen is focused and the status isn't final, backing off to 10s after a minute.

## 7. Recipients & account lookup

- Payout methods: `mobile_money` (usually minutes) and `bank_account` (same day).
- After the number is entered, call `lookupAccount` and show the returned name in a confirmation box. The user must see the name before saving.
- Mask stored numbers in lists: `+233 24 ••• 5871`, `••• 4410`.

## 8. Limits & verification

- Daily send limit by tier (demo: ₦2,000,000). Show usage as a progress bar on Profile.
- Over-limit amounts are blocked on the amount screen with an inline message and a link to raise the limit.

## 9. Demo data (fictional)

- User: Amara Okafor, +234 803 ••• 4567, Naira wallet ₦1,284,500.00; ₵2,410.50; KSh18,200.00; R960.00.
- Rates per ₦: 1 GHS = 135.42, 1 KES = 11.62, 1 ZAR = 84.70. Fee: ₦1,500 flat.
- Recipients: Kwame Mensah (Ghana, mobile money), Wanjiru Kamau (Kenya, bank), Thabo Nkosi (South Africa, bank), Ama Owusu (Ghana, bank), Otieno Odhiambo (Kenya, mobile money).
- Hero transfer: ₦500,000 → ₵3,692.22 to Kwame, fee ₦1,500, total ₦501,500, ref FK-7Q2M-91X4.
