# Fika — Design guide

The design canvas is the visual source of truth: https://claude.ai/artifact/XVgvLPodbQTbvRXZaNrZgu
All values below exist as tokens in `src/theme/tokens.ts`. Use the tokens, never the raw numbers.

## 1. Personality

- **Calm, trustworthy, warm.** Money is moving between countries; the UI should feel steady, never loud.
- **Dark intro, light app.** Welcome and success moments use the night navy with the amber-lit Africa. Everyday screens are light (warm off-white) so numbers are easy to read.
- **One accent.** Amber is the only bright colour. It marks the brand, the main action on dark screens, the rate lock and "in progress" states. Don't spread it around.
- **Flat, bordered surfaces.** Cards are white with a 1px sand border. No drop shadows (except the switch thumb), no gradients on UI, no glassmorphism.
- **Original, not borrowed.** Do not copy layouts, illustrations or wording from other fintech apps.

## 2. Colour usage

| Role                          | Token                   | Hex                | Use                                     |
| ----------------------------- | ----------------------- | ------------------ | --------------------------------------- |
| App background                | `color.bg.app`          | #F6F5F1            | Every light screen                      |
| Dark background               | `color.bg.dark`         | #08122A            | Welcome, Sent (success)                 |
| Card                          | `color.surface.card`    | #FFFFFF            | Cards, rows, inputs, tab bar            |
| Inverse surface               | `color.surface.inverse` | #0D1B36            | Balance card, rate-lock pill            |
| Primary text / primary button | `color.text.primary`    | #0D1B36            | Body text, navy CTAs                    |
| Secondary text                | `color.text.secondary`  | #5B6478            | Labels, captions, meta                  |
| Link                          | `color.text.link`       | #2A3A5E            | "See all", "Change"                     |
| Border                        | `color.border.default`  | #E6E3DA            | Card and input outlines                 |
| Accent                        | `color.accent.default`  | #F5A524            | Send action, rate lock, active progress |
| Pending chip                  | `color.status.pending`  | #8A5300 on #FDF0D5 | "On its way", "Locked"                  |
| Success chip                  | `color.status.success`  | #176B43 on #E3F3EA | "Delivered", "Verified"                 |
| Neutral chip                  | `color.status.neutral`  | #2A3A5E on #EEF0F6 | "Refunded"                              |
| Danger text                   | `color.text.danger`     | #B42318            | Log out, destructive actions            |

Rules:

