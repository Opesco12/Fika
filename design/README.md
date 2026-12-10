# Fika — design reference

Exported from the design canvas: https://claude.ai/artifact/XVgvLPodbQTbvRXZaNrZgu
The canvas stays the source of truth. If it changes, export again and replace this folder.

## How agents should use this folder

1. **Look at the PNG** in `screens/` for layout, hierarchy and spacing.
2. **Read the matching file in `source/`** for exact values (colours, sizes, radii, copy). These are HTML-like design files: treat the inline styles as the spec and translate them to React Native with tokens from `src/theme`. Never copy hex values or px numbers into components; find the token that matches.
3. **Read `docs/SCREENS.md`** for the route, behaviour and states of the screen. Numbers match.

Notes:
- The PNGs are captured at 1× and render with fallback fonts. The real fonts are Space Grotesk (headlines, amounts) and Inter (everything else), as `source/` and `docs/DESIGN.md` say.
- Screens with live parts (rate-lock countdowns, PIN pads, switches, filters) were captured in their starting state. The logic is in the `<script>` block of each source file and in `docs/`.
- `source/Main.dc.html` loads the globe from an upload URL; the same image is `assets/fika-globe.svg`. In the app, the globe is drawn with Skia (see `docs/DESIGN.md` §8), not this SVG.
- Widgets show their outer corners square here. iOS draws the real ones.

## Index

| # | Screen | Image | Source | Size |
|---|---|---|---|---|
| 01 | Welcome | `screens/01-welcome.png` | `source/Main.dc.html` | 390×844 |
| 02 | Home | `screens/02-home.png` | `source/Home.dc.html` | 390×844 |
| 03 | Send · amount | `screens/03-send-amount.png` | `source/SendAmount.dc.html` | 390×844 |
| 04 | Review | `screens/04-review.png` | `source/Review.dc.html` | 390×844 |
| 05 | Confirm · biometrics or PIN | `screens/05-confirm-biometrics-or-pin.png` | `source/Confirm.dc.html` | 390×844 |
| 06 | Sent | `screens/06-sent.png` | `source/Sent.dc.html` | 390×844 |
| 07 | Tracking | `screens/07-tracking.png` | `source/Tracking.dc.html` | 390×844 |
| 08 | Sign up | `screens/08-sign-up.png` | `source/SignUp.dc.html` | 390×844 |
| 09 | Verify phone | `screens/09-verify-phone.png` | `source/VerifyPhone.dc.html` | 390×844 |
| 10 | Create PIN | `screens/10-create-pin.png` | `source/CreatePin.dc.html` | 390×844 |
| 11 | Biometrics | `screens/11-biometrics.png` | `source/Biometrics.dc.html` | 390×844 |
| 12 | Recipients | `screens/12-recipients.png` | `source/Recipients.dc.html` | 390×844 |
| 13 | Add recipient | `screens/13-add-recipient.png` | `source/AddRecipient.dc.html` | 390×844 |
| 14 | Activity | `screens/14-activity.png` | `source/Activity.dc.html` | 390×844 |
| 15 | Profile & settings | `screens/15-profile-settings.png` | `source/Settings.dc.html` | 390×844 |
| W | Widget · small · light | `screens/widget-small-light.png` | `source/WidgetSmall.dc.html` | 170×170 |
| W | Widget · small · dark | `screens/widget-small-dark.png` | `source/WidgetSmallDark.dc.html` | 170×170 |
| W | Widget · medium · light | `screens/widget-medium-light.png` | `source/WidgetMedium.dc.html` | 364×170 |
| W | Widget · medium · dark | `screens/widget-medium-dark.png` | `source/WidgetMediumDark.dc.html` | 364×170 |
| W | Live Activity · Lock Screen · light | `screens/widget-live-activity-lock-screen-light.png` | `source/LiveActivity.dc.html` | 364×160 |
| W | Live Activity · Lock Screen · dark | `screens/widget-live-activity-lock-screen-dark.png` | `source/LiveActivityDark.dc.html` | 364×160 |
| W | Dynamic Island · expanded | `screens/widget-dynamic-island-expanded.png` | `source/IslandExpanded.dc.html` | 371×160 |
| W | Dynamic Island · compact | `screens/widget-dynamic-island-compact.png` | `source/IslandCompact.dc.html` | 250×37 |
| 16 | Add money | `screens/16-add-money.png` | `source/AddMoney.dc.html` | 390×844 |
| 17 | Convert | `screens/17-convert.png` | `source/Convert.dc.html` | 390×844 |
| 18 | Request | `screens/18-request.png` | `source/Request.dc.html` | 390×844 |
| 19 | Unlock | `screens/19-unlock.png` | `source/Unlock.dc.html` | 390×844 |
| 20 | Receipt | `screens/20-receipt.png` | `source/Receipt.dc.html` | 390×844 |
| 21 | Notifications | `screens/21-notifications.png` | `source/Notifications.dc.html` | 390×844 |
| 22 | Error · rate changed | `screens/22-error-rate-changed.png` | `source/RateExpired.dc.html` | 390×844 |
| 23 | Error · not enough balance | `screens/23-error-not-enough-balance.png` | `source/AmountError.dc.html` | 390×844 |
| 24 | Error · wrong PIN | `screens/24-error-wrong-pin.png` | `source/WrongPin.dc.html` | 390×844 |
| 25 | Error · account not found | `screens/25-error-account-not-found.png` | `source/LookupFailed.dc.html` | 390×844 |
| 26 | Error · transfer refunded | `screens/26-error-transfer-refunded.png` | `source/TransferFailed.dc.html` | 390×844 |
| 27 | Home · first time + offline | `screens/27-home-first-time-offline.png` | `source/HomeEmpty.dc.html` | 390×844 |
| 28 | Sheet · wallet | `screens/28-sheet-wallet.png` | `source/CurrencyPicker.dc.html` | 390×844 |
| 29 | Sheet · country | `screens/29-sheet-country.png` | `source/CountryPicker.dc.html` | 390×844 |
| 30 | Sheet · reason | `screens/30-sheet-reason.png` | `source/ReasonPicker.dc.html` | 390×844 |
| 31 | Launch screen | `screens/31-launch-screen.png` | `source/LaunchScreen.dc.html` | 390×844 |
| 32 | App icon | `screens/32-app-icon.png` | `source/AppIcon.dc.html` | 720×300 |
| 33 | Raise your limit | `screens/33-raise-your-limit.png` | `source/RaiseLimit.dc.html` | 390×844 |
| 34 | Verify · choose ID | `screens/34-verify-choose-id.png` | `source/ChooseId.dc.html` | 390×844 |
| 35 | Verify · selfie check | `screens/35-verify-selfie-check.png` | `source/Selfie.dc.html` | 390×844 |
| 36 | Verify · checking | `screens/36-verify-checking.png` | `source/IdReview.dc.html` | 390×844 |
| 37 | Demo scenarios (dev only) | `screens/37-demo-scenarios-dev-only.png` | `source/ScenarioPanel.dc.html` | 390×844 |
