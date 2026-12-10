# Fika — Widgets, Live Activity & Dynamic Island

Design canvas, row "Widgets & Live Activity": https://claude.ai/artifact/XVgvLPodbQTbvRXZaNrZgu
These surfaces are **native code**, not React Native. React Native only writes the data they show and handles the links they open.

## 1. What we ship

| Surface | Platform | Content | Tap opens |
|---|---|---|---|
| Small widget | iOS (WidgetKit, SwiftUI) · Android (`react-native-android-widget`) | Today's rate: "1 Ghana cedi · ₦135.42", change "▲ 0.4% today", "Updated 21:04" | `fika://send` |
| Medium widget | iOS · Android | 4 action tiles (Send = amber, Add money, Convert, Request) + latest transfer row with status chip | Each tile its own link; transfer row → `fika://transfers/{id}` |
| Live Activity (Lock Screen) | iOS (ActivityKit) | "Sending to Kwame", amount, Lagos → Accra progress line, current step | `fika://transfers/{id}` |
| Dynamic Island | iOS (ActivityKit) | Expanded: recipient, amount (amber), progress line · Compact: Fika mark + amber progress ring · Minimal: progress ring | `fika://transfers/{id}` |
| Android counterpart of Live Activity | Android | Ongoing progress notification (Android 16 "Live Updates" style where available) | `fika://transfers/{id}` |

Each has a light and a dark variant (follows the system appearance). The Dynamic Island is always black.

## 2. Hard rules

1. **No balances on any widget, Live Activity or notification.** They're visible on the Lock Screen and in StandBy. Rates, statuses and the amount of a transfer the user just sent are fine.
2. **Widgets never move money.** Every tap is a deep link into the app, and the app's auth gate (PIN / biometrics) runs first.
3. **The small iOS widget has one tap target** (the whole widget). Multiple links only on medium and larger.
4. **Respect "Hide balances"** and log-out: on log-out, clear the shared data and end any running Live Activity.
5. Widgets show **stale-but-labelled** data ("Updated 21:04"), never a spinner.

## 3. Project layout

```
targets/
  widget/                    # iOS WidgetKit + ActivityKit extension (SwiftUI), via @bacons/apple-targets
    expo-target.config.js    # type: "widget", App Group entitlement, colors
    FikaWidgets.swift        # WidgetBundle: RateWidget (small), ActionsWidget (medium), TransferLiveActivity
    SharedData.swift         # decodes the JSON written by the app
    Theme.swift              # colours/fonts mirrored from src/theme/tokens.ts
modules/
  live-activity/             # small local Expo module: start / update / end the Live Activity
src/
  widgets/
    android/                 # react-native-android-widget components (RateWidget, ActionsWidget)
    sharedData.ts            # writeWidgetData(), the JSON contract below
    deepLinks.ts             # builds fika:// URLs; single source for widget links
```

- App Group: `group.<bundle-id>.shared` — the same ID in the app and the widget target entitlements.
- Keep `Theme.swift` in step with `src/theme/tokens.ts` by hand; note the token name next to each Swift colour.

## 4. Shared data contract

The app writes **one JSON string** to the App Group under the key `fika.widget`. Swift reads it as a `String` and decodes it with `JSONDecoder` — write a string, read a string (mixing `Data` and `String` types between the two sides is the most common cause of "widget shows nothing").

```ts
// src/widgets/sharedData.ts
export type WidgetData = {
  version: 1;
  rate: {
    from: 'NGN';
    to: 'GHS' | 'KES' | 'ZAR';
    display: string;          // "₦135.42" — preformatted with formatMoney
    changePct: string;        // "0.4" (signed: "-0.2")
    updatedAt: number;        // epoch ms
  } | null;
  latestTransfer: {
    id: string;
    title: string;            // "₵3,692.22 to Kwame"
    route: string;            // "Lagos → Accra · 10:42"
    status: 'pending' | 'success' | 'neutral' | 'danger';
    statusLabel: string;      // "On its way"
  } | null;
};
```

- Format values in TypeScript before writing (`formatMoney`), so Swift and Kotlin only display strings.
- Write after: app launch, a rates refresh, a transfer status change, log-out (write `rate: null, latestTransfer: null`).
- After writing, ask the system to reload widget timelines (`ExtensionStorage` from `@bacons/apple-targets` on iOS; `requestWidgetUpdate` from `react-native-android-widget` on Android).
- Widget timeline refresh: every 30 minutes; the app's writes trigger immediate reloads.

## 5. Deep links

Defined once in `src/widgets/deepLinks.ts`, handled by Expo Router (scheme `fika`).

| Link | Route |
|---|---|
| `fika://send` | `/send/amount` |
| `fika://add-money` | `/wallet/add` |
| `fika://convert` | `/wallet/convert` |
| `fika://request` | `/wallet/request` |
| `fika://transfers/{id}` | `/transfers/[id]` |

If the app is locked, the root layout keeps the target route, shows Unlock (`/unlock`), and opens the target after unlock.

## 6. Live Activity lifecycle

| Event | Action |
|---|---|
| Transfer created (Sent screen) | `start({ transferId, recipientFirstName, amountDisplay, route: ['LAGOS','ACCRA'], progress: 0.25, step: 'Payment received' })` |
| Status change from the mock engine | `update({ progress, step })` — converted 0.5, payout_pending 0.75 |
| Delivered | `update({ progress: 1, step: 'Delivered' })`, then `end` with dismissal after ~15 min |
| Failed / refunded | `update` with the reason, `end` immediately with default dismissal |
| Log-out | `endAll()` |

- **Frontend-only limitation:** without a server, the Live Activity can only be updated while the app is running (foreground or short background time). A production version would update it with ActivityKit push notifications from the backend. Say this in the case study — it shows you know the difference.
- One active Live Activity per transfer; starting a second transfer starts a second activity.

## 7. Design mapping

| Element | Value |
|---|---|
| Outer corner radius | Set by the system (≈22 on iOS widgets; continuous corners). Don't draw your own outer corners. |
| Inner corners | `radius.default` (12) for tiles, `radius.chip` (8) for the status chip |
| Padding | 16 on widgets, 16–18 on the Live Activity, ~20–24 in the expanded island |
| Light background / text | `color.surface.card` / `color.text.primary` |
| Dark background / text | `color.widget.darkBg` (navy) / `color.text.onDark` |
| Rate change (up) | light: `color.status.success.fg` · dark: `color.widget.upOnDark` |
| Status chip on dark | `color.widget.pendingOnDarkFg` on `color.widget.pendingOnDarkBg` |
| Progress line | track `color.border.default` (light) / `color.widget.trackOnDark`; fill and current dot `color.accent.default` |
| Fonts | Space Grotesk for the rate and amounts, Inter (or SF as fallback) for labels |
| Reference sizes | Small 170×170, medium 364×170 (Pro Max); layouts must still fit at 158×158 / 338×158 |

Accessibility: each widget has one combined accessibility label (e.g. "1 Ghana cedi is 135.42 naira, up 0.4 percent today"). Support the system's tinted and clear widget styles on iOS by keeping the Fika mark and text legible in single-colour rendering.
