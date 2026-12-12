# Fika — Screen map

Design canvas: https://claude.ai/artifact/XVgvLPodbQTbvRXZaNrZgu. The number and artboard name in brackets match the canvas and the exported images in `design/screens/` (e.g. `03-send-amount.png`).
Every screen handles loading, empty, error and success states, even where the design only shows success. Rows 22–27 are the reference designs for those states.

## Send flow

| #   | Screen [artboard]          | Route                         | Purpose                                                                       | Key states / notes                                                                                                                                                              |
| --- | -------------------------- | ----------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01  | Welcome [Main]             | `/(onboarding)/welcome`       | Dark globe intro, "Money that arrives."                                       | Animated on launch (bottom elements slide down top-to-bottom, then globe zooms and rotates to Africa); Reduce Motion → fade. Get started → 08; "I already have an account" → 19 |
| 02  | Home [Home]                | `/(tabs)/home`                | Naira balance + other wallets, quick actions, today's rates, recent transfers | Bell → 21; quick actions → 03, 16, 17, 18; first-time/offline → 27                                                                                                              |
| 03  | Send · amount [SendAmount] | `/send/amount`                | Recipient, you send, rate-lock pill, they get, fee breakdown                  | Two-way entry, live 30s lock; currency pill → 28; "Change" → 12; over balance → 23                                                                                              |
| 04  | Review [Review]            | `/send/review`                | Full summary, reason, rate-lock bar                                           | Reason → 30; expired quote → 22; Confirm → 05                                                                                                                                   |
| 05  | Confirm [Confirm]          | `/send/confirm` (modal sheet) | Biometrics first, PIN fallback                                                | expo-local-authentication; wrong PIN → 24; 5 failures → 30-min lock                                                                                                             |
| 06  | Sent [Sent]                | `/send/sent`                  | Dark success: check, Lagos → Accra arc, "On its way."                         | Starts the Live Activity; Track → 07 (replaces stack); Share receipt → 20                                                                                                       |
| 07  | Tracking [Tracking]        | `/transfers/[id]`             | Status hero, route line, timeline, reference                                  | Polls status; failed/refunded → 26                                                                                                                                              |

## Onboarding

| #   | Screen                     | Route                      | Purpose                    | Key states / notes                                                     |
| --- | -------------------------- | -------------------------- | -------------------------- | ---------------------------------------------------------------------- |
| 08  | Sign up [SignUp]           | `/(onboarding)/sign-up`    | Country + phone number     | Formik + Yup; country → 29                                             |
| 09  | Verify phone [VerifyPhone] | `/(onboarding)/verify`     | 6-digit code               | Auto-advance, paste, `textContentType="oneTimeCode"`, resend countdown |
| 10  | Create PIN [CreatePin]     | `/(onboarding)/create-pin` | 4-digit PIN, custom keypad | Confirm step; reject 1234/0000/birth year                              |
| 11  | Biometrics [Biometrics]    | `/(onboarding)/biometrics` | Opt in to biometrics       | Hidden if no biometrics enrolled                                       |

## Recipients, activity & profile

| #   | Screen                       | Route                 | Purpose                                                    | Key states / notes                               |
| --- | ---------------------------- | --------------------- | ---------------------------------------------------------- | ------------------------------------------------ |
| 12  | Recipients [Recipients]      | `/send/recipients`    | Search, saved list, add new                                | Empty state for first-time users                 |
| 13  | Add recipient [AddRecipient] | `/send/add-recipient` | Country, payout method, number → name lookup               | Must show the name before saving; not found → 25 |
| 14  | Activity [Activity]          | `/(tabs)/activity`    | Filterable history grouped by day                          | All · Sent · Received · Converted; FlashList     |
| 15  | Profile [Settings]           | `/(tabs)/profile`     | Identity, daily limit, security switches, support, log out | "Raise your limit" → 33                          |

## Wallet, unlock & receipt

| #   | Screen               | Route                     | Purpose                                                             | Key states / notes                                                                                            |
| --- | -------------------- | ------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 16  | Add money [AddMoney] | `/wallet/add`             | Fika account number (copy), name, bank; debit card and USSD options | Share account details; demo bank name only                                                                    |
| 17  | Convert [Convert]    | `/wallet/convert`         | From/To wallets, swap, rate lock, no fee, new balance               | Same rate-lock hook as 03; result shows in Activity                                                           |
| 18  | Request [Request]    | `/wallet/request`         | Request from a contact, amount in ₦ with ≈ payer amount, note       | Payer gets an in-app request or a payment link                                                                |
| 19  | Unlock [Unlock]      | `/unlock`                 | Returning user: dark, PIN + biometrics key                          | Root layout sends here when a session exists but is locked; deep links wait until unlock                      |
| 20  | Receipt [Receipt]    | `/transfers/[id]/receipt` | Ticket-style receipt; Save PDF / Share image                        | Render to image with `react-native-view-shot`, PDF with `expo-print`; "demo, not proof of payment" line stays |

