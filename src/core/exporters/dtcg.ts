/**
 * W3C Design Tokens Format Module v2025.10 JSON exporter.
 */

import { hexToOklch, type ScaleResult, type ScaleStep } from '../color/oklch';
import type { FormeConfig } from '../schema/config';
import type {
  ResolvedDesignSystem,
  SemanticColorTokens,
  SemanticStatusTokens,
} from '../tokens/resolver';

interface DtcgColorValue {
  colorSpace: 'oklch';
  components: [number, number, number];
  alpha: number;
  hex: string;
}

interface DtcgToken<TType extends string, TValue> {
  $type: TType;
  $value: TValue;
  $description?: string;
}

function round(n: number, decimals: number): number {
  const f = 10 ** decimals;
  const r = Math.round(n * f) / f;
  return Object.is(r, -0) ? 0 : r;
}

function dtcgColor(hex: string, description?: string): DtcgToken<'color', DtcgColorValue> {
  const ok = hexToOklch(hex);
  const token: DtcgToken<'color', DtcgColorValue> = {
    $type: 'color',
    $value: {
      colorSpace: 'oklch',
      components: [round(ok.l, 4), round(ok.c, 4), round(ok.h, 2)],
      alpha: 1,
      hex,
    },
  };
  if (description) token.$description = description;
  return token;
}

function dtcgDim(value: number, description?: string): DtcgToken<'dimension', { value: number; unit: 'px' }> {
  const token: DtcgToken<'dimension', { value: number; unit: 'px' }> = {
    $type: 'dimension',
    $value: { value, unit: 'px' },
  };
  if (description) token.$description = description;
  return token;
}

function dtcgDuration(value: number): DtcgToken<'duration', { value: number; unit: 'ms' }> {
  return {
    $type: 'duration',
    $value: { value, unit: 'ms' },
  };
}

function dtcgStatusGroup(status: SemanticStatusTokens) {
  return {
    solid: dtcgColor(status.solid),
    hover: dtcgColor(status.hover),
    fg: dtcgColor(status.fg),
    soft: dtcgColor(status.soft),
    softFg: dtcgColor(status.softFg),
    border: dtcgColor(status.border),
  };
}

function dtcgSemanticColors(s: SemanticColorTokens) {
  return {
    canvas: dtcgColor(s.canvas, 'Page backdrop canvas'),
    surface: dtcgColor(s.surface, 'Primary card or container surface'),
    subtle: dtcgColor(s.subtle, 'Subtle fill for secondary containers'),
    elevated: dtcgColor(s.elevated, 'Elevated popover or modal surface'),
    fg: dtcgColor(s.fg, 'Primary foreground text'),
    fgMuted: dtcgColor(s.fgMuted, 'Secondary muted text'),
    fgSubtle: dtcgColor(s.fgSubtle, 'Subtle placeholder and metadata text'),
    border: dtcgColor(s.border, 'Default hairline border'),
    borderStrong: dtcgColor(s.borderStrong, 'High-contrast interactive border'),
    primary: dtcgColor(s.primary, 'Primary brand solid accent'),
    primaryHover: dtcgColor(s.primaryHover, 'Primary brand hover state'),
    primaryFg: dtcgColor(s.primaryFg, 'Foreground text on primary accent'),
    primarySoft: dtcgColor(s.primarySoft, 'Soft primary tinted surface'),
    primarySoftFg: dtcgColor(s.primarySoftFg, 'Foreground text on soft primary'),
    secondary: dtcgColor(s.secondary, 'Secondary harmony accent'),
    secondaryHover: dtcgColor(s.secondaryHover),
    secondaryFg: dtcgColor(s.secondaryFg),
    secondarySoft: dtcgColor(s.secondarySoft),
    secondarySoftFg: dtcgColor(s.secondarySoftFg),
    focusRing: dtcgColor(s.focusRing, 'Focus visible indicator color'),
    success: dtcgStatusGroup(s.success),
    warning: dtcgStatusGroup(s.warning),
    danger: dtcgStatusGroup(s.danger),
    info: dtcgStatusGroup(s.info),
  };
}

