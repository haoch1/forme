/**
 * Pure TypeScript OKLCH perceptual color space conversions, sRGB gamut mapping,
 * 12-step UI scale generation, harmony derivation, and chart palettes.
 */

export interface OklchColor {
  /** Perceptual lightness in [0, 1]. */
  l: number;
  /** Perceptual chroma, typically [0, 0.37]. */
  c: number;
  /** Hue angle in degrees [0, 360). */
  h: number;
}

export interface OklabColor {
  L: number;
  a: number;
  b: number;
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export type ColorMode = 'light' | 'dark';

export type DarkStrategy = 'slate' | 'tinted' | 'oled' | 'warm' | 'midnight';

export type HarmonyMode =
  | 'monochrome'
  | 'analogous'
  | 'complementary'
  | 'split-complementary'
  | 'triadic';

export type NeutralTint =
  | 'pure'
  | 'slate'
  | 'zinc'
  | 'stone'
  | 'mauve'
  | 'brand-subtle'
  | 'brand-rich';

export type SemanticStyle = 'standard' | 'vivid' | 'soft' | 'high-contrast';

export type ChartPaletteStyle =
  | 'brand-derived'
  | 'enterprise'
  | 'okabe-ito'
  | 'editorial'
  | 'telemetry';

export type ScaleStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type ColorScale12 = Record<ScaleStep, string>;

export type ColorScale10Step = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type ColorScale10 = Record<ColorScale10Step, string>;

export type TailwindShade =
  | 50
  | 100
  | 200
  | 300
  | 400
  | 500
  | 600
  | 700
  | 800
  | 900
  | 950;
export type TailwindColorScale = Record<TailwindShade, string>;

export interface ScaleResult {
  steps: ColorScale12;
  oklch: Record<ScaleStep, OklchColor>;
  mode: ColorMode;
  seed: OklchColor;
}

export interface GenerateScaleOptions {
  /** Preserve the seed lightness strictly at step 9 when within visible bounds. */
  preserveSeedLightness?: boolean;
  /** Keep chroma closer to seed on solid steps in dark mode. */
  preserveDarkChroma?: boolean;
}

export interface SemanticScales {
  success: ScaleResult;
  warning: ScaleResult;
  danger: ScaleResult;
  info: ScaleResult;
}

const SCALE_STEPS: readonly ScaleStep[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function normalizeHue(hue: number): number {
  if (!Number.isFinite(hue)) return 0;
  const mod = hue % 360;
  return mod < 0 ? mod + 360 : mod;
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  const rounded = Math.round(value * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/** Parse a 3, 4, 6, or 8-digit hex string into 0..255 sRGB channels. */
export function hexToRgb(hex: string): RgbColor {
  const cleaned = hex.trim().replace(/^#/, '');
  let expanded = cleaned;
  if (cleaned.length === 3 || cleaned.length === 4) {
    expanded = cleaned
      .slice(0, 3)
      .split('')
      .map((ch) => ch + ch)
      .join('');
  } else if (cleaned.length >= 6) {
    expanded = cleaned.slice(0, 6);
  }
  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) {
    throw new Error(`Invalid hex color: "${hex}"`);
  }
  const int = Number.parseInt(expanded, 16);
  return {
    r: (int >> 16) & 0xff,
    g: (int >> 8) & 0xff,
    b: int & 0xff,
  };
}

/** Format 0..255 sRGB channels to a lowercase #rrggbb hex string. */
export function rgbToHex({ r, g, b }: RgbColor): string {
  const toByte = (v: number) =>
    Math.round(clamp(v, 0, 255))
      .toString(16)
      .padStart(2, '0');
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

/** Convert an 8-bit sRGB channel (0..255) to linear light [0, 1]. */
export function rgbToLinear(channel255: number): number {
  const v = clamp(channel255 / 255, 0, 1);
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

/** Convert a linear light channel [0, 1] to an 8-bit sRGB channel (0..255). */
export function linearToRgb(linear: number): number {
  const clamped = clamp(linear, 0, 1);
  const srgb =
    clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  return Math.round(clamp(srgb, 0, 1) * 255);
}

/** Convert normalized linear sRGB [0, 1] to Oklab. */
export function linearRgbToOklab({ r, g, b }: RgbColor): OklabColor {
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  return {
    L: 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  };
}

/** Convert Oklab to linear sRGB (may be outside [0, 1] before gamut mapping). */
export function oklabToLinearRgb({ L, a, b }: OklabColor): RgbColor {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return {
    r: +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  };
}

/** Convert Oklab to polar OKLCH coordinates. */
export function oklabToOklch({ L, a, b }: OklabColor): OklchColor {
  const c = Math.hypot(a, b);
  const h = c < 1e-6 ? 0 : normalizeHue((Math.atan2(b, a) * 180) / Math.PI);
  return { l: L, c, h };
}

/** Convert OKLCH coordinates to Oklab. */
export function oklchToOklab({ l, c, h }: OklchColor): OklabColor {
  const rad = (normalizeHue(h) * Math.PI) / 180;
  return {
    L: l,
    a: c * Math.cos(rad),
    b: c * Math.sin(rad),
  };
}

function isInLinearSrgbGamut({ r, g, b }: RgbColor): boolean {
  const eps = 1e-6;
  return (
    r >= -eps &&
    r <= 1 + eps &&
    g >= -eps &&
    g <= 1 + eps &&
    b >= -eps &&
    b <= 1 + eps
  );
}

/**
 * Convert OKLCH to the nearest in-gamut sRGB hex string using binary-search
 * chroma reduction that preserves perceptual lightness (L) and hue (H).
 */
export function oklchToSrgbHex(color: OklchColor): string {
  const l = clamp(color.l, 0, 1);
  if (l <= 0.0001) return '#000000';
  if (l >= 0.9999) return '#ffffff';

  const h = normalizeHue(color.h);
  const targetChroma = Math.max(0, color.c);

  const directLinear = oklabToLinearRgb(oklchToOklab({ l, c: targetChroma, h }));
  if (isInLinearSrgbGamut(directLinear)) {
    return rgbToHex({
      r: linearToRgb(directLinear.r),
      g: linearToRgb(directLinear.g),
      b: linearToRgb(directLinear.b),
    });
  }

  let low = 0;
  let high = targetChroma;
  for (let i = 0; i < 22; i += 1) {
    const mid = (low + high) * 0.5;
    const candidate = oklabToLinearRgb(oklchToOklab({ l, c: mid, h }));
    if (isInLinearSrgbGamut(candidate)) {
      low = mid;
    } else {
      high = mid;
    }
  }

  const mappedLinear = oklabToLinearRgb(oklchToOklab({ l, c: low, h }));
  return rgbToHex({
    r: linearToRgb(mappedLinear.r),
    g: linearToRgb(mappedLinear.g),
    b: linearToRgb(mappedLinear.b),
  });
}

/** Convert a hex color into OKLCH coordinates. */
export function hexToOklch(hex: string): OklchColor {
  const rgb = hexToRgb(hex);
  const oklab = linearRgbToOklab({
    r: rgbToLinear(rgb.r),
    g: rgbToLinear(rgb.g),
    b: rgbToLinear(rgb.b),
  });
  return oklabToOklch(oklab);
}

/** Format an OKLCH color using CSS Color Level 4 syntax. */
export function formatOklch(color: OklchColor): string {
  const l = roundTo(clamp(color.l, 0, 1), 3);
  const c = roundTo(Math.max(0, color.c), 3);
  const h = roundTo(normalizeHue(color.h), 1);
  return `oklch(${l} ${c} ${h})`;
}

/** Format a hex color or RGB struct as CSS rgb(r, g, b). */
export function formatRgb(color: string | RgbColor): string {
  const rgb = typeof color === 'string' ? hexToRgb(color) : color;
  return `rgb(${Math.round(clamp(rgb.r, 0, 255))}, ${Math.round(clamp(rgb.g, 0, 255))}, ${Math.round(clamp(rgb.b, 0, 255))})`;
}

/** Blend two hex colors perceptually in OKLCH/Oklab space. */
export function mixHexColors(hexA: string, hexB: string, ratioB: number): string {
  const t = clamp(ratioB, 0, 1);
  const aRgb = hexToRgb(hexA);
  const bRgb = hexToRgb(hexB);
  const labA = linearRgbToOklab({
    r: rgbToLinear(aRgb.r),
    g: rgbToLinear(aRgb.g),
    b: rgbToLinear(aRgb.b),
  });
  const labB = linearRgbToOklab({
    r: rgbToLinear(bRgb.r),
    g: rgbToLinear(bRgb.g),
    b: rgbToLinear(bRgb.b),
  });
  const mixed = {
    L: labA.L + (labB.L - labA.L) * t,
    a: labA.a + (labB.a - labA.a) * t,
    b: labA.b + (labB.b - labA.b) * t,
  };
  return oklchToSrgbHex(oklabToOklch(mixed));
}

function buildScaleFromRecipes(
  recipes: Record<ScaleStep, OklchColor>,
  mode: ColorMode,
  seed: OklchColor,
): ScaleResult {
  const steps = {} as ColorScale12;
  const oklch = {} as Record<ScaleStep, OklchColor>;
  for (const step of SCALE_STEPS) {
    const spec = recipes[step];
    const hex = oklchToSrgbHex(spec);
    steps[step] = hex;
    oklch[step] = {
      l: roundTo(clamp(spec.l, 0, 1), 4),
      c: roundTo(Math.max(0, spec.c), 4),
      h: roundTo(normalizeHue(spec.h), 2),
    };
  }
  return {
    steps,
    oklch,
    mode,
    seed: {
      l: roundTo(clamp(seed.l, 0, 1), 4),
      c: roundTo(Math.max(0, seed.c), 4),
      h: roundTo(normalizeHue(seed.h), 2),
    },
  };
}

/**
 * Generate a 12-step perceptual UI color scale following Radix/Tailwind/Arco semantics:
 * 1-2 canvas/subtle, 3-5 interactive fills, 6-8 borders, 9-10 solid/hover anchored to seed, 11-12 readable text.
 */
export function generateScale(
  seed: OklchColor,
  mode: ColorMode,
  opts: GenerateScaleOptions = {},
): ScaleResult {
  const h = normalizeHue(seed.h);
  const c = clamp(seed.c, 0, 0.36);
  const baseL = clamp(seed.l, 0.2, 0.9);
  const isInkSeed = c <= 0.035 && baseL <= 0.35;

  if (mode === 'light') {
    const l9 = isInkSeed
      ? clamp(baseL, 0.21, 0.35)
      : opts.preserveSeedLightness
        ? clamp(baseL, 0.25, 0.88)
        : clamp(baseL, 0.36, 0.84);
    const l10 = isInkSeed
      ? clamp(l9 + 0.065, 0.27, 0.42)
      : clamp(l9 - 0.055, 0.26, 0.78);
    // Keep step 11 dark enough for readable AA text on light surfaces even for bright hues.
    const l11 = isInkSeed ? 0.28 : clamp(Math.min(0.46, l9 * 0.78), 0.34, 0.46);
    const l12 = isInkSeed ? 0.14 : 0.25;
    const c11 = clamp(c * 0.88, 0, 0.22);

    const recipes: Record<ScaleStep, OklchColor> = {
      1: { l: 0.992, c: c * 0.06, h },
      2: { l: 0.974, c: c * 0.13, h },
      3: { l: 0.946, c: c * 0.24, h },
      4: { l: 0.912, c: c * 0.35, h },
      5: { l: 0.87, c: c * 0.48, h },
      6: { l: 0.818, c: c * 0.56, h },
      7: { l: 0.745, c: c * 0.68, h },
      8: { l: 0.648, c: c * 0.84, h },
      9: { l: l9, c, h },
      10: { l: l10, c: Math.min(0.35, c * 1.04), h },
      11: { l: l11, c: c11, h },
      12: { l: l12, c: Math.min(c * 0.55, 0.11), h },
    };
    return buildScaleFromRecipes(recipes, 'light', seed);
  }

  const l9 = isInkSeed
    ? 0.91
    : opts.preserveSeedLightness
      ? clamp(baseL, 0.35, 0.88)
      : clamp(baseL < 0.48 ? baseL + 0.1 : baseL, 0.48, 0.82);
  const c9 = isInkSeed
    ? opts.preserveDarkChroma
      ? c
      : Math.min(c * 0.85, 0.015)
    : opts.preserveDarkChroma
      ? c
      : c * 0.96;
  const l10 = isInkSeed ? 0.84 : clamp(l9 + 0.055, 0.54, 0.88);
  const l11 = isInkSeed ? 0.82 : clamp(Math.max(0.75, l9 + 0.18), 0.75, 0.84);
  const l12 = isInkSeed ? 0.96 : 0.935;

  const recipes: Record<ScaleStep, OklchColor> = {
    1: { l: 0.135, c: c * 0.1, h },
    2: { l: 0.168, c: c * 0.15, h },
    3: { l: 0.215, c: c * 0.26, h },
    4: { l: 0.258, c: c * 0.36, h },
    5: { l: 0.305, c: c * 0.46, h },
    6: { l: 0.358, c: c * 0.52, h },
    7: { l: 0.432, c: c * 0.62, h },
    8: { l: 0.535, c: c * 0.75, h },
    9: { l: l9, c: c9, h },
    10: { l: l10, c: c9 * 1.02, h },
    11: { l: l11, c: Math.min(c * 0.78, 0.19), h },
    12: { l: l12, c: Math.min(c * 0.26, 0.06), h },
  };
  return buildScaleFromRecipes(recipes, 'dark', seed);
}

function unwrapScale(scale: ColorScale12 | ScaleResult): ColorScale12 {
  return 'steps' in scale ? scale.steps : scale;
}

/** Map a 12-step UI scale to a 10-step scale (Ant Design, Arco, Mantine, TDesign). */
export function scale12To10(scale: ColorScale12 | ScaleResult): ColorScale10 {
  const s = unwrapScale(scale);
  return {
    1: s[2],
    2: s[3],
    3: s[4],
    4: s[5],
    5: s[7],
    6: s[9],
    7: s[10],
    8: s[11],
    9: mixHexColors(s[11], s[12], 0.5),
    10: s[12],
  };
}

/** Map a 12-step UI scale to Tailwind CSS 50..950 light-to-dark shades. */
export function scale12ToTailwind(
  scale: ColorScale12 | ScaleResult,
): TailwindColorScale {
  const lightSteps =
    'steps' in scale && scale.mode === 'dark'
      ? generateScale(scale.seed, 'light').steps
      : unwrapScale(scale);

  return {
    50: lightSteps[1],
    100: lightSteps[2],
    200: lightSteps[3],
    300: lightSteps[5],
    400: lightSteps[7],
    500: lightSteps[9],
    600: lightSteps[10],
    700: lightSteps[11],
    800: mixHexColors(lightSteps[11], lightSteps[12], 0.35),
    900: mixHexColors(lightSteps[11], lightSteps[12], 0.72),
    950: lightSteps[12],
  };
}

const NEUTRAL_TINT_CONFIG: Record<NeutralTint, { h: number; c: number; useBrand: boolean }> = {
  pure: { h: 0, c: 0, useBrand: false },
  slate: { h: 248, c: 0.014, useBrand: false },
  zinc: { h: 260, c: 0.006, useBrand: false },
  stone: { h: 72, c: 0.01, useBrand: false },
  mauve: { h: 305, c: 0.012, useBrand: false },
  'brand-subtle': { h: 0, c: 0.01, useBrand: true },
  'brand-rich': { h: 0, c: 0.022, useBrand: true },
};

/** Generate a 12-step neutral scale tailored to tint, brand hue, mode, and dark strategy. */
export function generateNeutralScale(
  tint: NeutralTint,
  brandHue: number,
  mode: ColorMode,
  darkStrategy: DarkStrategy = 'slate',
): ScaleResult {
  const cfg = NEUTRAL_TINT_CONFIG[tint];
  const baseHue = cfg.useBrand ? normalizeHue(brandHue) : cfg.h;
  const baseChroma = cfg.c;

  if (mode === 'light') {
    const recipes: Record<ScaleStep, OklchColor> = {
      1: { l: 0.986, c: baseChroma * 0.45, h: baseHue },
      2: { l: 0.968, c: baseChroma * 0.65, h: baseHue },
      3: { l: 0.938, c: baseChroma * 0.85, h: baseHue },
      4: { l: 0.905, c: baseChroma * 0.95, h: baseHue },
      5: { l: 0.862, c: baseChroma, h: baseHue },
      6: { l: 0.804, c: baseChroma, h: baseHue },
      7: { l: 0.618, c: baseChroma * 1.1, h: baseHue },
      8: { l: 0.502, c: baseChroma * 1.2, h: baseHue },
      9: { l: 0.46, c: baseChroma * 1.1, h: baseHue },
      10: { l: 0.405, c: baseChroma * 1.05, h: baseHue },
      11: { l: 0.395, c: baseChroma * 0.9, h: baseHue },
      12: { l: 0.165, c: baseChroma * 0.7, h: baseHue },
    };
    return buildScaleFromRecipes(recipes, 'light', {
      l: 0.46,
      c: baseChroma,
      h: baseHue,
    });
  }

  let darkHue = baseHue;
  let darkChroma = baseChroma;
  let l1 = 0.142;
  let l2 = 0.182;
  let l3 = 0.228;
  let l4 = 0.272;
  let l5 = 0.318;
  let l6 = 0.372;

  switch (darkStrategy) {
    case 'slate':
      darkHue = tint === 'pure' ? 248 : baseHue;
      darkChroma = tint === 'pure' ? 0.008 : Math.max(baseChroma, 0.014);
      break;
    case 'tinted':
      darkHue = normalizeHue(brandHue);
      darkChroma = Math.max(baseChroma, 0.022);
      l1 = 0.136;
      l2 = 0.178;
      break;
    case 'oled':
      darkChroma = tint === 'pure' ? 0 : Math.min(baseChroma, 0.008);
      l1 = 0;
      l2 = 0.105;
      l3 = 0.158;
      l4 = 0.21;
      l5 = 0.265;
      l6 = 0.335;
      break;
    case 'warm':
      darkHue = 58;
      darkChroma = tint === 'pure' ? 0.008 : Math.max(baseChroma, 0.013);
      l1 = 0.145;
      l2 = 0.185;
      break;
    case 'midnight':
      darkHue = 258;
      darkChroma = Math.max(baseChroma, 0.028);
      l1 = 0.122;
      l2 = 0.162;
      l3 = 0.212;
      break;
  }

  const recipes: Record<ScaleStep, OklchColor> = {
    1: { l: l1, c: darkChroma * 0.85, h: darkHue },
    2: { l: l2, c: darkChroma, h: darkHue },
    3: { l: l3, c: darkChroma, h: darkHue },
    4: { l: l4, c: darkChroma, h: darkHue },
    5: { l: l5, c: darkChroma, h: darkHue },
    6: { l: l6, c: darkChroma, h: darkHue },
    7: { l: 0.562, c: darkChroma * 1.1, h: darkHue },
    8: { l: 0.648, c: darkChroma * 1.1, h: darkHue },
    9: { l: 0.585, c: darkChroma * 0.9, h: darkHue },
    10: { l: 0.655, c: darkChroma * 0.85, h: darkHue },
    11: { l: 0.745, c: darkChroma * 0.7, h: darkHue },
    12: { l: 0.955, c: darkChroma * 0.35, h: darkHue },
  };
  return buildScaleFromRecipes(recipes, 'dark', {
    l: 0.585,
    c: darkChroma,
    h: darkHue,
  });
}

/** Derive a secondary brand seed color from the primary seed and harmony rule. */
export function deriveSecondarySeed(
  primary: OklchColor,
  harmony: HarmonyMode,
): OklchColor {
  const h = normalizeHue(primary.h);
  switch (harmony) {
    case 'monochrome': {
      const isAchromatic = primary.c <= 0.035;
      const shiftedL = primary.l > 0.55 ? primary.l - 0.12 : primary.l + 0.12;
      return {
        l: roundTo(clamp(shiftedL, 0.36, 0.74), 3),
        c: roundTo(
          isAchromatic
            ? clamp(primary.c, 0, 0.025)
            : clamp(primary.c * 0.62, 0.03, 0.2),
          3,
        ),
        h,
      };
    }
    case 'analogous':
      return {
        l: roundTo(clamp(primary.l, 0.42, 0.72), 3),
        c: roundTo(clamp(primary.c * 0.92, 0.06, 0.28), 3),
        h: roundTo(normalizeHue(h + 32), 1),
      };
    case 'complementary':
      return {
        l: roundTo(clamp(primary.l, 0.44, 0.72), 3),
        c: roundTo(clamp(primary.c * 0.9, 0.06, 0.26), 3),
        h: roundTo(normalizeHue(h + 180), 1),
      };
    case 'split-complementary':
      return {
        l: roundTo(clamp(primary.l, 0.44, 0.72), 3),
        c: roundTo(clamp(primary.c * 0.92, 0.06, 0.26), 3),
        h: roundTo(normalizeHue(h + 150), 1),
      };
    case 'triadic':
      return {
        l: roundTo(clamp(primary.l, 0.44, 0.72), 3),
        c: roundTo(clamp(primary.c * 0.92, 0.06, 0.26), 3),
        h: roundTo(normalizeHue(h + 120), 1),
      };
  }
}

const SEMANTIC_SEEDS: Record<
  SemanticStyle,
  {
    success: OklchColor;
    warning: OklchColor;
    danger: OklchColor;
    info: OklchColor;
  }
> = {
  standard: {
    success: { l: 0.51, c: 0.125, h: 152 },
    warning: { l: 0.72, c: 0.13, h: 74 },
    danger: { l: 0.52, c: 0.16, h: 25 },
    info: { l: 0.52, c: 0.13, h: 242 },
  },
  vivid: {
    success: { l: 0.61, c: 0.205, h: 149 },
    warning: { l: 0.76, c: 0.195, h: 78 },
    danger: { l: 0.59, c: 0.245, h: 24 },
    info: { l: 0.61, c: 0.215, h: 245 },
  },
  soft: {
    success: { l: 0.5, c: 0.11, h: 155 },
    warning: { l: 0.74, c: 0.12, h: 76 },
    danger: { l: 0.51, c: 0.14, h: 22 },
    info: { l: 0.51, c: 0.115, h: 240 },
  },
  'high-contrast': {
    success: { l: 0.41, c: 0.155, h: 152 },
    warning: { l: 0.78, c: 0.175, h: 78 },
    danger: { l: 0.42, c: 0.205, h: 25 },
    info: { l: 0.41, c: 0.18, h: 244 },
  },
};

/** Generate 12-step semantic status scales for success, warning, danger, and info. */
export function generateSemanticScales(
  semanticStyle: SemanticStyle,
  mode: ColorMode,
): SemanticScales {
  const seeds = SEMANTIC_SEEDS[semanticStyle];
  const preserve = semanticStyle === 'high-contrast';
  return {
    success: generateScale(seeds.success, mode, { preserveSeedLightness: preserve }),
    warning: generateScale(seeds.warning, mode, { preserveSeedLightness: preserve }),
    danger: generateScale(seeds.danger, mode, { preserveSeedLightness: preserve }),
    info: generateScale(seeds.info, mode, { preserveSeedLightness: preserve }),
  };
}

/** Generate an 8-color accessible data visualization palette. */
export function generateChartPalette(
  primary: OklchColor,
  style: ChartPaletteStyle,
  mode: ColorMode,
): [string, string, string, string, string, string, string, string] {
  const h0 = normalizeHue(primary.h);

  const okabeItoLight = [
    '#0072b2',
    '#e69f00',
    '#009e73',
    '#d55e00',
    '#cc79a7',
    '#56b4e9',
    '#f0e442',
    '#334155',
  ] as const;

  const okabeItoDark = [
    '#3898d8',
    '#f2b229',
    '#22c195',
    '#f07a32',
    '#df95be',
    '#74c6f2',
    '#f5eb6e',
    '#94a3b8',
  ] as const;

  if (style === 'okabe-ito') {
    return [...(mode === 'light' ? okabeItoLight : okabeItoDark)];
  }

  let specs: OklchColor[];
  switch (style) {
    case 'brand-derived': {
      if (primary.c <= 0.04) {
        // Architectural graphite + steel-slate + cool-neutral 8-step ramp (Vercel / Linear / Stripe Analytics)
        specs =
          mode === 'light'
            ? [
                { l: clamp(primary.l, 0.22, 0.34), c: Math.max(primary.c, 0.008), h: h0 },
                { l: 0.47, c: 0.028, h: 252 },
                { l: 0.52, c: 0.065, h: 245 },
                { l: 0.56, c: 0.012, h: 260 },
                { l: 0.54, c: 0.055, h: 190 },
                { l: 0.58, c: 0.022, h: 68 },
                { l: 0.67, c: 0.024, h: 250 },
                { l: 0.37, c: 0.032, h: 248 },
              ]
            : [
                { l: 0.88, c: Math.min(Math.max(primary.c, 0.006), 0.012), h: h0 },
                { l: 0.72, c: 0.028, h: 252 },
                { l: 0.7, c: 0.068, h: 245 },
                { l: 0.62, c: 0.012, h: 260 },
                { l: 0.71, c: 0.058, h: 190 },
                { l: 0.68, c: 0.024, h: 68 },
                { l: 0.54, c: 0.024, h: 250 },
                { l: 0.8, c: 0.032, h: 248 },
              ];
      } else {
        // Calm commercial tonal ramp anchored to primary + subtle slate/stone/steel counterparts
        const baseC = clamp(primary.c, 0.06, 0.16);
        const anchorL =
          mode === 'light'
            ? clamp(primary.l, 0.42, 0.58)
            : clamp(Math.max(primary.l, 0.65), 0.65, 0.76);
        specs =
          mode === 'light'
            ? [
                { l: anchorL, c: baseC, h: h0 },
                { l: 0.54, c: 0.035, h: 250 },
                { l: 0.57, c: clamp(baseC * 0.65, 0.05, 0.11), h: normalizeHue(h0 + 24) },
                { l: 0.66, c: clamp(baseC * 0.55, 0.045, 0.095), h: normalizeHue(h0 - 18) },
                { l: 0.39, c: clamp(baseC * 0.78, 0.05, 0.11), h: normalizeHue(h0 + 6) },
                { l: 0.52, c: 0.075, h: 222 },
                { l: 0.6, c: 0.045, h: 68 },
                { l: 0.49, c: 0.07, h: 176 },
              ]
            : [
                { l: anchorL, c: clamp(baseC, 0.06, 0.15), h: h0 },
                { l: 0.68, c: 0.035, h: 250 },
                { l: 0.72, c: clamp(baseC * 0.65, 0.05, 0.11), h: normalizeHue(h0 + 24) },
                { l: 0.79, c: clamp(baseC * 0.55, 0.045, 0.095), h: normalizeHue(h0 - 18) },
                { l: 0.56, c: clamp(baseC * 0.78, 0.05, 0.11), h: normalizeHue(h0 + 6) },
                { l: 0.7, c: 0.078, h: 222 },
                { l: 0.74, c: 0.048, h: 68 },
                { l: 0.67, c: 0.072, h: 176 },
              ];
      }
      break;
    }
    case 'enterprise':
      specs = [
        { l: mode === 'light' ? 0.52 : 0.69, c: 0.135, h: 252 },
        { l: mode === 'light' ? 0.56 : 0.72, c: 0.115, h: 175 },
        { l: mode === 'light' ? 0.64 : 0.75, c: 0.12, h: 72 },
        { l: mode === 'light' ? 0.53 : 0.7, c: 0.125, h: 286 },
        { l: mode === 'light' ? 0.54 : 0.69, c: 0.14, h: 24 },
        { l: mode === 'light' ? 0.57 : 0.73, c: 0.11, h: 215 },
        { l: mode === 'light' ? 0.58 : 0.73, c: 0.115, h: 145 },
        { l: mode === 'light' ? 0.52 : 0.66, c: 0.03, h: 248 },
      ];
      break;
    case 'editorial':
      specs = [
        { l: mode === 'light' ? 0.48 : 0.68, c: 0.11, h: 24 },
        { l: mode === 'light' ? 0.52 : 0.7, c: 0.09, h: 145 },
        { l: mode === 'light' ? 0.58 : 0.74, c: 0.12, h: 74 },
        { l: mode === 'light' ? 0.47 : 0.67, c: 0.11, h: 255 },
        { l: mode === 'light' ? 0.51 : 0.7, c: 0.11, h: 325 },
        { l: mode === 'light' ? 0.55 : 0.72, c: 0.09, h: 196 },
        { l: mode === 'light' ? 0.45 : 0.66, c: 0.07, h: 52 },
        { l: mode === 'light' ? 0.46 : 0.68, c: 0.02, h: 240 },
      ];
      break;
    case 'telemetry':
      specs = [
        { l: mode === 'light' ? 0.6 : 0.74, c: 0.18, h: 212 },
        { l: mode === 'light' ? 0.59 : 0.73, c: 0.19, h: 154 },
        { l: mode === 'light' ? 0.7 : 0.78, c: 0.18, h: 78 },
        { l: mode === 'light' ? 0.58 : 0.7, c: 0.22, h: 22 },
        { l: mode === 'light' ? 0.57 : 0.71, c: 0.2, h: 288 },
        { l: mode === 'light' ? 0.66 : 0.76, c: 0.18, h: 124 },
        { l: mode === 'light' ? 0.6 : 0.72, c: 0.2, h: 348 },
        { l: mode === 'light' ? 0.55 : 0.69, c: 0.16, h: 248 },
      ];
      break;
  }

  return [
    oklchToSrgbHex(specs[0]),
    oklchToSrgbHex(specs[1]),
    oklchToSrgbHex(specs[2]),
    oklchToSrgbHex(specs[3]),
    oklchToSrgbHex(specs[4]),
    oklchToSrgbHex(specs[5]),
    oklchToSrgbHex(specs[6]),
    oklchToSrgbHex(specs[7]),
  ];
}