## Notifications, errors & empty states

| #   | Screen                                  | Route / where    | Purpose                                                                      |
| --- | --------------------------------------- | ---------------- | ---------------------------------------------------------------------------- |
| 21  | Notifications [Notifications]           | `/notifications` | Today / Earlier, unread dots; items deep-link to their screen                |
| 22  | Rate changed [RateExpired]              | Sheet over 04    | Old vs new amount, "nothing has been sent", accept or cancel                 |
| 23  | Not enough balance [AmountError]        | State of 03      | Red field, exact shortfall, Add money link, Send max chip, Continue disabled |
| 24  | Wrong PIN [WrongPin]                    | State of 05      | Red dots, tries left, Forgot PIN                                             |
| 25  | Account not found [LookupFailed]        | State of 13      | Red field, explanation, Try again / Use bank account, Save disabled          |
| 26  | Transfer refunded [TransferFailed]      | Variant of 07    | Failed step with reason, refund step, Get help / Try again                   |
| 27  | Home · first time + offline [HomeEmpty] | Variant of 02    | Offline banner, ₦0.00, "No transfers yet" card                               |

Offline banner rule: show it on any screen when the network drops; block sending, never queue a payment.

## Pickers & brand

| #   | Item                           | Where                | Notes                                                                                                                                                                                                                                                           |
| --- | ------------------------------ | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 28  | Wallet picker [CurrencyPicker] | Sheet from 03        | Wallets with balances; selected = navy check                                                                                                                                                                                                                    |
| 29  | Country picker [CountryPicker] | Sheet from 08 and 13 | Search + Ghana, Kenya, South Africa with dialling codes                                                                                                                                                                                                         |
| 30  | Reason picker [ReasonPicker]   | Sheet from 04        | Explains why it's asked and that the recipient won't see it                                                                                                                                                                                                     |
| 31  | Launch screen [LaunchScreen]   | Native               | **iOS:** plain `palette.night`, nothing else, so it hands off to 01/19 with no jump (Apple: launch screen ≈ first screen, not branding). **Android 12+:** system splash with the app icon on `palette.night`. Configure in `app.json` via `expo-splash-screen`. |
| 32  | App icon [AppIcon]             | Native               | Amber ring + white route mark on night navy; provide default, dark and tinted iOS variants                                                                                                                                                                      |

## ID verification & dev tools

| #   | Screen                         | Route                  | Purpose                                            | Key states / notes                                   |
| --- | ------------------------------ | ---------------------- | -------------------------------------------------- | ---------------------------------------------------- |
| 33  | Raise your limit [RaiseLimit]  | `/verify`              | Tier 1 vs Tier 2, what you'll need, privacy note   | Demo tiers: ₦2,000,000 → ₦10,000,000 per day         |
| 34  | Choose ID [ChooseId]           | `/verify/id`           | Step 1/3: ID type + NIN entry                      | Formik + Yup: NIN is exactly 11 digits               |
| 35  | Selfie check [Selfie]          | `/verify/selfie`       | Step 2/3: camera with oval guide, liveness prompts | expo-camera; mocked liveness; photo fallback         |
| 36  | Checking [IdReview]            | `/verify/status`       | Step 3/3: checks ticked, final review pending      | Notification when approved; limit updates on Profile |
| 37  | Demo scenarios [ScenarioPanel] | Dev-only sheet (shake) | Network speed + failure switches + reset           | `__DEV__` only; reads/writes `mocks/scenarios.ts`    |

## Widgets & Live Activity

| Surface [artboard]                              | Notes                                             |
| ----------------------------------------------- | ------------------------------------------------- |
| Small widget [WidgetSmall / WidgetSmallDark]    | Rate + daily change; opens Send                   |
| Medium widget [WidgetMedium / WidgetMediumDark] | 4 actions → 03, 16, 17, 18 + latest transfer → 07 |
| Live Activity [LiveActivity / LiveActivityDark] | Transfer progress on the Lock Screen              |
| Dynamic Island [IslandExpanded / IslandCompact] | Expanded + compact; minimal = progress ring only  |

Full rules: `WIDGETS.md`.
