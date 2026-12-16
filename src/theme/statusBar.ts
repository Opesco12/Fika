import { color } from "./tokens";

export type ScreenStatusBarStyle = "light" | "dark";

type Rgb = { r: number; g: number; b: number; a: number };

// WCAG relative luminance threshold where white and black have equal contrast:
// (1 + 0.05) / (L + 0.05) = (L + 0.05) / 0.05  =>  L = sqrt(0.0525) - 0.05
const DARK_SURFACE_LUMINANCE_THRESHOLD = 0.179;

const clampChannel = (value: number): number =>
  Math.min(255, Math.max(0, value));
const clampAlpha = (value: number): number => Math.min(1, Math.max(0, value));

const parseHex = (value: string): Rgb | null => {
  const hex = value.slice(1);
  if (hex.length === 3 || hex.length === 4) {
    const r = Number.parseInt(hex[0] + hex[0], 16);
    const g = Number.parseInt(hex[1] + hex[1], 16);
    const b = Number.parseInt(hex[2] + hex[2], 16);
    const a = hex.length === 4 ? Number.parseInt(hex[3] + hex[3], 16) / 255 : 1;
    return Number.isNaN(r + g + b + a) ? null : { r, g, b, a };
  }
  if (hex.length === 6 || hex.length === 8) {
    const r = Number.parseInt(hex.slice(0, 2), 16);
    const g = Number.parseInt(hex.slice(2, 4), 16);
    const b = Number.parseInt(hex.slice(4, 6), 16);
    const a = hex.length === 8 ? Number.parseInt(hex.slice(6, 8), 16) / 255 : 1;
    return Number.isNaN(r + g + b + a) ? null : { r, g, b, a };
  }
  return null;
};

const parseRgb = (value: string): Rgb | null => {
  const match =
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(
      value,
    );
  if (!match) return null;
  const r = clampChannel(Number.parseFloat(match[1]));
  const g = clampChannel(Number.parseFloat(match[2]));
  const b = clampChannel(Number.parseFloat(match[3]));
  const a =
    match[4] !== undefined ? clampAlpha(Number.parseFloat(match[4])) : 1;
  return Number.isNaN(r + g + b + a) ? null : { r, g, b, a };
};

const parseColor = (value: string): Rgb | null => {
  const normalized = value.trim().toLowerCase();
  if (normalized.startsWith("#")) return parseHex(normalized);
  if (normalized.startsWith("rgb")) return parseRgb(normalized);
  return null;
};

const linearize = (channel: number): number => {
  const srgb = channel / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
};

const relativeLuminance = ({ r, g, b }: Rgb): number =>
  0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);

const appBackdrop = parseHex(color.bg.app) ?? { r: 246, g: 245, b: 241, a: 1 };

/**
 * Picks a contrasting status bar style for a screen's background colour:
 * dark surfaces get light (white) status bar content; light surfaces get dark content.
 */
export const statusBarStyleForBackground = (
  backgroundColor: string,
): ScreenStatusBarStyle => {
  const parsed = parseColor(backgroundColor);
  if (!parsed || parsed.a === 0) return "dark";

  const composited: Rgb =
    parsed.a < 1
      ? {
          r: parsed.r * parsed.a + appBackdrop.r * (1 - parsed.a),
          g: parsed.g * parsed.a + appBackdrop.g * (1 - parsed.a),
          b: parsed.b * parsed.a + appBackdrop.b * (1 - parsed.a),
          a: 1,
        }
      : parsed;

  return relativeLuminance(composited) < DARK_SURFACE_LUMINANCE_THRESHOLD
    ? "light"
    : "dark";
};
