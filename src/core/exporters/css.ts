/**
 * Framework-agnostic Universal CSS Custom Properties exporter.
 */

import type { ColorMode, ScaleStep } from '../color/oklch';
import { sanitizeTokenPrefix, type FormeConfig } from '../schema/config';
import type {
  ResolvedDesignSystem,
  ResolvedModePalette,
} from '../tokens/resolver';

const STEPS: readonly ScaleStep[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

function formatModeColorVars(
  prefix: string,
  palette: ResolvedModePalette,
  mode: ColorMode,
): string[] {
  const s = palette.semantic;
  const lines: string[] = [
    `  color-scheme: ${mode};`,
    `  --${prefix}-canvas: ${s.canvas};`,
    `  --${prefix}-surface: ${s.surface};`,
    `  --${prefix}-subtle: ${s.subtle};`,
    `  --${prefix}-elevated: ${s.elevated};`,
    `  --${prefix}-surface-glass: ${s.surfaceGlass};`,
    `  --${prefix}-fg: ${s.fg};`,
    `  --${prefix}-fg-muted: ${s.fgMuted};`,
    `  --${prefix}-fg-subtle: ${s.fgSubtle};`,
    `  --${prefix}-border: ${s.border};`,
    `  --${prefix}-border-strong: ${s.borderStrong};`,
    `  --${prefix}-primary: ${s.primary};`,
    `  --${prefix}-primary-hover: ${s.primaryHover};`,
    `  --${prefix}-primary-fg: ${s.primaryFg};`,
    `  --${prefix}-primary-soft: ${s.primarySoft};`,
    `  --${prefix}-primary-soft-fg: ${s.primarySoftFg};`,
    `  --${prefix}-secondary: ${s.secondary};`,
    `  --${prefix}-secondary-hover: ${s.secondaryHover};`,
    `  --${prefix}-secondary-fg: ${s.secondaryFg};`,
    `  --${prefix}-secondary-soft: ${s.secondarySoft};`,
    `  --${prefix}-secondary-soft-fg: ${s.secondarySoftFg};`,
    `  --${prefix}-focus-ring: ${s.focusRing};`,
    `  --${prefix}-success: ${s.success.solid};`,
    `  --${prefix}-success-fg: ${s.success.fg};`,
    `  --${prefix}-success-soft: ${s.success.soft};`,
    `  --${prefix}-success-soft-fg: ${s.success.softFg};`,
    `  --${prefix}-success-border: ${s.success.border};`,
    `  --${prefix}-warning: ${s.warning.solid};`,
    `  --${prefix}-warning-fg: ${s.warning.fg};`,
    `  --${prefix}-warning-soft: ${s.warning.soft};`,
    `  --${prefix}-warning-soft-fg: ${s.warning.softFg};`,
    `  --${prefix}-warning-border: ${s.warning.border};`,
    `  --${prefix}-danger: ${s.danger.solid};`,
    `  --${prefix}-danger-fg: ${s.danger.fg};`,
    `  --${prefix}-danger-soft: ${s.danger.soft};`,
    `  --${prefix}-danger-soft-fg: ${s.danger.softFg};`,
    `  --${prefix}-danger-border: ${s.danger.border};`,
    `  --${prefix}-info: ${s.info.solid};`,
    `  --${prefix}-info-fg: ${s.info.fg};`,
    `  --${prefix}-info-soft: ${s.info.soft};`,
    `  --${prefix}-info-soft-fg: ${s.info.softFg};`,
    `  --${prefix}-info-border: ${s.info.border};`,
    `  --${prefix}-shadow-sm: ${palette.shadows.sm};`,
    `  --${prefix}-shadow-md: ${palette.shadows.md};`,
    `  --${prefix}-shadow-lg: ${palette.shadows.lg};`,
  ];

  s.chart.forEach((hex, idx) => {
    lines.push(`  --${prefix}-chart-${idx + 1}: ${hex};`);
  });

  for (const step of STEPS) {
    lines.push(`  --${prefix}-primary-${step}: ${palette.scales.primary.steps[step]};`);
  }
  for (const step of STEPS) {
    lines.push(`  --${prefix}-neutral-${step}: ${palette.scales.neutral.steps[step]};`);
  }

  return lines;
}

/** Generate framework-agnostic Universal CSS Custom Properties stylesheet. */
export function exportUniversalCss(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): string {
  const p = sanitizeTokenPrefix(config.engineering.tokenPrefix);
  const { typography, spacing, radii, motion, icon, fonts } = resolved;

  const structuralVars = [
    `  --${p}-font-sans: ${fonts.sans};`,
    `  --${p}-font-mono: ${fonts.mono};`,
    `  --${p}-text-xs: ${typography.ramp.xs.fontSize}px;`,
    `  --${p}-text-sm: ${typography.ramp.sm.fontSize}px;`,
    `  --${p}-text-base: ${typography.ramp.base.fontSize}px;`,
    `  --${p}-text-lg: ${typography.ramp.lg.fontSize}px;`,
    `  --${p}-text-xl: ${typography.ramp.xl.fontSize}px;`,
    `  --${p}-text-2xl: ${typography.ramp['2xl'].fontSize}px;`,
    `  --${p}-text-3xl: ${typography.ramp['3xl'].fontSize}px;`,
    `  --${p}-text-4xl: ${typography.ramp['4xl'].fontSize}px;`,
    `  --${p}-leading-body: ${typography.bodyLineHeight};`,
    `  --${p}-heading-weight: ${typography.headingWeight};`,
    `  --${p}-heading-tracking: ${typography.headingTracking};`,
    `  --${p}-radius-control: ${radii.control}px;`,
    `  --${p}-radius-card: ${radii.card}px;`,
    `  --${p}-radius-badge: ${radii.badge}px;`,
    `  --${p}-radius-pill: ${radii.pill}px;`,
    `  --${p}-border-width: ${config.surface.borderWidth}px;`,
    `  --${p}-backdrop-blur: ${resolved.backdropBlur};`,
    `  --${p}-space-unit: ${spacing.unit}px;`,
    `  --${p}-page-padding: ${spacing.pagePaddingPx}px;`,
    `  --${p}-card-padding: ${spacing.cardPaddingPx}px;`,
    `  --${p}-control-sm: ${spacing.controlHeight.sm}px;`,
    `  --${p}-control-md: ${spacing.controlHeight.md}px;`,
    `  --${p}-control-lg: ${spacing.controlHeight.lg}px;`,
    `  --${p}-duration-fast: ${motion.fastMs}ms;`,
    `  --${p}-duration-base: ${motion.baseMs}ms;`,
    `  --${p}-duration-slow: ${motion.slowMs}ms;`,
    `  --${p}-ease: ${motion.easing};`,
    `  --${p}-icon-size: ${icon.size}px;`,
    `  --${p}-icon-stroke: ${icon.stroke};`,
  ];

  const lightVars = formatModeColorVars(p, resolved.light, 'light');
  const darkVars = formatModeColorVars(p, resolved.dark, 'dark');

  const reducedMotionBlock = config.engineering.respectReducedMotion
    ? `
@media (prefers-reduced-motion: reduce) {
  :root {
    --${p}-duration-fast: 0ms;
    --${p}-duration-base: 0ms;
    --${p}-duration-slow: 0ms;
  }
}
`
    : '';

  const focusRule =
    config.surface.focusRing === 'glow'
      ? `box-shadow: 0 0 0 3px color-mix(in oklch, var(--${p}-focus-ring) 30%, transparent);`
      : config.surface.focusRing === 'double'
        ? `box-shadow: 0 0 0 2px var(--${p}-surface), 0 0 0 4px var(--${p}-focus-ring);`
        : `outline: 2px solid var(--${p}-focus-ring); outline-offset: 2px;`;

  return `/* Forme Design System Tokens — ${config.meta.projectName} (${config.meta.presetId}) */
/* Prefix: --${p}-* | Paradigm: ${config.surface.paradigm} | Target: WCAG ${config.engineering.wcagTarget} */

:root {
${[...structuralVars, ...lightVars].join('\n')}
}

[data-theme="dark"],
.dark {
${darkVars.join('\n')}
}
${reducedMotionBlock}
.${p}-focus:focus-visible,
[data-forme-focus]:focus-visible {
  ${focusRule}
}

.${p}-tabular {
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum" 1;
}

.${p}-cjk-text {
  line-height: var(--${p}-leading-body);
  line-break: strict;
  overflow-wrap: break-word;
  text-autospace: normal;
}
`;
}