function dtcgScale(scale: ScaleResult): Record<string, DtcgToken<'color', DtcgColorValue>> {
  const steps: readonly ScaleStep[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const out: Record<string, DtcgToken<'color', DtcgColorValue>> = {};
  for (const step of steps) {
    out[String(step)] = dtcgColor(scale.steps[step]);
  }
  return out;
}

function dtcgChart(chart: readonly string[]) {
  const out: Record<string, DtcgToken<'color', DtcgColorValue>> = {};
  chart.forEach((hex, index) => {
    out[String(index + 1)] = dtcgColor(hex);
  });
  return out;
}

/** Export W3C Design Tokens Format Module v2025.10 compliant JSON string. */
export function exportDtcgTokens(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): string {
  const doc = {
    $schema: 'https://www.designtokens.org/schemas/2025.10/tokens.json',
    $description: `Forme v2 Design System Tokens — ${config.meta.projectName} (${config.meta.presetId})`,
    color: {
      light: dtcgSemanticColors(resolved.light.semantic),
      dark: dtcgSemanticColors(resolved.dark.semantic),
    },
    scale: {
      light: {
        primary: dtcgScale(resolved.light.scales.primary),
        secondary: dtcgScale(resolved.light.scales.secondary),
        neutral: dtcgScale(resolved.light.scales.neutral),
      },
      dark: {
        primary: dtcgScale(resolved.dark.scales.primary),
        secondary: dtcgScale(resolved.dark.scales.secondary),
        neutral: dtcgScale(resolved.dark.scales.neutral),
      },
    },
    chart: {
      light: dtcgChart(resolved.light.semantic.chart),
      dark: dtcgChart(resolved.dark.semantic.chart),
    },
    typography: {
      fontFamily: {
        sans: {
          $type: 'fontFamily' as const,
          $value: resolved.fonts.sansList,
        },
        mono: {
          $type: 'fontFamily' as const,
          $value: resolved.fonts.monoList,
        },
      },
      fontWeight: {
        heading: {
          $type: 'fontWeight' as const,
          $value: resolved.typography.headingWeight,
        },
      },
      fontSize: {
        xs: dtcgDim(resolved.typography.ramp.xs.fontSize),
        sm: dtcgDim(resolved.typography.ramp.sm.fontSize),
        base: dtcgDim(resolved.typography.ramp.base.fontSize),
        lg: dtcgDim(resolved.typography.ramp.lg.fontSize),
        xl: dtcgDim(resolved.typography.ramp.xl.fontSize),
        '2xl': dtcgDim(resolved.typography.ramp['2xl'].fontSize),
        '3xl': dtcgDim(resolved.typography.ramp['3xl'].fontSize),
        '4xl': dtcgDim(resolved.typography.ramp['4xl'].fontSize),
      },
    },
    dimension: {
      radius: {
        control: dtcgDim(resolved.radii.control),
        card: dtcgDim(resolved.radii.card),
        badge: dtcgDim(resolved.radii.badge),
        pill: dtcgDim(resolved.radii.pill),
      },
      spacing: {
        unit: dtcgDim(resolved.spacing.unit),
        pagePadding: dtcgDim(resolved.spacing.pagePaddingPx),
        cardPadding: dtcgDim(resolved.spacing.cardPaddingPx),
        sectionGap: dtcgDim(resolved.spacing.sectionGapPx),
      },
      controlHeight: {
        sm: dtcgDim(resolved.spacing.controlHeight.sm),
        md: dtcgDim(resolved.spacing.controlHeight.md),
        lg: dtcgDim(resolved.spacing.controlHeight.lg),
      },
      borderWidth: dtcgDim(config.surface.borderWidth),
      iconSize: dtcgDim(resolved.icon.size),
    },
    shadow: {
      light: {
        sm: { $type: 'shadow' as const, $value: resolved.light.shadows.sm },
        md: { $type: 'shadow' as const, $value: resolved.light.shadows.md },
        lg: { $type: 'shadow' as const, $value: resolved.light.shadows.lg },
      },
      dark: {
        sm: { $type: 'shadow' as const, $value: resolved.dark.shadows.sm },
        md: { $type: 'shadow' as const, $value: resolved.dark.shadows.md },
        lg: { $type: 'shadow' as const, $value: resolved.dark.shadows.lg },
      },
    },
    motion: {
      duration: {
        fast: dtcgDuration(resolved.motion.fastMs),
        base: dtcgDuration(resolved.motion.baseMs),
        slow: dtcgDuration(resolved.motion.slowMs),
      },
      easing: {
        default: {
          $type: 'cubicBezier' as const,
          $value: resolved.motion.cubicBezier,
        },
      },
    },
  };

  return JSON.stringify(doc, null, 2);
}
