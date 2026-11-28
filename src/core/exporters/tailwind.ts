/**
 * Tailwind CSS v4 (@theme inline + @custom-variant dark) token stylesheet exporter.
 */

import { scale12ToTailwind, type TailwindShade } from '../color/oklch';
import type { FormeConfig } from '../schema/config';
import type {
  ResolvedDesignSystem,
  ResolvedModePalette,
} from '../tokens/resolver';

const TW_SHADES: readonly TailwindShade[] = [
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
];

function formatSemanticModeVars(palette: ResolvedModePalette): string {
  const s = palette.semantic;
  const lines = [
    `  --background: ${s.canvas};`,
    `  --foreground: ${s.fg};`,
    `  --card: ${s.surface};`,
    `  --card-foreground: ${s.fg};`,
    `  --popover: ${s.elevated};`,
    `  --popover-foreground: ${s.fg};`,
    `  --primary: ${s.primary};`,
    `  --primary-hover: ${s.primaryHover};`,
    `  --primary-foreground: ${s.primaryFg};`,
    `  --primary-soft: ${s.primarySoft};`,
    `  --primary-soft-foreground: ${s.primarySoftFg};`,
    `  --secondary: ${s.secondary};`,
    `  --secondary-foreground: ${s.secondaryFg};`,
    `  --muted: ${s.subtle};`,
    `  --muted-foreground: ${s.fgMuted};`,
    `  --accent: ${s.primarySoft};`,
    `  --accent-foreground: ${s.primarySoftFg};`,
    `  --border: ${s.border};`,
    `  --border-strong: ${s.borderStrong};`,
    `  --ring: ${s.focusRing};`,
    `  --success: ${s.success.solid};`,
    `  --success-foreground: ${s.success.fg};`,
    `  --warning: ${s.warning.solid};`,
    `  --warning-foreground: ${s.warning.fg};`,
    `  --danger: ${s.danger.solid};`,
    `  --danger-foreground: ${s.danger.fg};`,
    `  --info: ${s.info.solid};`,
    `  --info-foreground: ${s.info.fg};`,
    `  --shadow-sm: ${palette.shadows.sm};`,
    `  --shadow-md: ${palette.shadows.md};`,
    `  --shadow-lg: ${palette.shadows.lg};`,
  ];

  s.chart.forEach((hex, idx) => {
    lines.push(`  --chart-${idx + 1}: ${hex};`);
  });

  return lines.join('\n');
}

/** Generate a production-ready Tailwind CSS v4 entry stylesheet. */
export function exportTailwindV4Css(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): string {
  const brandRamp = scale12ToTailwind(resolved.light.scales.primary);
  const brandEntries = TW_SHADES.map(
    (shade) => `  --color-brand-${shade}: ${brandRamp[shade]};`,
  ).join('\n');

  return `/* Forme v2 — Tailwind CSS v4 Theme (${config.meta.projectName}) */
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));

:root {
  color-scheme: light;
${formatSemanticModeVars(resolved.light)}
  --radius-control: ${resolved.radii.control}px;
  --radius-card: ${resolved.radii.card}px;
  --radius-badge: ${resolved.radii.badge}px;
}

[data-theme="dark"],
.dark {
  color-scheme: dark;
${formatSemanticModeVars(resolved.dark)}
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-hover: var(--primary-hover);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary-soft: var(--primary-soft);
  --color-primary-soft-foreground: var(--primary-soft-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-ring: var(--ring);
  --color-success: var(--success);
  --color-success-foreground: var(--success-foreground);
  --color-warning: var(--warning);
  --color-warning-foreground: var(--warning-foreground);
  --color-danger: var(--danger);
  --color-danger-foreground: var(--danger-foreground);
  --color-info: var(--info);
  --color-info-foreground: var(--info-foreground);
${brandEntries}

  --font-sans: ${resolved.fonts.sans};
  --font-mono: ${resolved.fonts.mono};

  --radius-sm: ${Math.max(0, Math.round(resolved.radii.control * 0.6))}px;
  --radius-md: var(--radius-control);
  --radius-lg: var(--radius-card);
  --radius-xl: ${resolved.radii.control === 0 ? 0 : Math.min(24, resolved.radii.card + 4)}px;

  --shadow-sm: var(--shadow-sm);
  --shadow-md: var(--shadow-md);
  --shadow-lg: var(--shadow-lg);
}
`;
}
