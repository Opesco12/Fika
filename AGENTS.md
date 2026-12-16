show# AGENTS.md — Fika

> **Current phase: 4 — Recipients & the send flow.** Build only what `docs/PHASES.md` lists for this phase. Update this line when a phase is done.

Read this file first. It is the entry point for every AI coding agent (Codex reads it directly; Claude Code reaches it through `CLAUDE.md`). Detailed rules live in `docs/` — open the one that matches your task before writing code.

## What Fika is

Fika is a **frontend-only** React Native app for cross-border payments **within Africa** (Nigeria → Ghana, Kenya, South Africa). It is a portfolio project: there is no real backend. All data comes from a **mock API layer** that simulates latency, failures and transfer status changes.

- Name meaning: "fika" is Swahili for "arrive". Tagline: **Money that arrives.**
- Demo user: Amara Okafor, Lagos, Naira wallet + GHS / KES / ZAR balances.
- Design canvas (source of truth for screens): https://claude.ai/artifact/XVgvLPodbQTbvRXZaNrZgu

## Stack

| Concern      | Choice                                                                                                      |
| ------------ | ----------------------------------------------------------------------------------------------------------- |
| Runtime      | Expo (latest SDK at project start), EAS builds, TypeScript strict                                           |
| Navigation   | Expo Router (file-based, `src/app/`)                                                                        |
| Server state | TanStack Query (all reads/writes to the mock API)                                                           |
| Client state | Zustand (send-flow draft, UI preferences) — small stores only                                               |
| Forms        | Formik + Yup (schemas in `features/*/schemas/`)                                                             |
| Animation    | Reanimated + Gesture Handler; Skia for the globe                                                            |
| Storage      | Expo SQLite key-value store (mock DB, prefs), SecureStore (PIN hash, session)                               |
| Biometrics   | expo-local-authentication                                                                                   |
| Lists        | FlashList                                                                                                   |
| Widgets      | iOS: WidgetKit + ActivityKit (SwiftUI) via `@bacons/apple-targets` · Android: `react-native-android-widget` |
| Fonts        | Space Grotesk (display, amounts), Inter (UI text) via `@expo-google-fonts/*`                                |
| Icons        | Iconsax (`iconsax-react-native` + `react-native-svg`), used only through `components/ui/Icon`               |

## Commands

```bash
npx expo start            # dev server
npx expo start --clear    # clear Metro cache
npm run typecheck         # tsc --noEmit
npm run lint              # eslint
npm test                  # vitest / jest unit tests (money utils, stores, mappers)
npm run ios               # start Metro and open in Expo Go on iOS
npm run android           # start Metro and open in Expo Go on Android
```

If a script is missing, add it to `package.json` rather than inventing another command.

## Non-negotiable rules

1. **Functional components only, ES6 arrow functions, named exports.** No classes. The only default exports are Expo Router route files. See `docs/COMPONENTS.md`.
2. **No hard-coded colours, sizes, radii or fonts.** Import from `src/theme`. If a value is missing, add a token — never a literal hex in a component.
3. **Border radius is 12** for every rectangular surface (cards, buttons, inputs, sheets, icon buttons). Exceptions: avatars, dots, switches (fully round) and status chips (8).
4. **Money is never a float.** Store integer minor units (`amountMinor`), format only at the edge. See `docs/MONEY.md`.
5. **Respect layers.** UI primitives never fetch data; screens never call the API client directly; only `features/*/api` hooks talk to `lib/api`. See `docs/ARCHITECTURE.md`.
6. **Accessibility is part of done:** touch targets ≥ 44pt, `accessibilityRole`/`accessibilityLabel` on every pressable icon, text contrast ≥ 4.5:1, honour Reduce Motion.
7. **No fake system UI.** Never draw a status bar, keyboard, or Face ID popup — the OS does that.
   Widgets, Live Activities and notifications never show balances (see `docs/WIDGETS.md`).
8. **Forms use Formik + Yup; icons use Iconsax.** Don't add another form or icon library. See `docs/COMPONENTS.md` §5–6.
9. **Keep changes small and typed.** No `any`. Prefer editing an existing component over creating a near-duplicate.

## Where things live

```
src/
  app/          Expo Router routes — thin wrappers that render feature screens
  features/     onboarding · home · send · transfers · recipients · profile
  components/ui Design-system primitives (Button, Card, ListRow, PinPad…)
  theme/        tokens.ts (colours, type, spacing, radius, motion) — single source of truth
  lib/          api (interface + mock), money, storage, auth, utils
  mocks/        fixtures, scenarios, fake latency/failure engine
  widgets/      shared widget data contract, deep links, Android widget components
targets/widget/ iOS widgets + Live Activity (SwiftUI)
modules/live-activity/ local Expo module to start/update/end Live Activities
docs/           PHASES.md · DESIGN.md · ARCHITECTURE.md · COMPONENTS.md · MONEY.md · SCREENS.md · WIDGETS.md
design/         exported designs: screens/NN-name.png (look) + source/*.dc.html (exact values) — see design/README.md
```

## Which doc to read

| Task                                               | Read                                                                                                              |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Planning work, knowing what's in scope             | `docs/PHASES.md`                                                                                                  |
| Building or styling any UI                         | `docs/DESIGN.md`, `src/theme/tokens.ts`, the screen's image in `design/screens/` and its file in `design/source/` |
| Creating a component or hook                       | `docs/COMPONENTS.md`                                                                                              |
| Adding a feature, store, query or API call         | `docs/ARCHITECTURE.md`                                                                                            |
| Anything with amounts, rates, fees, transfers      | `docs/MONEY.md`                                                                                                   |
| Building a screen from the design                  | `docs/SCREENS.md` (route, purpose, states, links)                                                                 |
| Widgets, Live Activity, Dynamic Island, deep links | `docs/WIDGETS.md`                                                                                                 |

## Definition of done

- Typecheck and lint pass; new logic in `lib/` or stores has unit tests.
- Every new screen handles **loading, empty, error and success** states.
- Works with Reduce Motion on, Dynamic Type at the largest standard size, and on a small Android phone (360 × 640).
- No new colour, size or font outside `src/theme`.
- The screen matches its image in `design/screens/` (layout, copy, states) using tokens, not copied values.
- If you changed a convention, update the matching doc in the same change.
- At the end of a phase, add an entry to `docs/CHANGELOG.md`.
