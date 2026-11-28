/**
 * Compiles a FormeConfig v2 into light & dark 12-step perceptual scales,
 * semantic color tokens, typography ramp, spacing ruler, shadows, radii, motion,
 * and scoped `--fm-*` CSS custom properties for `[data-forme-preview]`.
 */

import {
  deriveSecondarySeed,
  generateChartPalette,
  generateNeutralScale,
  generateScale,
  generateSemanticScales,
  hexToOklch,
  hexToRgb,
  oklchToSrgbHex,
  type ColorMode,
  type OklchColor,
  type ScaleResult,
} from '../color/oklch';
import {
  ensureWcagContrast,
  getWcagContrast,
  pickAccessibleTextColor,
} from '../color/wcag';
import {
  CJK_FONTS,
  LATIN_FONTS,
  MONO_FONTS,
  type BorderContrast,
  type ElevationLevel,
  type FormeConfig,
  type HeadingTracking,
  type MotionProfile,
  type RadiusToken,
} from '../schema/config';

export interface SemanticStatusTokens {
  solid: string;
  hover: string;
  fg: string;
  soft: string;
  softFg: string;
  border: string;
}

export interface SemanticColorTokens {
  canvas: string;
  surface: string;
  subtle: string;
  elevated: string;
  surfaceGlass: string;
  fg: string;
  fgMuted: string;
  fgSubtle: string;
  border: string;
  borderStrong: string;
  primary: string;
  primaryHover: string;
  primaryFg: string;
  primarySoft: string;
  primarySoftFg: string;
  secondary: string;
  secondaryHover: string;
  secondaryFg: string;
  secondarySoft: string;
  secondarySoftFg: string;
  focusRing: string;
  success: SemanticStatusTokens;
  warning: SemanticStatusTokens;
  danger: SemanticStatusTokens;
  info: SemanticStatusTokens;
  chart: [string, string, string, string, string, string, string, string];
}

export interface ModeScales {
  primary: ScaleResult;
  secondary: ScaleResult;
  neutral: ScaleResult;
  success: ScaleResult;
  warning: ScaleResult;
  danger: ScaleResult;
  info: ScaleResult;
}

export interface ModeShadows {
  sm: string;
  md: string;
  lg: string;
}

export interface ResolvedModePalette {
  scales: ModeScales;
  semantic: SemanticColorTokens;
  shadows: ModeShadows;
}

export type TypographyStepKey =
  | 'xs'
  | 'sm'
  | 'base'
  | 'lg'
  | 'xl'
  | '2xl'
  | '3xl'
  | '4xl';

export interface TypographyStepSpec {
  fontSize: number;
  lineHeight: number;
  letterSpacing: string;
}

export type TypographyRamp = Record<TypographyStepKey, TypographyStepSpec>;

export interface ResolvedSpacing {
  unit: number;
  densityMultiplier: number;
  scale: Record<0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 16, number>;
  pagePaddingPx: number;
  cardPaddingPx: number;
  sectionGapPx: number;
  controlHeight: {
    sm: number;
    md: number;
    lg: number;
  };
  sidebarWidthPx: number;
  maxContentWidth: string;
}

export interface ResolvedRadii {
  control: number;
  card: number;
  badge: number;
  pill: number;
}

export interface ResolvedMotion {
  fastMs: number;
  baseMs: number;
  slowMs: number;
  easing: string;
  springEasing: string;
  cubicBezier: [number, number, number, number];
  activeScale: string;
  hoverLift: string;
}

export interface ResolvedDesignSystem {
  config: FormeConfig;
  mode: ColorMode;
  primarySeed: OklchColor;
  secondarySeed: OklchColor;
  light: ResolvedModePalette;
  dark: ResolvedModePalette;
  typography: {
    baseSize: number;
    scale: number;
    bodyLineHeight: number;
    headingWeight: number;
    headingTracking: string;
    ramp: TypographyRamp;
  };
  spacing: ResolvedSpacing;
  radii: ResolvedRadii;
  backdropBlur: string;
  motion: ResolvedMotion;
  icon: {
    library: FormeConfig['iconMotion']['iconLibrary'];
    size: number;
    stroke: number;
  };
  fonts: {
    sans: string;
    heading: string;
    mono: string;
    sansList: string[];
    monoList: string[];
  };
}

