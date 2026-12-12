# Fika — Architecture & separation of concerns

## 1. Folder structure

```
src/
  app/                          # Expo Router — routes ONLY
    _layout.tsx                 # fonts, QueryClientProvider, theme, auth gate
    (onboarding)/               # welcome, sign-up, verify, create-pin, biometrics
    (tabs)/                     # home, activity, profile (+ _layout with TabBar)
    send/                       # amount, recipients, add-recipient, review, confirm, sent
    transfers/[id].tsx          # tracking (+ [id]/receipt.tsx)
    wallet/                     # add, convert, request
    verify/                     # raise limit, choose ID, selfie, status
    unlock.tsx  notifications.tsx
  features/
    onboarding/  home/  send/  transfers/  recipients/  profile/  wallet/  verify/  notifications/
      screens/                  # <SendAmountScreen/> — composes components + hooks
      components/               # feature-specific UI (RateLockPill, FeeBreakdown)
      hooks/                    # useRateLock, useSendDraft — logic, no JSX
      api/                      # TanStack Query hooks: useQuoteQuery, useCreateTransfer
      store/                    # Zustand slices owned by this feature
      schemas/                  # Yup schemas for this feature's forms
      types.ts
  components/ui/                # design-system primitives (no business logic)
  theme/                        # tokens.ts + index.ts
  lib/
    api/                        # FikaApi interface, client factory, query keys
    money/                      # minor units, formatting, currency metadata
    auth/                       # PIN hashing, biometrics wrapper, session
    storage/                    # Expo SQLite + SecureStore wrappers
    utils/                      # small pure helpers
  mocks/
    db.ts  fixtures/  scenarios.ts  latency.ts  mockApi.ts
  widgets/                      # sharedData.ts (JSON contract), deepLinks.ts, android/
targets/widget/                 # iOS WidgetKit + ActivityKit (SwiftUI)
modules/live-activity/          # local Expo module wrapping ActivityKit
```

## 2. Layer rules (who may import whom)

```
app (routes) ──► features/*/screens ──► features/*/components ──► components/ui ──► theme
                         │                     │
                         ▼                     ▼
                features/*/hooks ──► features/*/api ──► lib/api ──► mocks (dev)
                         │
                         ▼
                features/*/store, lib/money, lib/auth, lib/storage
```

| Layer | Can do | Must not |
|---|---|---|
| `app/` routes | Read route params, render one feature screen | Contain UI, state, or data fetching |
| `screens/` | Compose components, call feature hooks, handle navigation | Call `lib/api` directly, hold complex logic |
| `components/ui` | Render from props, emit callbacks, use tokens | Fetch, read stores, know about transfers or money rules |
| feature `components/` | Feature-shaped UI (e.g. `FeeBreakdown`) | Fetch data — receive it via props |
| `hooks/` | Business logic, derived state, timers | Return JSX |
| `api/` | Wrap `FikaApi` in TanStack Query hooks, own query keys | Format values for display |
| `store/` | Client-only state (drafts, prefs) | Duplicate server data that Query already caches |
| `lib/` | Pure, framework-light utilities | Import from `features/` |

Cross-feature imports go through a feature's `index.ts` only (e.g. `import { RecipientAvatar } from '@/features/recipients'`).

## 3. State: where does data go?

| Data | Home |
|---|---|
| Balances, quotes, recipients, transfers, activity | **TanStack Query** (server state from the mock API) |
| Send-flow draft (recipient, amount, quote id, idempotency key, reason) | **Zustand** `useSendDraftStore` in `features/send/store` |
| Prefs (hide balances, biometrics, auto-lock, onboarding step and pending signup) | Zustand + persisted to Expo SQLite key-value store |
| PIN hash, session token | SecureStore via `lib/auth` |
| Form input state | Formik (validated with a Yup schema from `features/*/schemas`) |
| Purely visual state (sheet open, PIN digits typed) | `useState` inside the component |

