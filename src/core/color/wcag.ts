/**
 * Pure WCAG 2.1 relative luminance / contrast ratio and APCA SAPC 0.0.98G-4g math.
 * Separated from theme auditing so token resolution stays cycle-free.
 */

import {
  clamp,
  hexToOklch,
  hexToRgb,
  oklchToSrgbHex,
  rgbToLinear,
} from './oklch';

export type WcagRating = 'AAA' | 'AA' | 'AA-Large' | 'Fail';

export type WcagTarget = 'AA' | 'AAA';

/** Compute WCAG 2.1 relative luminance in [0, 1] for a hex color. */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * rgbToLinear(r) + 0.7152 * rgbToLinear(g) + 0.0722 * rgbToLinear(b);
}

/** Compute WCAG 2.1 contrast ratio in [1, 21] between two hex colors. */
export function getWcagContrast(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

/** Classify a WCAG 2.1 contrast ratio. */
export function getWcagRating(ratio: number): WcagRating {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA-Large';
  return 'Fail';
}

function apcaLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const y =
    0.2126729 * Math.pow(r / 255, 2.4) +
    0.7151522 * Math.pow(g / 255, 2.4) +
    0.072175 * Math.pow(b / 255, 2.4);

  const blkThrs = 0.022;
  const blkClmp = 1.414;
  return y < blkThrs ? y + Math.pow(blkThrs - y, blkClmp) : y;
}

/**
 * Compute APCA SAPC 0.0.98G-4g signed Lc contrast value.
 * Positive Lc denotes dark text on light background; negative Lc denotes light text on dark background.
 */
export function getApcaContrast(textHex: string, bgHex: string): number {
  const txtY = apcaLuminance(textHex);
  const bgY = apcaLuminance(bgHex);

  const deltaYmin = 0.0005;
  if (Math.abs(bgY - txtY) < deltaYmin) return 0;

  const scaleBoW = 1.14;
  const scaleWoB = 1.14;
  const loClip = 0.1;
  const loBoWoffset = 0.027;
  const loWoBoffset = 0.027;

  if (bgY > txtY) {
    const sapc = (Math.pow(bgY, 0.56) - Math.pow(txtY, 0.57)) * scaleBoW;
    if (sapc < loClip) return 0;
    return Math.round((sapc - loBoWoffset) * 1000) / 10;
  }

  const sapc = (Math.pow(bgY, 0.65) - Math.pow(txtY, 0.62)) * scaleWoB;
  if (sapc > -loClip) return 0;
  return Math.round((sapc + loWoBoffset) * 1000) / 10;
}

/** Pick dark ink (#09090b) or crisp white (#ffffff) with higher WCAG contrast against bgHex. */
export function pickAccessibleTextColor(bgHex: string): string {
  const darkInk = '#09090b';
  const lightInk = '#ffffff';
  return getWcagContrast(lightInk, bgHex) >= getWcagContrast(darkInk, bgHex)
    ? lightInk
    : darkInk;
}

/**
 * Minimally adjust foreground OKLCH lightness (preserving hue) toward dark or light
 * so that it reaches at least `minRatio` WCAG contrast against `bgHex`.
 */
export function ensureWcagContrast(
  fgHex: string,
  bgHex: string,
  minRatio: number,
): string {
  if (getWcagContrast(fgHex, bgHex) >= minRatio) {
    return fgHex;
  }

  const fgOklch = hexToOklch(fgHex);
  const bgLum = getRelativeLuminance(bgHex);
  const goDarker = bgLum > 0.18;

  let bestHex = fgHex;
  let bestRatio = getWcagContrast(fgHex, bgHex);

  for (let i = 1; i <= 40; i += 1) {
    const step = i * 0.02;
    const candidateL = goDarker
      ? clamp(fgOklch.l - step, 0.05, 1)
      : clamp(fgOklch.l + step, 0, 0.98);
    const candidateHex = oklchToSrgbHex({
      l: candidateL,
      c: fgOklch.c * (1 - i * 0.008),
      h: fgOklch.h,
    });
    const ratio = getWcagContrast(candidateHex, bgHex);
    if (ratio > bestRatio) {
      bestRatio = ratio;
      bestHex = candidateHex;
    }
    if (ratio >= minRatio) {
      return candidateHex;
    }
  }

  // Fallback to pure ink/white if chroma-preserving shift cannot reach AAA.
  const fallback = pickAccessibleTextColor(bgHex);
  return getWcagContrast(fallback, bgHex) > bestRatio ? fallback : bestHex;
}