const RADIUS_PX: Record<RadiusToken, number> = {
  none: 0,
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  pill: 9999,
};

const HEADING_TRACKING: Record<HeadingTracking, string> = {
  tight: '-0.025em',
  normal: '-0.005em',
  wide: '0.02em',
};

const DENSITY_MULTIPLIER = {
  compact: 0.85,
  comfortable: 1,
  spacious: 1.2,
} as const;

const CONTROL_HEIGHTS = {
  compact: { sm: 28, md: 32, lg: 38 },
  comfortable: { sm: 32, md: 38, lg: 44 },
  spacious: { sm: 36, md: 42, lg: 48 },
} as const;

const PAGE_PADDING_BASE = {
  compact: 16,
  standard: 24,
  generous: 36,
} as const;

const CARD_PADDING_BASE = {
  compact: 14,
  balanced: 20,
  airy: 28,
} as const;

const MOTION_SPECS: Record<
  MotionProfile,
  {
    fastMs: number;
    baseMs: number;
    slowMs: number;
    easing: string;
    springEasing: string;
    cubicBezier: [number, number, number, number];
  }
> = {
  snappy: {
    fastMs: 110,
    baseMs: 170,
    slowMs: 240,
    easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    springEasing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    cubicBezier: [0.2, 0.8, 0.2, 1],
  },
  smooth: {
    fastMs: 160,
    baseMs: 240,
    slowMs: 340,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    springEasing: 'cubic-bezier(0.25, 1, 0.5, 1)',
    cubicBezier: [0.4, 0, 0.2, 1],
  },
  spring: {
    fastMs: 180,
    baseMs: 280,
    slowMs: 400,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    springEasing: 'cubic-bezier(0.34, 1.4, 0.64, 1)',
    cubicBezier: [0.34, 1.4, 0.64, 1],
  },
  calm: {
    fastMs: 220,
    baseMs: 320,
    slowMs: 480,
    easing: 'cubic-bezier(0.33, 1, 0.68, 1)',
    springEasing: 'cubic-bezier(0.33, 1, 0.68, 1)',
    cubicBezier: [0.33, 1, 0.68, 1],
  },
  none: {
    fastMs: 0,
    baseMs: 0,
    slowMs: 0,
    easing: 'linear',
    springEasing: 'linear',
    cubicBezier: [0, 0, 1, 1],
  },
};

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function resolveShadows(
  elevation: ElevationLevel,
  mode: ColorMode,
  primaryHex: string,
  borderStrongHex: string,
): ModeShadows {
  if (elevation === 'none') {
    return { sm: 'none', md: 'none', lg: 'none' };
  }
  if (elevation === 'hard') {
    const ink = mode === 'light' ? '#09090b' : borderStrongHex;
    return {
      sm: `2px 2px 0 0 ${ink}`,
      md: `4px 4px 0 0 ${ink}`,
      lg: `6px 6px 0 0 ${ink}`,
    };
  }
  if (elevation === 'colored') {
    const a1 = mode === 'light' ? 0.14 : 0.28;
    const a2 = mode === 'light' ? 0.2 : 0.36;
    return {
      sm: `0 2px 6px -1px ${rgba(primaryHex, a1)}, 0 1px 2px 0 ${rgba('#000000', 0.05)}`,
      md: `0 8px 20px -4px ${rgba(primaryHex, a1)}, 0 3px 8px -2px ${rgba('#000000', 0.06)}`,
      lg: `0 18px 38px -8px ${rgba(primaryHex, a2)}, 0 6px 16px -4px ${rgba('#000000', 0.08)}`,
    };
  }

  const baseAlpha =
    elevation === 'subtle'
      ? mode === 'light'
        ? 0.05
        : 0.24
      : elevation === 'balanced'
        ? mode === 'light'
          ? 0.09
          : 0.34
        : mode === 'light'
          ? 0.14
          : 0.45;

  return {
    sm: `0 1px 2px 0 ${rgba('#000000', round1(baseAlpha * 0.9))}`,
    md: `0 4px 12px -2px ${rgba('#000000', baseAlpha)}, 0 2px 4px -2px ${rgba('#000000', round1(baseAlpha * 0.6))}`,
    lg: `0 16px 36px -6px ${rgba('#000000', round1(Math.min(0.65, baseAlpha * 1.45)))}, 0 6px 14px -4px ${rgba('#000000', round1(baseAlpha * 0.7))}`,
  };
}

