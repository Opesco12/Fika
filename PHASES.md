# Fika — Build phases

Fika is built in **7 phases, one feature area at a time**. Each phase ends with something that runs, is tested, and is committed. Don't start the next phase until the current one meets its "Done when" list.

- Screen numbers match `docs/SCREENS.md` and the images in `design/screens/`.
- The current phase is set at the top of `AGENTS.md`. Agents only build what that phase lists. If a task needs something from a later phase, stub it and leave a `// TODO(phase N)` note.
- Each phase ends with a short entry in `docs/CHANGELOG.md`: what was built and any convention that changed.

---

## Phase 1 — Foundation

**Goal:** a running app shell with the design system, money utilities and mock API in place, so every later phase only builds features.

**Build**
- Expo project, TypeScript strict, `@/` alias, ESLint, test runner.
- `src/theme` wired in; fonts (Space Grotesk, Inter) loaded in the root layout; `react-native-svg` + Iconsax `Icon` wrapper.
- `components/ui` primitives: `Screen`, `Button`, `IconButton`, `Card`, `ListRow`, `Avatar`, `StatusChip`, `AmountText`, `CurrencyPill`, `TextField`, `FormTextField`, `Switch`, `FilterChips`, `Sheet`, `ProgressBar`, `Skeleton`, `EmptyState`, `ErrorState`, `OfflineBanner`.
- `lib/money` (types, currencies, `formatMoney`, parse, convert with rounding) with unit tests.
- `lib/api` interface + query keys; `mocks/` with an Expo SQLite-backed db, fixtures (demo user, wallets, rates, recipients, transfers) and the latency/failure engine.
- Expo Router skeleton: every route from `SCREENS.md` exists as a placeholder.
- A dev-only `/dev/ui` screen showing every primitive (handy for checking against the designs).
- App icon and splash config (31, 32).

**Done when:** the app boots to a placeholder; `/dev/ui` matches the design look; `formatMoney` and conversion tests pass; typecheck and lint are clean.

**LinkedIn idea:** "Before writing a single screen: my design tokens, a typed money module and a mock API that fails on purpose."

---

## Phase 2 — Onboarding & security

**Goal:** a new user can sign up and a returning user can unlock.

**Screens:** 01 Welcome (Skia globe), 08 Sign up, 29 Country sheet, 09 Verify phone, 10 Create PIN, 11 Biometrics, 19 Unlock.

**Build:** Formik + Yup forms; OTP input with paste and resend timer; `PinPad`/`PinDots`; PIN hashed in SecureStore; `expo-local-authentication`; session + auth gate in the root layout (no session → onboarding, locked → Unlock); auto-lock after inactivity; deep links held until unlock; Reduce Motion fallback for the globe.

**Done when:** fresh install → welcome → sign-up → PIN → biometrics → Home placeholder; kill and reopen → Unlock; wrong PIN shows an error; globe runs smoothly on a mid-range Android phone.

**LinkedIn idea:** "Building a dotted 3D globe in React Native with Skia" (short video of the welcome animation).

---

## Phase 3 — Home & wallets

**Goal:** the user sees their money and can move it between their own wallets.

**Screens:** 02 Home, 27 Home first time + offline, 16 Add money, 17 Convert, 18 Request, 28 Wallet sheet.

**Build:** wallets and rates queries; balance card with hide-balances preference (persisted); quick actions; recent transfers list; offline detection + banner; `useRateLock` hook (shared with Phase 4); convert flow through the mock API; copy/share account details.

**Done when:** Home shows demo balances, rates and recent transfers; hide-balances survives a restart; a conversion updates both wallets; offline banner appears with the network off.

**LinkedIn idea:** "Never store money as a float" — the minor-units approach, with the formatter tests.

---

## Phase 4 — Recipients & the send flow

**Goal:** the user can pick or add a recipient and get to a locked, reviewed quote.

**Screens:** 12 Recipients, 13 Add recipient, 25 Account not found, 03 Send amount, 23 Not enough balance, 04 Review, 30 Reason sheet, 22 Rate changed.

**Build:** recipients query + create; account-name lookup with failure state; send-draft Zustand store with idempotency key; two-way amount entry; quotes with `expiresAt`; live rate-lock pill and bar; re-quote sheet with old vs new amounts; balance and daily-limit validation.

**Done when:** add a Ghana recipient → enter an amount → wait out the lock → see the re-quote → reach Review with correct totals; over-balance and lookup-failed states work through the scenario toggles.

**LinkedIn idea:** "How a 30-second rate lock works in a payments app (and why the timer uses timestamps)."

---

## Phase 5 — Confirm, transfer & tracking

**Goal:** money "moves" end to end and the user can follow it.

**Screens:** 05 Confirm, 24 Wrong PIN, 06 Sent, 07 Tracking, 26 Transfer refunded, 20 Receipt.

**Build:** confirm sheet (biometrics first, PIN fallback, attempt limit + lockout); `createTransfer` with idempotency (double tap, timeout → status check, never a resend); mock status engine; tracking timeline with polling/backoff; success animation; `useTransferSideEffects` hook; receipt as image (`react-native-view-shot`) and PDF (`expo-print`).

**Done when:** a transfer goes created → delivered on its own while Tracking updates live; forcing a timeout never creates a second transfer; the "payout fails" scenario ends as refunded with the money back; a receipt can be shared.

**LinkedIn idea:** "How I made sure a bad network in Lagos never sends money twice." (the idempotency post)

---

## Phase 6 — Activity, notifications, profile & verification

**Goal:** everything around the core flow: history, alerts, settings and higher limits.

**Screens:** 14 Activity, 21 Notifications, 15 Profile & settings, 33 Raise your limit, 34 Choose ID, 35 Selfie check, 36 Checking.

**Build:** activity list with filters and day grouping (FlashList); notifications list with deep links and unread state (local notifications for transfer updates); settings switches persisted to Expo SQLite; change PIN; log out (clears data); ID flow with NIN validation (Yup), `expo-camera` selfie with mocked liveness, pending → approved limit change.

**Done when:** every transfer from Phases 3–5 appears in Activity with the right status; tapping a notification opens the right screen; the ID flow raises the daily limit shown on Profile; log out returns to Welcome with no data left.

**LinkedIn idea:** a 30-second walkthrough of the full app.

---

## Phase 7 — Widgets, Live Activity & polish

**Goal:** the native extras that make the case study stand out, plus a final quality pass.

**Screens:** small and medium widgets, Live Activity, Dynamic Island (`design/screens/widget-*`), 37 Demo scenarios.

**Build:** iOS widget target with `@bacons/apple-targets` (SwiftUI) and the shared-data contract; Android widgets with `react-native-android-widget`; Live Activity module (start/update/end from transfer status); widget deep links; complete the dev scenario panel; accessibility pass (labels, Dynamic Type, contrast, screen reader order); Reduce Motion pass; performance pass on a mid-range Android phone; EAS builds for both platforms.

**Done when:** widgets show the latest rate and transfer and open the right screens; a transfer shows on the Lock Screen and in the Dynamic Island until delivered; the accessibility and Reduce Motion checklists in `DESIGN.md` pass; signed builds install on real devices.

**LinkedIn idea:** "I shipped a home-screen widget and a Live Activity from an Expo app" (screen recording of the Lock Screen while a transfer moves).
