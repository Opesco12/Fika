/**
 * Fika design tokens — the single source of truth for every visual value.
 *
 * Rules:
 * - Components import from `@/theme`, never hard-code hex values, sizes or fonts.
 * - Use SEMANTIC tokens (`color.text.secondary`, `color.surface.card`) in components.
 *   The raw `palette` exists only to build the semantic layer.
 * - Need a value that is not here? Add a token (and note it in docs/DESIGN.md).
 */

// ─── Raw palette ──────────────────────────────────────────────────────────────
export const palette = {
  night: "#08122A", // welcome + success backgrounds
  navy: "#0D1B36", // ink, primary buttons, balance card
  navy700: "#2A3A5E", // links, secondary emphasis on light
  slate500: "#5B6478", // secondary text on light (5.9:1 on white)
  slate300: "#8792B0", // muted decimals on navy
  mist200: "#B9C3DD", // secondary text on dark
  mist100: "#DDE3F2", // chip text on dark
  cloud: "#EEF0F6", // avatar / neutral fill
  sand50: "#F6F5F1", // app background (light)
  sand200: "#E6E3DA", // borders
  sand150: "#EEEBE3", // row dividers
  sand300: "#D9D6CC", // sheet handle
  steel300: "#C9CDD8", // pending / disabled outlines, switch off track
  white: "#FFFFFF",

  amber500: "#F5A524", // brand accent
  amber300: "#FFD27A", // accent on dark (routes, links)
  amber200: "#FFE2A8", // map labels on dark
  amber100: "#FDF0D5", // pending tint
  amber900: "#8A5300", // text on amber100 (≥ 4.5:1)

  green700: "#176B43", // success text / icon
  green100: "#E3F3EA", // success tint
  green300: "#5FD39A", // success / rate-up on dark

  red700: "#B42318", // destructive text
  red100: "#FDECEA", // error tint

  globeOcean: "#0C1838",
  globeLand: "#34467A",
  globeHalo: "#4C6FFF",
} as const;

// ─── Semantic colours ─────────────────────────────────────────────────────────
export const color = {
  bg: {
    app: palette.sand50, // light screens
    dark: palette.night, // welcome, success
    overlay: "rgba(8,18,42,0.55)", // behind sheets
  },
  surface: {
    card: palette.white,
    inverse: palette.navy, // balance card, rate pill
    muted: palette.cloud, // avatars, neutral chips
    sunken: palette.sand50, // keypad keys, pills inside cards
    clear: "transparent",
    sheetHandle: palette.sand300,
    onDark: "rgba(255,255,255,0.08)", // chips/pills on navy or night
  },
  text: {
    primary: palette.navy,
    secondary: palette.slate500,
    link: palette.navy700,
    onDark: palette.white,
    onDarkSecondary: palette.mist200,
    onDarkMuted: palette.slate300,
    onAccent: palette.night, // text on amber buttons
    danger: palette.red700,
  },
  border: {
    default: palette.sand200,
    divider: palette.sand150,
    strong: palette.navy, // focused input
    pending: palette.steel300,
    onDark: "rgba(255,255,255,0.22)",
    trackOnDark: "rgba(255,255,255,0.18)", // rate-lock ring track on navy
  },
  accent: {
    default: palette.amber500,
    onDark: palette.amber300,
    label: palette.amber200,
    arcFaint: "rgba(245,165,36,0.55)", // dotted route arc on the balance card
  },
  status: {
    pending: {
      fg: palette.amber900,
      bg: palette.amber100,
      dot: palette.amber500,
    },
    success: { fg: palette.green700, bg: palette.green100 },
    neutral: { fg: palette.navy700, bg: palette.cloud },
    danger: { fg: palette.red700, bg: palette.red100 },
  },
  button: {
    primaryBg: palette.navy,
    primaryFg: palette.white,
    accentBg: palette.amber500, // only on dark screens / key CTAs on dark
    accentFg: palette.night,
    secondaryBg: palette.white,
    secondaryFg: palette.navy,
  },
  switch: { on: palette.navy, off: palette.steel300, thumb: palette.white },
  // Widgets / Live Activity (mirrored by hand in targets/widget/Theme.swift)
  widget: {
    darkBg: palette.navy,
    upOnDark: palette.green300,
    pendingOnDarkFg: palette.amber300,
    pendingOnDarkBg: "rgba(245,165,36,0.16)",
    trackOnDark: "rgba(255,255,255,0.2)",
    island: "#000000",
  },
  flag: {
    nigeriaGreen: "#008751",
    ghanaRed: "#CE1126",
    ghanaYellow: "#FCD116",
    ghanaGreen: "#006B3F",
    kenyaRed: "#BB0000",
    kenyaGreen: "#006600",
    southAfricaRed: "#DE3831",
    southAfricaBlue: "#002395",
    southAfricaGreen: "#007A4D",
    southAfricaGold: "#FFB81C",
  },
} as const;