function resolveStatusTokens(
  scale: ScaleResult,
  mode: ColorMode,
  wcagTarget: 'AA' | 'AAA',
  borderContrast: BorderContrast,
): SemanticStatusTokens {
  let solid = scale.steps[9];
  let hover = scale.steps[10];
  let fg = pickAccessibleTextColor(solid);

  if (wcagTarget === 'AAA' && getWcagContrast(fg, solid) < 7) {
    if (mode === 'dark') {
      const ok = hexToOklch(solid);
      solid = oklchToSrgbHex({ l: 0.77, c: Math.min(ok.c, 0.17), h: ok.h });
      hover = oklchToSrgbHex({ l: 0.82, c: Math.min(ok.c, 0.17), h: ok.h });
      fg = pickAccessibleTextColor(solid);
    }
  }

  const soft = scale.steps[3];
  const softTarget = wcagTarget === 'AAA' ? 7 : 4.5;
  const softFg =
    wcagTarget === 'AAA'
      ? ensureWcagContrast(scale.steps[12], soft, 7)
      : ensureWcagContrast(scale.steps[11], soft, softTarget);

  const border =
    borderContrast === 'subtle'
      ? scale.steps[6]
      : borderContrast === 'strong'
        ? scale.steps[8]
        : scale.steps[7];

  return {
    solid,
    hover,
    fg,
    soft,
    softFg,
    border,
  };
}

