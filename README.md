# Fika

**Money that arrives.**

Fika is a frontend-only portfolio app for cross-border payments within Africa. It demonstrates transfers from Nigeria to Ghana, Kenya, and South Africa using a mock API; it does not move real money.

## Run locally

```bash
npm install
npm run ios      # or npm run android; builds the native app and starts Metro
```

MMKV uses Nitro native code, so Expo Go cannot run this app. The first iOS or Android run builds a custom app binary with the native modules linked. After that, use `npx expo start` for JavaScript-only changes and open the installed Fika app. Rebuild with `npm run ios` or `npm run android` after changing native dependencies or app configuration.

`npm run web` starts the web target.

Project conventions and feature plans are documented in [AGENTS.md](./AGENTS.md).