- **Primary buttons are navy on light screens, amber on dark screens.** Text on amber is always `color.text.onAccent` (night navy), never white.
- Status is never shown by colour alone — every chip has a word.
- Grey text must use `text.secondary` (#5B6478) or darker on light backgrounds; lighter greys fail contrast.

## 3. Typography

Two families:

- **Space Grotesk** — headlines and **every money amount** (tabular figures).
- **Inter** — everything else.

| Token                              | Size / line               | Use                            |
| ---------------------------------- | ------------------------- | ------------------------------ |
| `text.hero`                        | 44 / 46                   | "On its way." on Sent          |
| `text.displayLg`                   | 40 / 42                   | Welcome headline               |
| `text.amountXl`                    | 36 / 40                   | Wallet balance                 |
| `text.amountLg`                    | 30 / 36                   | Amount inputs, Review amount   |
| `text.title`                       | 30 / 33                   | Onboarding screen titles       |
| `text.tabTitle`                    | 28 / 32                   | Activity, Profile titles       |
| `text.amountMd`                    | 24 / 30                   | Amount in confirm sheet        |
| `text.button` / `text.headerTitle` | 17 / 22                   | Buttons, centred header titles |
| `text.bodyLg`                      | 16 / 24                   | Intro paragraphs               |
| `text.keypad`                      | 26 / 32                   | PIN keypad digits              |
| `text.rowTitle`                    | 15 / 20 semibold          | List row names                 |
| `text.label`                       | 14 / 20                   | Field labels, summary rows     |
| `text.caption`                     | 13 / 19                   | Meta lines, helper text        |
| `text.chip`                        | 12 / 16 semibold          | Status chips                   |
| `text.sectionLabel`                | 13 UPPERCASE              | "SAVED RECIPIENTS", "SECURITY" |
| `text.tabLabel`                    | 11                        | Tab bar                        |
| `text.mapLabel`                    | 10 UPPERCASE, +1 tracking | City names on the globe        |

- Sentence case everywhere. Uppercase only for section labels and map labels.
- Amounts: currency symbol + number, no space (`₦501,500.00`, `₵3,692.22`, `KSh25,000.00`, `R3,500.00`). On the balance card the decimals are muted.
- Always enable tabular numbers on amounts so digits don't jump while counting.
- Support Dynamic Type: don't lock heights on text containers.

## 4. Spacing & layout

- 4-pt base: `space.xs 4 · sm 8 · md 12 · lg 16 · xl 20 · xxl 24 · xxxl 32 · huge 40`.
- Screen padding: **20 horizontal** (`space.xl`). Top: safe-area inset + 8.
- Gap between stacked cards: 16 (12 inside dense lists).
- Primary CTA is pinned to the bottom: 20 side padding, safe-area bottom + 12.
- Lay out with flexbox `gap`, not margins on children.

## 5. Shape

- **Radius 12 everywhere rectangular**: cards, buttons, inputs, OTP cells, keypad keys, icon buttons, quick actions, pills, sheet top corners.
- **8** for status chips only.
- **Widget outer corners are set by the OS** (≈22 on iOS) — don't draw them. Inside widgets, use 12 as usual.
- **Fully round**: avatars, dots, switch track and thumb, timeline markers, the success check.
- Borders: 1px `border.default`; focused input 2px `border.strong` (navy); OTP "current cell" 2px amber.

## 6. Sizes & touch

- Minimum touch target **44 × 44** — including icon buttons and text links (pad them).
- Primary button 56 high; secondary 52; inputs 56; list rows ≥ 60; avatars 44; tab bar 84 incl. inset.
- PIN keypad keys 64 (full screen) / 56 (inside a sheet).
- PIN dots are 16 in light screens and 14 in dark screens.
- Biometrics illustration is 168; its icon tile is 112 with a 60 icon.

## 7. Iconography

- Icon set: **Iconsax**, rendered only through the `Icon` wrapper in `components/ui` (see `COMPONENTS.md` §6).
- Default variant **Linear**. Use **Bold** for the active tab and for filled states (e.g. a selected item). Don't use Bulk, TwoTone or Broken; mixing styles looks messy.
- Sizes from tokens: `size.icon.sm` 16 (chevrons), `md` 20 (buttons, headers), `lg` 22 (tab bar, quick actions).
- Colour always from tokens: `text.primary` by default, `text.secondary` for inactive tabs and chevrons, `text.onAccent` on amber.
- Suggested icons: Home2, ArrowUp (send), ArrowSwapHorizontal (convert), ArrowDown (request), Add, ReceiptText (activity), Profile, Notification, Eye / EyeSlash, SearchNormal1, ArrowLeft2, ArrowRight2, ArrowDown2, Copy, MessageQuestion, Lock1, Scan (biometrics), TickCircle, CloseCircle. The semantic-name map lives in `components/ui/Icon.tsx`.
- Icon-only buttons always get `accessibilityLabel`.
- Brand mark: amber ring with a white route arc ending in a dot, beside the lowercase **fika** wordmark (Space Grotesk Bold).
- Country markers use circular vector flags; their national colours are named under `color.flag` in `src/theme/tokens.ts`.
- No emoji in UI.

## 8. Signature elements

| Element                 | Where                                      | Notes                                                                                                                                                                 |
| ----------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dotted globe            | Welcome                                    | Clean dotted 3D globe in Skia: Africa dots amber, other land `palette.globeLand` (no route lines or city labels).                                                     |
| Route arc               | Balance card (dotted), Sent, Tracking line | Amber, rounded caps; echoes the globe routes.                                                                                                                         |
| Rate-lock ring          | Send amount                                | Navy pill, amber ring draining over 30s, "Locked · 0:24".                                                                                                             |
| Widgets & Live Activity | Home screen, Lock Screen, Dynamic Island   | Light and dark; no balances; same route line as Tracking. See `WIDGETS.md`.                                                                                           |
| App icon & launch       | Home screen, cold start                    | Icon: amber ring + white route on night navy (default/dark/tinted). iOS launch screen is plain night navy on purpose; Android splash shows the icon on the same navy. |
| Status timeline         | Tracking                                   | Navy filled = done, amber pulsing ring = current, grey outline = next.                                                                                                |

## 9. Motion

| Moment      | Spec                                                                                                                                                                                               |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Welcome     | Bottom elements slide down 18px + fade in top-to-bottom with 150ms stagger, then the globe zooms in from small (0.24 → 1) and rotates smoothly to settle on Africa over 1.6s (animates on launch). |
| Sheets      | Slide up 40px + fade, 350ms, `motion.easing.standard`.                                                                                                                                             |
| Success     | Check pops (scale 0.4 → 1.08 → 1, 600ms), two amber rings pulse outward, arc draws on.                                                                                                             |
| Pending dot | Soft amber pulse, 1.8s loop.                                                                                                                                                                       |
| Amounts     | Count/odometer transitions use tabular figures.                                                                                                                                                    |

- Everything uses `motion.easing.standard` = cubic-bezier(0.2, 0.7, 0.2, 1).
- **Reduce Motion:** use Reanimated's `useReducedMotion()`. Replace zooms, slides and pulses with a 200–400ms fade. Loops stop.

## 10. Voice & copy

- Plain, short, reassuring. Lead with the amount and the person: "₵3,692.22 to Kwame".
- Name what happens next: "We'll let you know the moment it lands."
- Avoid hype words and all-caps headlines. No exclamation marks in errors.
- Errors say what happened and what to do: "Name didn't match · money returned".
- Demo data is fictional: never use real people's names or real account numbers.

## 11. Accessibility checklist

- Contrast ≥ 4.5:1 for text (3:1 for ≥ 24pt). The tokens above already pass — don't lighten them.
- Every pressable: `accessibilityRole` + label; toggles use `accessibilityRole="switch"` with `accessibilityState.checked`.
- PIN dots announce "2 of 4 digits entered".
- Screen reader order matches visual order; decorative globe/arcs are `accessible={false}`.