function resolveModePalette(
  config: FormeConfig,
  secondarySeed: OklchColor,
  mode: ColorMode,
): ResolvedModePalette {
  const { color, surface, engineering } = config;
  const primary = generateScale(color.primary, mode);
  const secondary = generateScale(secondarySeed, mode);
  const neutral = generateNeutralScale(
    color.neutralTint,
    color.primary.h,
    mode,
    color.darkStrategy,
  );
  const semantics = generateSemanticScales(color.semanticStyle, mode);
  const chart = generateChartPalette(color.primary, color.chartPalette, mode);

  const isTinted = surface.paradigm === 'tinted';
  const isFlat = surface.paradigm === 'flat';
  const isGlass = surface.paradigm === 'glass';

  let canvas: string;
  let cardSurface: string;
  let subtle: string;
  let elevated: string;

  if (mode === 'light') {
    if (isTinted) {
      canvas = primary.steps[2];
      cardSurface = '#ffffff';
      subtle = primary.steps[3];
      elevated = '#ffffff';
    } else if (color.surfaceContrast === 'low') {
      canvas = neutral.steps[2];
      cardSurface = neutral.steps[1];
      subtle = neutral.steps[3];
      elevated = '#ffffff';
    } else if (color.surfaceContrast === 'high') {
      canvas = isFlat ? '#ffffff' : neutral.steps[2];
      cardSurface = '#ffffff';
      subtle = neutral.steps[3];
      elevated = '#ffffff';
    } else {
      canvas = neutral.steps[2];
      cardSurface = '#ffffff';
      subtle = neutral.steps[3];
      elevated = '#ffffff';
    }
  } else {
    if (color.darkStrategy === 'oled') {
      canvas = '#000000';
      cardSurface = neutral.steps[2];
      subtle = neutral.steps[3];
      elevated = neutral.steps[4];
    } else if (isTinted) {
      canvas = primary.steps[1];
      cardSurface = primary.steps[2];
      subtle = primary.steps[3];
      elevated = primary.steps[4];
    } else if (color.surfaceContrast === 'high') {
      canvas = neutral.steps[1];
      cardSurface = neutral.steps[2];
      subtle = neutral.steps[3];
      elevated = neutral.steps[4];
    } else {
      canvas = neutral.steps[1];
      cardSurface = neutral.steps[2];
      subtle = neutral.steps[3];
      elevated = neutral.steps[4];
    }
  }

  const surfaceGlass = isGlass
    ? mode === 'light'
      ? rgba('#ffffff', 0.72)
      : rgba(cardSurface, 0.72)
    : cardSurface;

  const minBodyRatio = engineering.wcagTarget === 'AAA' ? 7 : 4.5;
  const fg = ensureWcagContrast(neutral.steps[12], canvas, minBodyRatio);

  const rawMuted =
    color.surfaceContrast === 'high' || engineering.wcagTarget === 'AAA'
      ? oklchToSrgbHex({
          l: mode === 'light' ? 0.34 : 0.8,
          c: neutral.oklch[11].c,
          h: neutral.oklch[11].h,
        })
      : neutral.steps[11];
  const fgMuted = ensureWcagContrast(rawMuted, canvas, minBodyRatio);
  const fgSubtle = neutral.steps[9];

  const border =
    surface.borderContrast === 'subtle'
      ? neutral.steps[5]
      : surface.borderContrast === 'strong'
        ? neutral.steps[7]
        : neutral.steps[6];
  const borderStrong =
    surface.borderContrast === 'subtle'
      ? neutral.steps[6]
      : surface.borderContrast === 'strong'
        ? neutral.steps[8]
        : neutral.steps[7];

  let solidPrimary = primary.steps[9];
  let hoverPrimary = primary.steps[10];
  let primaryFg = pickAccessibleTextColor(solidPrimary);
  if (
    engineering.wcagTarget === 'AAA' &&
    mode === 'dark' &&
    getWcagContrast(primaryFg, solidPrimary) < 7
  ) {
    const ok = hexToOklch(solidPrimary);
    solidPrimary = oklchToSrgbHex({ l: 0.76, c: Math.min(ok.c, 0.16), h: ok.h });
    hoverPrimary = oklchToSrgbHex({ l: 0.81, c: Math.min(ok.c, 0.16), h: ok.h });
    primaryFg = pickAccessibleTextColor(solidPrimary);
  }

  const primarySoft = primary.steps[3];
  const primarySoftFg =
    engineering.wcagTarget === 'AAA'
      ? ensureWcagContrast(primary.steps[12], primarySoft, 7)
      : ensureWcagContrast(primary.steps[11], primarySoft, 4.5);

  let solidSecondary = secondary.steps[9];
  let hoverSecondary = secondary.steps[10];
  let secondaryFg = pickAccessibleTextColor(solidSecondary);
  if (
    engineering.wcagTarget === 'AAA' &&
    getWcagContrast(secondaryFg, solidSecondary) < 7
  ) {
    const ok = hexToOklch(solidSecondary);
    solidSecondary = oklchToSrgbHex({
      l: mode === 'light' ? 0.39 : 0.76,
      c: Math.min(ok.c, 0.16),
      h: ok.h,
    });
    hoverSecondary = oklchToSrgbHex({
      l: mode === 'light' ? 0.34 : 0.81,
      c: Math.min(ok.c, 0.16),
      h: ok.h,
    });
    secondaryFg = pickAccessibleTextColor(solidSecondary);
  }

  const secondarySoft = secondary.steps[3];
  const secondarySoftFg =
    engineering.wcagTarget === 'AAA'
      ? ensureWcagContrast(secondary.steps[12], secondarySoft, 7)
      : ensureWcagContrast(secondary.steps[11], secondarySoft, 4.5);

  const focusRing =
    surface.paradigm === 'brutalist'
      ? fg
      : mode === 'light'
        ? solidPrimary
        : primary.steps[8];

  const semantic: SemanticColorTokens = {
    canvas,
    surface: cardSurface,
    subtle,
    elevated,
    surfaceGlass,
    fg,
    fgMuted,
    fgSubtle,
    border,
    borderStrong,
    primary: solidPrimary,
    primaryHover: hoverPrimary,
    primaryFg,
    primarySoft,
    primarySoftFg,
    secondary: solidSecondary,
    secondaryHover: hoverSecondary,
    secondaryFg,
    secondarySoft,
    secondarySoftFg,
    focusRing,
    success: resolveStatusTokens(
      semantics.success,
      mode,
      engineering.wcagTarget,
      surface.borderContrast,
    ),
    warning: resolveStatusTokens(
      semantics.warning,
      mode,
      engineering.wcagTarget,
      surface.borderContrast,
    ),
    danger: resolveStatusTokens(
      semantics.danger,
      mode,
      engineering.wcagTarget,
      surface.borderContrast,
    ),
    info: resolveStatusTokens(
      semantics.info,
      mode,
      engineering.wcagTarget,
      surface.borderContrast,
    ),
    chart,
  };

  return {
    scales: {
      primary,
      secondary,
      neutral,
      success: semantics.success,
      warning: semantics.warning,
      danger: semantics.danger,
      info: semantics.info,
    },
    semantic,
    shadows: resolveShadows(surface.elevation, mode, solidPrimary, borderStrong),
  };
}