// ─── Typography ───────────────────────────────────────────────────────────────
// Font family names must match what expo-font loads (see app/_layout.tsx).
export const fontFamily = {
  display: "SpaceGrotesk_600SemiBold",
  displayBold: "SpaceGrotesk_700Bold",
  displayMedium: "SpaceGrotesk_500Medium",
  body: "Inter_400Regular",
  bodyMedium: "Inter_500Medium",
  bodySemibold: "Inter_600SemiBold",
} as const;

type TextStyleToken = {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing?: number;
};

export const text = {
  // Display — Space Grotesk. Use for headlines and ALL money amounts.
  hero: {
    fontFamily: fontFamily.display,
    fontSize: 44,
    lineHeight: 46,
    letterSpacing: -0.9,
  },
  displayLg: {
    fontFamily: fontFamily.display,
    fontSize: 40,
    lineHeight: 42,
    letterSpacing: -0.8,
  },
  amountXl: {
    fontFamily: fontFamily.display,
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: -0.7,
  },
  amountLg: {
    fontFamily: fontFamily.display,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
  },
  title: {
    fontFamily: fontFamily.display,
    fontSize: 30,
    lineHeight: 33,
    letterSpacing: -0.6,
  },
  tabTitle: {
    fontFamily: fontFamily.display,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  amountMd: {
    fontFamily: fontFamily.display,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.2,
  },
  heading: {
    fontFamily: fontFamily.display,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.2,
  }, // in-page headings ("Top up your Naira wallet")
  accountNumber: {
    fontFamily: fontFamily.display,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: 0.5,
  },
  amountSm: { fontFamily: fontFamily.display, fontSize: 18, lineHeight: 24 },
  wordmark: {
    fontFamily: fontFamily.displayBold,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.9,
  },

  // Body — Inter.
  button: { fontFamily: fontFamily.bodySemibold, fontSize: 17, lineHeight: 22 },
  headerTitle: {
    fontFamily: fontFamily.bodySemibold,
    fontSize: 17,
    lineHeight: 22,
  },
  bodyLg: { fontFamily: fontFamily.body, fontSize: 16, lineHeight: 24 },
  body: { fontFamily: fontFamily.body, fontSize: 15, lineHeight: 22 },
  rowTitle: {
    fontFamily: fontFamily.bodySemibold,
    fontSize: 15,
    lineHeight: 20,
  },
  label: { fontFamily: fontFamily.bodyMedium, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fontFamily.body, fontSize: 13, lineHeight: 19 },
  chip: { fontFamily: fontFamily.bodySemibold, fontSize: 12, lineHeight: 16 },
  sectionLabel: {
    fontFamily: fontFamily.bodySemibold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.5,
  }, // UPPERCASE
  tabLabel: { fontFamily: fontFamily.bodyMedium, fontSize: 11, lineHeight: 14 },
  keypad: {
    fontFamily: fontFamily.displayMedium,
    fontSize: 26,
    lineHeight: 32,
  },
  mapLabel: {
    fontFamily: fontFamily.bodySemibold,
    fontSize: 10,
    lineHeight: 12,
    letterSpacing: 1,
  }, // UPPERCASE
} as const satisfies Record<string, TextStyleToken>;

// ─── Spacing (4-pt base) ──────────────────────────────────────────────────────
export const space = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20, // screen horizontal padding
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

// ─── Radius ───────────────────────────────────────────────────────────────────
export const radius = {
  default: 12, // cards, buttons, inputs, icon buttons, keypad keys, sheets (top corners)
  chip: 8, // status chips
  bar: 3, // progress bars
  full: 9999, // avatars, dots, switches
  // Widget outer corners are drawn by the OS (≈22 on iOS) — reference only, never apply.
  widgetOuterRef: 22,
} as const;

// ─── Sizes ────────────────────────────────────────────────────────────────────
export const size = {
  touchMin: 44,
  iconButton: 44,
  avatar: 44,
  avatarLg: 52,
  globeCanvas: 460,
  buttonLg: 56, // primary CTA
  buttonMd: 52, // secondary CTA, list rows
  input: 56,
  otpCell: 60,
  pinDot: 16,
  pinDotDark: 14,
  biometricIllustration: 168,
  biometricTile: 112,
  biometricIcon: 60,
  keypadKey: 64, // onboarding PIN pad
  keypadKeyCompact: 56, // PIN pad inside a sheet
  quickAction: 56,
  rateLockRing: 26,
  rateLockRingStroke: 3,
  listTile: 40, // rounded icon tile leading a list row (Add money options)
  walletBadge: 36, // country-code circle in the wallet picker
  selectionMark: 24, // round check / empty radio in pickers
  // Dotted route arcs (illustrations; geometry lives in the component's viewBox)
  balanceArc: { width: 180, height: 120, bleedRight: 30, bleedTop: 26 },
  emptyArc: { width: 140, height: 56 },
  sentCheckCircle: 88,
  sentCheckIcon: 40,
  sentHeroHeight: 152,
  timelineDot: 22,
  timelineInnerDot: 8,
  timelineIcon: 12,
  timelineConnector: 2,
  routeLineDot: 8,
  routeLineActiveDot: 12,
  receiptMark: 22,
  receiptScallop: 12,
  tabBar: 84, // includes bottom inset area on notch devices
  rowMinHeight: 60,
  chipMinHeight: 36,
  switchTrackWidth: 50,
  switchTrackHeight: 30,
  switchThumb: 24,
  sheetHandleWidth: 36,
  sheetHandleHeight: 4,
  sheetSnapPoint: "85%",
  sheetMaxHeightRatio: 0.85,
  skeletonLine: 16,
  skeletonBalanceCard: 160,
  skeletonRatesCard: 96,
  skeletonDetailsCard: 190,
  icon: { sm: 16, md: 20, lg: 22 },
  globeDot: 1.1,
  progressBar: 6,
  widget: {
    small: { w: 170, h: 170 },
    medium: { w: 364, h: 170 },
    liveActivity: { w: 364, h: 160 },
  },
} as const;

// ─── Borders & elevation ──────────────────────────────────────────────────────
export const border = {
  hairline: 1,
  focus: 2,
} as const;

// Fika is flat: no shadows or elevation, and surfaces have no resting border.
// `border` widths are only for dividers, focus/error outlines and control rings (radio, PIN dots).

// ─── Motion ───────────────────────────────────────────────────────────────────
// Use with Reanimated: Easing.bezier(...motion.easing.standard)
export const motion = {
  duration: {
    fast: 150, // presses, toggles
    base: 250, // small transitions
    sheet: 350, // sheets sliding up
    reveal: 600, // success check, text rise
    globe: 1600, // welcome globe zoom
  },
  easing: {
    standard: [0.2, 0.7, 0.2, 1] as const,
  },
  rateLockSeconds: 30,
} as const;

// ─── Font scale ───────────────────────────────────────────────────────────────
// Dynamic Type / Android font scale limits. Use as `maxFontSizeMultiplier`, or compare
// with `useWindowDimensions().fontScale` to switch to a stacked layout.
export const fontScale = {
  fixedBadge: 1, // text inside a fixed-size circle (currency country badge)
  compactLabel: 1.3, // labels in fixed-width slots: tab bar, quick actions
  stackedLayout: 1.5, // at or above this, side-by-side rows stack their trailing column
} as const;

export const tokens = {
  palette,
  color,
  fontFamily,
  text,
  space,
  radius,
  size,
  border,
  motion,
  fontScale,
} as const;
export type Tokens = typeof tokens;
