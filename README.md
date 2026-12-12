# Fika

**Money that arrives.**

Fika is a frontend-only portfolio app for cross-border payments within Africa. It demonstrates transfers from Nigeria to Ghana, Kenya, and South Africa using a mock API; it does not move real money.

## Run locally

```bash
npm install
npx expo start   # open in Expo Go, or press i / a for a simulator/device
```

The app uses Expo SQLite's key-value store for persistent preferences and mock data, so these features work in Expo Go. `npm run ios` and `npm run android` also start Expo Go on the selected platform. `npm run web` starts the web target.

Project conventions and feature plans are documented in [AGENTS.md](./AGENTS.md).

## Tests

Test files (`*.test.*` and `*.spec.*`) and test-only helpers under `src/test/` are intentionally ignored by Git and must not be committed. Keep them in your local working copy when running `npm test`; a fresh checkout will not include those files.