function buildTypographyRamp(config: FormeConfig): TypographyRamp {
  const base = config.typography.baseSize;
  const r = config.typography.typeScale;
  const tracking = HEADING_TRACKING[config.typography.headingTracking];
  const bodyLh = config.typography.bodyLineHeight;

  const xsSize = Math.max(11, round1(base / r));
  const smSize = Math.max(11.5, round1(base * 0.875));
  const lgSize = round1(base * r);
  const xlSize = round1(base * r ** 2);
  const xxlSize = round1(base * r ** 3);
  const xxxlSize = round1(base * r ** 4);
  const xxxxlSize = round1(base * r ** 5);

  return {
    xs: { fontSize: xsSize, lineHeight: 1.4, letterSpacing: '0.01em' },
    sm: { fontSize: smSize, lineHeight: 1.45, letterSpacing: '0' },
    base: { fontSize: base, lineHeight: bodyLh, letterSpacing: '0' },
    lg: { fontSize: lgSize, lineHeight: 1.45, letterSpacing: tracking },
    xl: { fontSize: xlSize, lineHeight: 1.35, letterSpacing: tracking },
    '2xl': { fontSize: xxlSize, lineHeight: 1.25, letterSpacing: tracking },
    '3xl': { fontSize: xxxlSize, lineHeight: 1.2, letterSpacing: tracking },
    '4xl': { fontSize: xxxxlSize, lineHeight: 1.12, letterSpacing: tracking },
  };
}

function resolveRadii(config: FormeConfig): ResolvedRadii {
  const control = RADIUS_PX[config.surface.radius];
  const mode = config.surface.cardRadiusMode;
  let card = control;
  if (mode === 'larger') {
    card = control === 0 ? 0 : control >= 9999 ? 24 : Math.min(24, control + 6);
  } else if (mode === 'sharp') {
    card = control === 0 ? 0 : Math.min(6, Math.round(control * 0.5));
  } else if (control >= 9999) {
    card = 20;
  }

  const badge =
    control >= 9999 ? 9999 : control === 0 ? 0 : Math.max(4, Math.round(control * 0.75));

  return {
    control,
    card,
    badge,
    pill: 9999,
  };
}

