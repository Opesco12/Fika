\*\*\*\*# Changelog

One entry per finished phase: what was built, and any convention that changed.

## Phase 1 — Foundation (2026-12-11)

- Added strict TypeScript tooling, ESLint, Vitest, and the required npm scripts.
- Wired the theme, Space Grotesk and Inter fonts, Iconsax wrapper, and Phase 1 UI primitives. Sheets use `@gorhom/bottom-sheet`.
- Added tested minor-unit money utilities, a typed API contract, and an MMKV-backed mock API with fixtures and simulated latency/failures/status changes.
- Added placeholder routes for the screen catalog, a development UI showcase, and Expo app icon/splash assets.
- Convention: all sheets use Gorhom Bottom Sheet.

## Phase 2 — Onboarding & security (2026-12-12)

- Built the welcome, sign-up and country picker, phone verification, PIN creation, biometrics opt-in, and returning-user unlock flows.
- Added SecureStore-backed PIN/session credentials, persisted onboarding progress, an auth gate, background auto-lock, and deep-link restoration after unlock.
- Added OTP error recovery so an incorrect code clears the cells and returns focus for another attempt.
- Moved persistent preferences and mock data to Expo SQLite to keep the app compatible with Expo Go.
- Convention: test files and test-only helpers are local-only and ignored by Git.