Query keys live in `lib/api/queryKeys.ts`:
```ts
export const queryKeys = {
  wallets: ['wallets'] as const,
  rates: (from: CurrencyCode) => ['rates', from] as const,
  quote: (draftId: string) => ['quote', draftId] as const,
  recipients: ['recipients'] as const,
  transfers: (filter: ActivityFilter) => ['transfers', filter] as const,
  transfer: (id: string) => ['transfer', id] as const,
};
```

## 4. The API boundary

Everything goes through one interface so the mock can later be swapped for a real backend by changing a single file.

```ts
// lib/api/types.ts
export type FikaApi = {
  getWallets: () => Promise<Wallet[]>;
  getRates: (from: CurrencyCode) => Promise<Rate[]>;
  createQuote: (input: QuoteInput) => Promise<Quote>;           // includes expiresAt
  getRecipients: () => Promise<Recipient[]>;
  lookupAccount: (input: AccountLookupInput) => Promise<AccountName>;
  createRecipient: (input: NewRecipient) => Promise<Recipient>;
  createTransfer: (input: CreateTransferInput) => Promise<Transfer>; // needs idempotencyKey
  getTransfer: (id: string) => Promise<Transfer>;
  listTransfers: (filter: ActivityFilter) => Promise<Transfer[]>;
};

// lib/api/client.ts
export const api: FikaApi = createMockApi(); // later: createHttpApi(baseUrl)
```

## 5. The mock API (`src/mocks`)

- **Latency:** every call waits 300–1200ms (`latency.ts`).
- **Persistence:** mock DB lives in the Expo SQLite key-value store so wallets, recipients and transfers survive app restarts.
- **Status engine:** a created transfer moves `created → paid → converted → payout_pending → delivered` on timers (seconds apart), so Tracking updates live.
- **Idempotency:** `createTransfer` stores results by `idempotencyKey`; the same key returns the same transfer instead of a duplicate.
- **Scenario panel (dev only):** shake the device to open a sheet with toggles: slow network, fail next request, timeout next request, rate changes mid-quote, account lookup fails, payout fails → refund. Scenarios are read by `mockApi.ts` before each call. Never ship this in production builds (`if (__DEV__)`).

## 6. Navigation map

Welcome → Sign up → Verify phone → Create PIN → Biometrics → **Home (tabs)**
Home → Send amount ⇄ Recipients → Add recipient
Send amount → Review → Confirm (sheet: biometrics / PIN) → Sent → Tracking
Home → Add money / Convert / Request; Home bell → Notifications
Profile → Raise your limit → Choose ID → Selfie → Checking
Sent / Tracking → Receipt
Cold start with a session → Unlock → Home (or the deep-linked route)
Tabs: Home · Send · Activity · Profile

- The send flow is a stack under `app/send/`; Confirm is presented as a modal sheet.
- After Sent, "Track transfer" **replaces** the send stack with `transfers/[id]` so Back goes Home, not back into the flow.
- Auth gate in the root layout: no session → onboarding group; session + locked → unlock screen.
- The root hydrates auth before hiding the splash, locks after the configured background timeout, and holds the active deep link until unlock.
- Onboarding progress and the pending signup phone are persisted so a cold start can resume the current step and request a fresh OTP challenge.

## 7. Widgets & Live Activity

- A transfer status change (from the mock engine) updates three places: the TanStack Query cache, the shared widget data (`writeWidgetData`), and the Live Activity (`liveActivity.update`). Do this in one hook, `useTransferSideEffects`, in `features/transfers/hooks` — not in screens.
- Deep links from widgets go through Expo Router; the auth gate holds the target route until unlock.
- Details and the data contract: `WIDGETS.md`.

## 8. Error, loading and empty states

Each screen handles all four. Use shared primitives: `<Skeleton/>` for loading, `<EmptyState/>`, `<ErrorState onRetry/>`. Query errors surface as inline messages near the action, plus a toast only for background failures.

## 9. Testing

- Unit-test `lib/money`, stores, mappers, and the mock status engine (Vitest/Jest).
- Component tests for PinPad, AmountInput, RateLockPill (React Native Testing Library).
- No snapshot tests of whole screens.
