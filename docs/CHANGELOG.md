\*\*\*\*# Changelog

One entry per finished phase: what was built, and any convention that changed.

## Phase 1 — Foundation (2026-12-11)

- Added strict TypeScript tooling, ESLint, Vitest, and the required npm scripts.
- Wired the theme, Space Grotesk and Inter fonts, Iconsax wrapper, and Phase 1 UI primitives. Sheets use `@gorhom/bottom-sheet`.
- Added tested minor-unit money utilities, a typed API contract, and an MMKV-backed mock API with fixtures and simulated latency/failures/status changes.
- Added placeholder routes for the screen catalog, a development UI showcase, and Expo app icon/splash assets.
- Convention: all sheets use Gorhom Bottom Sheet.