/** Compile a complete FormeConfig into light/dark scales, semantic tokens, and design geometry. */
export function resolveDesignSystem(config: FormeConfig): ResolvedDesignSystem {
  const secondarySeed = deriveSecondarySeed(
    config.color.primary,
    config.color.harmony,
  );
  const light = resolveModePalette(config, secondarySeed, 'light');
  const dark = resolveModePalette(config, secondarySeed, 'dark');

  const latin = LATIN_FONTS[config.typography.latinFont];
  const cjk = CJK_FONTS[config.typography.cjkFont];
  const mono = MONO_FONTS[config.typography.monoFont];

  const sansStack = `${latin.stack}, ${cjk.stack}, sans-serif`;
  const headingStack = sansStack;
  const monoStack = `${mono.stack}, ${cjk.stack}`;

  const u = config.layout.spacingUnit;
  const mult = DENSITY_MULTIPLIER[config.layout.density];
  const motionSpec = MOTION_SPECS[config.iconMotion.motionProfile];

  return {
    config,
    mode: config.color.mode,
    primarySeed: config.color.primary,
    secondarySeed,
    light,
    dark,
    typography: {
      baseSize: config.typography.baseSize,
      scale: config.typography.typeScale,
      bodyLineHeight: config.typography.bodyLineHeight,
      headingWeight: config.typography.headingWeight,
      headingTracking: HEADING_TRACKING[config.typography.headingTracking],
      ramp: buildTypographyRamp(config),
    },
    spacing: {
      unit: u,
      densityMultiplier: mult,
      scale: {
        0: 0,
        1: u,
        2: u * 2,
        3: u * 3,
        4: u * 4,
        5: u * 5,
        6: u * 6,
        8: u * 8,
        10: u * 10,
        12: u * 12,
        16: u * 16,
      },
      pagePaddingPx: Math.round(PAGE_PADDING_BASE[config.layout.pagePadding] * mult),
      cardPaddingPx: Math.round(CARD_PADDING_BASE[config.layout.cardPadding] * mult),
      sectionGapPx: Math.round(20 * mult),
      controlHeight: { ...CONTROL_HEIGHTS[config.layout.density] },
      sidebarWidthPx: config.layout.sidebarWidth,
      maxContentWidth:
        config.layout.maxContentWidth === 'fluid'
          ? '100%'
          : `${config.layout.maxContentWidth}px`,
    },
    radii: resolveRadii(config),
    backdropBlur: config.surface.paradigm === 'glass' ? '16px' : '0px',
    motion: {
      ...motionSpec,
      activeScale:
        config.iconMotion.motionProfile === 'none' || !config.iconMotion.activeScale
          ? '1'
          : '0.97',
      hoverLift:
        config.iconMotion.motionProfile === 'none' || !config.iconMotion.hoverLift
          ? '0px'
          : '-2px',
    },
    icon: {
      library: config.iconMotion.iconLibrary,
      size: config.iconMotion.iconSize,
      stroke: config.iconMotion.iconStroke,
    },
    fonts: {
      sans: sansStack,
      heading: headingStack,
      mono: monoStack,
      sansList: [latin.name, cjk.name, 'sans-serif'],
      monoList: [mono.name, 'monospace'],
    },
  };
}

/** Build scoped `--fm-*` CSS custom properties for `[data-forme-preview]`. */
export function buildPreviewCssVars(
  resolved: ResolvedDesignSystem,
  mode: ColorMode = resolved.mode,
): Record<string, string> {
  const palette = mode === 'dark' ? resolved.dark : resolved.light;
  const s = palette.semantic;
  const { scales, shadows } = palette;
  const { config, typography, spacing, radii, motion, icon, fonts } = resolved;

  const focusShadow =
    config.surface.focusRing === 'glow'
      ? `0 0 0 3px ${rgba(s.focusRing, 0.3)}`
      : config.surface.focusRing === 'double'
        ? `0 0 0 2px ${s.surface}, 0 0 0 4px ${s.focusRing}`
        : `0 0 0 2px ${s.canvas}, 0 0 0 4px ${s.focusRing}`;

  const vars: Record<string, string> = {
    '--fm-canvas': s.canvas,
    '--fm-surface': s.surface,
    '--fm-subtle': s.subtle,
    '--fm-elevated': s.elevated,
    '--fm-surface-glass': s.surfaceGlass,
    '--fm-fg': s.fg,
    '--fm-fg-muted': s.fgMuted,
    '--fm-fg-subtle': s.fgSubtle,
    '--fm-border': s.border,
    '--fm-border-strong': s.borderStrong,
    '--fm-border-width': `${config.surface.borderWidth}px`,
    '--fm-primary': s.primary,
    '--fm-primary-hover': s.primaryHover,
    '--fm-primary-fg': s.primaryFg,
    '--fm-primary-soft': s.primarySoft,
    '--fm-primary-soft-fg': s.primarySoftFg,
    '--fm-secondary': s.secondary,
    '--fm-secondary-hover': s.secondaryHover,
    '--fm-secondary-fg': s.secondaryFg,
    '--fm-secondary-soft': s.secondarySoft,
    '--fm-secondary-soft-fg': s.secondarySoftFg,
    '--fm-focus-ring': s.focusRing,
    '--fm-focus-shadow': focusShadow,
    '--fm-success': s.success.solid,
    '--fm-success-hover': s.success.hover,
    '--fm-success-fg': s.success.fg,
    '--fm-success-soft': s.success.soft,
    '--fm-success-soft-fg': s.success.softFg,
    '--fm-success-border': s.success.border,
    '--fm-warning': s.warning.solid,
    '--fm-warning-hover': s.warning.hover,
    '--fm-warning-fg': s.warning.fg,
    '--fm-warning-soft': s.warning.soft,
    '--fm-warning-soft-fg': s.warning.softFg,
    '--fm-warning-border': s.warning.border,
    '--fm-danger': s.danger.solid,
    '--fm-danger-hover': s.danger.hover,
    '--fm-danger-fg': s.danger.fg,
    '--fm-danger-soft': s.danger.soft,
    '--fm-danger-soft-fg': s.danger.softFg,
    '--fm-danger-border': s.danger.border,
    '--fm-info': s.info.solid,
    '--fm-info-hover': s.info.hover,
    '--fm-info-fg': s.info.fg,
    '--fm-info-soft': s.info.soft,
    '--fm-info-soft-fg': s.info.softFg,
    '--fm-info-border': s.info.border,
    '--fm-font-sans': fonts.sans,
    '--fm-font-heading': fonts.heading,
    '--fm-font-mono': fonts.mono,
    '--fm-text-xs': `${typography.ramp.xs.fontSize}px`,
    '--fm-text-sm': `${typography.ramp.sm.fontSize}px`,
    '--fm-text-base': `${typography.ramp.base.fontSize}px`,
    '--fm-text-lg': `${typography.ramp.lg.fontSize}px`,
    '--fm-text-xl': `${typography.ramp.xl.fontSize}px`,
    '--fm-text-2xl': `${typography.ramp['2xl'].fontSize}px`,
    '--fm-text-3xl': `${typography.ramp['3xl'].fontSize}px`,
    '--fm-text-4xl': `${typography.ramp['4xl'].fontSize}px`,
    '--fm-leading-body': String(typography.bodyLineHeight),
    '--fm-heading-weight': String(typography.headingWeight),
    '--fm-heading-tracking': typography.headingTracking,
    '--fm-radius-control': `${radii.control}px`,
    '--fm-radius-card': `${radii.card}px`,
    '--fm-radius-badge': `${radii.badge}px`,
    '--fm-radius-pill': `${radii.pill}px`,
    '--fm-shadow-sm': shadows.sm,
    '--fm-shadow-md': shadows.md,
    '--fm-shadow-lg': shadows.lg,
    '--fm-backdrop-blur': resolved.backdropBlur,
    '--fm-space-unit': `${spacing.unit}px`,
    '--fm-page-padding': `${spacing.pagePaddingPx}px`,
    '--fm-card-padding': `${spacing.cardPaddingPx}px`,
    '--fm-section-gap': `${spacing.sectionGapPx}px`,
    '--fm-control-sm': `${spacing.controlHeight.sm}px`,
    '--fm-control-md': `${spacing.controlHeight.md}px`,
    '--fm-control-lg': `${spacing.controlHeight.lg}px`,
    '--fm-sidebar-width': `${spacing.sidebarWidthPx}px`,
    '--fm-max-width': spacing.maxContentWidth,
    '--fm-duration-fast': `${motion.fastMs}ms`,
    '--fm-duration-base': `${motion.baseMs}ms`,
    '--fm-duration-slow': `${motion.slowMs}ms`,
    '--fm-ease': motion.easing,
    '--fm-ease-spring': motion.springEasing,
    '--fm-active-scale': motion.activeScale,
    '--fm-hover-lift': motion.hoverLift,
    '--fm-icon-size': `${icon.size}px`,
    '--fm-icon-stroke': String(icon.stroke),
  };

  s.chart.forEach((hex, idx) => {
    vars[`--fm-chart-${idx + 1}`] = hex;
  });

  const stepKeys = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
  for (const step of stepKeys) {
    vars[`--fm-primary-${step}`] = scales.primary.steps[step];
    vars[`--fm-neutral-${step}`] = scales.neutral.steps[step];
  }

  return vars;
}
