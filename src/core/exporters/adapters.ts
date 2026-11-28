/**
 * Multi-ecosystem code adapters supporting Universal CSS, Tailwind CSS v4,
 * shadcn/ui, Ant Design, Arco Design, Semi Design, TDesign, Mantine, Naive UI,
 * Element Plus, DaisyUI v5, UnoCSS, and Headless primitives.
 */

import {
  mixHexColors,
  scale12To10,
  scale12ToTailwind,
  type ColorScale10Step,
} from '../color/oklch';
import { sanitizeTokenPrefix, type EcosystemId, type FormeConfig } from '../schema/config';
import type { ResolvedDesignSystem, ResolvedModePalette } from '../tokens/resolver';
import { exportUniversalCss } from './css';
import { exportTailwindV4Css } from './tailwind';

export type AdapterTargetId = EcosystemId | 'unocss';

export interface EcosystemExportResult {
  id: AdapterTargetId;
  label: string;
  filename: string;
  language: 'css' | 'typescript' | 'json' | 'markdown';
  installCommand: string;
  description: string;
  code: string;
  secondaryFilename?: string;
  secondaryCode?: string;
}

export const ADAPTER_TARGETS: readonly {
  id: AdapterTargetId;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'universal', label: 'Universal CSS Variables', shortLabel: '通用 CSS' },
  { id: 'tailwind-v4', label: 'Tailwind CSS v4', shortLabel: 'Tailwind v4' },
  { id: 'shadcn', label: 'shadcn/ui', shortLabel: 'shadcn/ui' },
  { id: 'antd', label: 'Ant Design 5/6', shortLabel: 'Ant Design' },
  { id: 'arco', label: 'Arco Design', shortLabel: 'Arco' },
  { id: 'semi', label: 'Semi Design', shortLabel: 'Semi' },
  { id: 'tdesign', label: 'TDesign', shortLabel: 'TDesign' },
  { id: 'mantine', label: 'Mantine v7/v8', shortLabel: 'Mantine' },
  { id: 'naive', label: 'Naive UI', shortLabel: 'Naive UI' },
  { id: 'element-plus', label: 'Element Plus', shortLabel: 'Element+' },
  { id: 'daisyui', label: 'DaisyUI v5', shortLabel: 'DaisyUI' },
  { id: 'unocss', label: 'UnoCSS', shortLabel: 'UnoCSS' },
  { id: 'headless', label: 'Headless (Radix / Base / Ark)', shortLabel: 'Headless' },
];

const STEPS_10: readonly ColorScale10Step[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function formatScale10CssVars(
  varPrefix: string,
  palette: ResolvedModePalette,
): string {
  const s10 = scale12To10(palette.scales.primary);
  return STEPS_10.map((step) => `  ${varPrefix}-${step}: ${s10[step]};`).join('\n');
}

function buildShadcnAdapter(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): EcosystemExportResult {
  const modeBlock = (palette: ResolvedModePalette, mode: 'light' | 'dark') => {
    const s = palette.semantic;
    return `  color-scheme: ${mode};
  --background: ${s.canvas};
  --foreground: ${s.fg};
  --card: ${s.surface};
  --card-foreground: ${s.fg};
  --popover: ${s.elevated};
  --popover-foreground: ${s.fg};
  --primary: ${s.primary};
  --primary-foreground: ${s.primaryFg};
  --secondary: ${s.secondarySoft};
  --secondary-foreground: ${s.secondarySoftFg};
  --muted: ${s.subtle};
  --muted-foreground: ${s.fgMuted};
  --accent: ${s.primarySoft};
  --accent-foreground: ${s.primarySoftFg};
  --destructive: ${s.danger.solid};
  --destructive-foreground: ${s.danger.fg};
  --border: ${s.border};
  --input: ${s.borderStrong};
  --ring: ${s.focusRing};
  --chart-1: ${s.chart[0]};
  --chart-2: ${s.chart[1]};
  --chart-3: ${s.chart[2]};
  --chart-4: ${s.chart[3]};
  --chart-5: ${s.chart[4]};`;
  };

  const code = `/* Forme -> shadcn/ui + Tailwind v4 Theme (${config.meta.projectName}) */
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));

:root {
  --radius: ${resolved.radii.control}px;
${modeBlock(resolved.light, 'light')}
}

.dark,
[data-theme="dark"] {
${modeBlock(resolved.dark, 'dark')}
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --radius-sm: calc(var(--radius) * 0.65);
  --radius-md: var(--radius);
  --radius-lg: ${resolved.radii.card}px;
  --radius-xl: ${resolved.radii.control === 0 ? 0 : Math.min(24, resolved.radii.card + 4)}px;
  --font-sans: ${resolved.fonts.sans};
  --font-mono: ${resolved.fonts.mono};
}
`;

  const componentsJson = JSON.stringify(
    {
      $schema: 'https://ui.shadcn.com/schema.json',
      style: 'new-york',
      rsc: false,
      tsx: true,
      tailwind: {
        config: '',
        css: 'src/styles/globals.css',
        baseColor: 'slate',
        cssVariables: true,
      },
      iconLibrary: config.iconMotion.iconLibrary,
      aliases: {
        components: '@/components',
        utils: '@/lib/utils',
      },
    },
    null,
    2,
  );

  return {
    id: 'shadcn',
    label: 'shadcn/ui',
    filename: 'src/styles/globals.css',
    language: 'css',
    installCommand: 'pnpm add radix-ui lucide-react clsx tailwind-merge',
    description: '兼容 shadcn/ui New York 风格与 Tailwind CSS v4 @theme inline 映射。',
    code,
    secondaryFilename: 'components.json',
    secondaryCode: componentsJson,
  };
}

function buildAntdAdapter(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): EcosystemExportResult {
  const l = resolved.light.semantic;
  const d = resolved.dark.semantic;
  const r = resolved.radii;
  const sp = resolved.spacing;
  const noMotion = config.iconMotion.motionProfile === 'none';

  const makeTokenBlock = (s: typeof l, shadows: typeof resolved.light.shadows) => `{
    colorPrimary: '${s.primary}',
    colorSuccess: '${s.success.solid}',
    colorWarning: '${s.warning.solid}',
    colorError: '${s.danger.solid}',
    colorInfo: '${s.info.solid}',
    colorBgBase: '${s.canvas}',
    colorBgContainer: '${s.surface}',
    colorBgElevated: '${s.elevated}',
    colorBgLayout: '${s.canvas}',
    colorTextBase: '${s.fg}',
    colorTextSecondary: '${s.fgMuted}',
    colorBorder: '${s.border}',
    colorBorderSecondary: '${s.border}',
    borderRadius: ${Math.min(20, r.control)},
    borderRadiusLG: ${Math.min(24, r.card)},
    borderRadiusSM: ${Math.max(0, Math.round(r.control * 0.65))},
    fontSize: ${resolved.typography.baseSize},
    fontFamily: "${resolved.fonts.sans.replace(/"/g, "'")}",
    fontFamilyCode: "${resolved.fonts.mono.replace(/"/g, "'")}",
    controlHeight: ${sp.controlHeight.md},
    controlHeightSM: ${sp.controlHeight.sm},
    controlHeightLG: ${sp.controlHeight.lg},
    lineWidth: ${config.surface.borderWidth},
    wireframe: ${config.surface.paradigm === 'bordered'},
    motion: ${!noMotion},
    boxShadow: '${shadows.sm}',
    boxShadowSecondary: '${shadows.md}',
  }`;

  const code = `import { theme, type ThemeConfig } from 'antd';

/**
 * Forme v2 -> Ant Design 5/6 ThemeConfig (${config.meta.projectName})
 */
export const antdLightTheme: ThemeConfig = {
  algorithm: theme.defaultAlgorithm,
  token: ${makeTokenBlock(l, resolved.light.shadows)},
  components: {
    Button: {
      primaryShadow: '${resolved.light.shadows.sm}',
      fontWeight: ${resolved.typography.headingWeight},
    },
    Card: {
      paddingLG: ${sp.cardPaddingPx},
      borderRadiusLG: ${Math.min(24, r.card)},
    },
    Table: {
      headerBg: '${l.subtle}',
      borderColor: '${l.border}',
    },
  },
};

export const antdDarkTheme: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: ${makeTokenBlock(d, resolved.dark.shadows)},
  components: {
    Button: {
      primaryShadow: '${resolved.dark.shadows.sm}',
      fontWeight: ${resolved.typography.headingWeight},
    },
    Card: {
      paddingLG: ${sp.cardPaddingPx},
      borderRadiusLG: ${Math.min(24, r.card)},
    },
    Table: {
      headerBg: '${d.subtle}',
      borderColor: '${d.border}',
    },
  },
};

export function getAntdTheme(mode: 'light' | 'dark'): ThemeConfig {
  return mode === 'dark' ? antdDarkTheme : antdLightTheme;
}
`;

  return {
    id: 'antd',
    label: 'Ant Design 5/6',
    filename: 'src/theme/antdTheme.ts',
    language: 'typescript',
    installCommand: 'pnpm add antd',
    description: '适用于 <ConfigProvider theme={getAntdTheme(mode)} /> 的强类型 AntD 主题。',
    code,
  };
}

function buildArcoAdapter(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): EcosystemExportResult {
  const l = resolved.light.semantic;
  const d = resolved.dark.semantic;
  const r = resolved.radii;

  const code = `/* Forme v2 -> Arco Design CSS Variable Overrides (${config.meta.projectName}) */
:root,
body {
${formatScale10CssVars('--arcoblue', resolved.light)}
${formatScale10CssVars('--primary', resolved.light)}
  --color-bg-1: ${l.canvas};
  --color-bg-2: ${l.surface};
  --color-bg-3: ${l.subtle};
  --color-bg-4: ${l.elevated};
  --color-bg-5: ${l.elevated};
  --color-text-1: ${l.fg};
  --color-text-2: ${l.fgMuted};
  --color-text-3: ${l.fgSubtle};
  --color-border-1: ${l.border};
  --color-border-2: ${l.border};
  --color-border-3: ${l.borderStrong};
  --border-radius-small: ${Math.max(0, Math.round(r.control * 0.6))}px;
  --border-radius-medium: ${r.control}px;
  --border-radius-large: ${r.card}px;
  --font-family: ${resolved.fonts.sans};
}

body[arco-theme="dark"],
[data-theme="dark"] {
${formatScale10CssVars('--arcoblue', resolved.dark)}
${formatScale10CssVars('--primary', resolved.dark)}
  --color-bg-1: ${d.canvas};
  --color-bg-2: ${d.surface};
  --color-bg-3: ${d.subtle};
  --color-bg-4: ${d.elevated};
  --color-bg-5: ${d.elevated};
  --color-text-1: ${d.fg};
  --color-text-2: ${d.fgMuted};
  --color-text-3: ${d.fgSubtle};
  --color-border-1: ${d.border};
  --color-border-2: ${d.border};
  --color-border-3: ${d.borderStrong};
}
`;

  return {
    id: 'arco',
    label: 'Arco Design',
    filename: 'src/theme/arco-tokens.css',
    language: 'css',
    installCommand: 'pnpm add @arco-design/web-react',
    description: '覆盖 Arco Design 1..10 品牌色阶、表面色与圆角系统。',
    code,
  };
}

function buildSemiAdapter(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): EcosystemExportResult {
  const modeVars = (palette: ResolvedModePalette) => {
    const s = palette.semantic;
    return `  --semi-color-primary: ${s.primary};
  --semi-color-primary-hover: ${s.primaryHover};
  --semi-color-primary-active: ${s.primaryHover};
  --semi-color-primary-light-default: ${s.primarySoft};
  --semi-color-primary-light-hover: ${s.primarySoft};
  --semi-color-secondary: ${s.secondary};
  --semi-color-success: ${s.success.solid};
  --semi-color-warning: ${s.warning.solid};
  --semi-color-danger: ${s.danger.solid};
  --semi-color-info: ${s.info.solid};
  --semi-color-bg-0: ${s.canvas};
  --semi-color-bg-1: ${s.surface};
  --semi-color-bg-2: ${s.subtle};
  --semi-color-bg-3: ${s.elevated};
  --semi-color-bg-4: ${s.elevated};
  --semi-color-text-0: ${s.fg};
  --semi-color-text-1: ${s.fg};
  --semi-color-text-2: ${s.fgMuted};
  --semi-color-text-3: ${s.fgSubtle};
  --semi-color-border: ${s.border};`;
  };

  const code = `/* Forme v2 -> Semi Design Theme Tokens (${config.meta.projectName}) */
:root,
body[theme-mode="light"] {
${modeVars(resolved.light)}
  --semi-border-radius-extra-small: ${Math.max(0, Math.round(resolved.radii.control * 0.5))}px;
  --semi-border-radius-small: ${Math.max(0, Math.round(resolved.radii.control * 0.75))}px;
  --semi-border-radius-medium: ${resolved.radii.control}px;
  --semi-border-radius-large: ${resolved.radii.card}px;
  --semi-font-family-regular: ${resolved.fonts.sans};
}

body[theme-mode="dark"],
[data-theme="dark"] {
${modeVars(resolved.dark)}
}
`;

  return {
    id: 'semi',
    label: 'Semi Design',
    filename: 'src/theme/semi-tokens.css',
    language: 'css',
    installCommand: 'pnpm add @douyinfe/semi-ui',
    description: '生成兼容 Semi Design DSM 与 theme-mode="dark" 的 CSS 变量覆盖。',
    code,
  };
}

function buildTDesignAdapter(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): EcosystemExportResult {
  const modeVars = (palette: ResolvedModePalette) => {
    const s = palette.semantic;
    return `${formatScale10CssVars('--td-brand-color', palette)}
  --td-brand-color: ${s.primary};
  --td-brand-color-hover: ${s.primaryHover};
  --td-brand-color-active: ${s.primaryHover};
  --td-brand-color-light: ${s.primarySoft};
  --td-success-color: ${s.success.solid};
  --td-warning-color: ${s.warning.solid};
  --td-error-color: ${s.danger.solid};
  --td-bg-color-page: ${s.canvas};
  --td-bg-color-container: ${s.surface};
  --td-bg-color-secondarycontainer: ${s.subtle};
  --td-bg-color-component: ${s.subtle};
  --td-text-color-primary: ${s.fg};
  --td-text-color-secondary: ${s.fgMuted};
  --td-text-color-placeholder: ${s.fgSubtle};
  --td-component-border: ${s.borderStrong};
  --td-border-level-1-color: ${s.border};`;
  };

  const code = `/* Forme v2 -> TDesign Token Overrides (${config.meta.projectName}) */
:root,
:root[theme-mode="light"] {
${modeVars(resolved.light)}
  --td-radius-small: ${Math.max(0, Math.round(resolved.radii.control * 0.5))}px;
  --td-radius-default: ${resolved.radii.control}px;
  --td-radius-medium: ${resolved.radii.control}px;
  --td-radius-large: ${resolved.radii.card}px;
  --td-font-family: ${resolved.fonts.sans};
  --td-font-size-body-medium: ${resolved.typography.baseSize}px;
}

:root[theme-mode="dark"],
[data-theme="dark"] {
${modeVars(resolved.dark)}
}
`;

  return {
    id: 'tdesign',
    label: 'TDesign',
    filename: 'src/theme/tdesign-tokens.css',
    language: 'css',
    installCommand: 'pnpm add tdesign-react',
    description: '覆盖 TDesign 1..10 品牌阶梯、容器色、边框与圆角规范。',
    code,
  };
}

function buildMantineAdapter(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): EcosystemExportResult {
  const brand10 = scale12To10(resolved.light.scales.primary);
  const tupleItems = STEPS_10.map((step) => `  '${brand10[step]}',`).join('\n');
  const radiusMap =
    config.surface.radius === 'none'
      ? '0px'
      : `${resolved.radii.control}px`;

  const code = `import { createTheme, type CSSVariablesResolver, type MantineColorsTuple } from '@mantine/core';

const brand: MantineColorsTuple = [
${tupleItems}
];

/**
 * Forme v2 -> Mantine v7/v8 Theme (${config.meta.projectName})
 */
export const mantineTheme = createTheme({
  primaryColor: 'brand',
  primaryShade: { light: 5, dark: 5 },
  colors: {
    brand,
  },
  fontFamily: "${resolved.fonts.sans.replace(/"/g, "'")}",
  fontFamilyMonospace: "${resolved.fonts.mono.replace(/"/g, "'")}",
  defaultRadius: '${radiusMap}',
  headings: {
    fontFamily: "${resolved.fonts.heading.replace(/"/g, "'")}",
    fontWeight: '${resolved.typography.headingWeight}',
  },
});

export const mantineCssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {
    '--mantine-radius-default': '${radiusMap}',
  },
  light: {
    '--mantine-color-body': '${resolved.light.semantic.canvas}',
    '--mantine-color-text': '${resolved.light.semantic.fg}',
    '--mantine-color-dimmed': '${resolved.light.semantic.fgMuted}',
  },
  dark: {
    '--mantine-color-body': '${resolved.dark.semantic.canvas}',
    '--mantine-color-text': '${resolved.dark.semantic.fg}',
    '--mantine-color-dimmed': '${resolved.dark.semantic.fgMuted}',
  },
});
`;

  return {
    id: 'mantine',
    label: 'Mantine v7/v8',
    filename: 'src/theme/mantineTheme.ts',
    language: 'typescript',
    installCommand: 'pnpm add @mantine/core @mantine/hooks',
    description: '生成 Mantine 10 阶色板 Tuple、createTheme 与 CSSVariablesResolver。',
    code,
  };
}

function buildNaiveAdapter(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): EcosystemExportResult {
  const buildOverrides = (palette: ResolvedModePalette) => {
    const s = palette.semantic;
    return `{
  common: {
    primaryColor: '${s.primary}',
    primaryColorHover: '${s.primaryHover}',
    primaryColorPressed: '${s.primaryHover}',
    primaryColorSuppl: '${s.primary}',
    infoColor: '${s.info.solid}',
    successColor: '${s.success.solid}',
    warningColor: '${s.warning.solid}',
    errorColor: '${s.danger.solid}',
    bodyColor: '${s.canvas}',
    cardColor: '${s.surface}',
    modalColor: '${s.elevated}',
    popoverColor: '${s.elevated}',
    textColorBase: '${s.fg}',
    textColor1: '${s.fg}',
    textColor2: '${s.fgMuted}',
    textColor3: '${s.fgSubtle}',
    borderColor: '${s.border}',
    borderRadius: '${resolved.radii.control}px',
    borderRadiusSmall: '${Math.max(0, Math.round(resolved.radii.control * 0.65))}px',
    fontFamily: "${resolved.fonts.sans.replace(/"/g, "'")}",
    fontFamilyMono: "${resolved.fonts.mono.replace(/"/g, "'")}",
    fontSize: '${resolved.typography.baseSize}px',
    heightMedium: '${resolved.spacing.controlHeight.md}px',
    heightSmall: '${resolved.spacing.controlHeight.sm}px',
    heightLarge: '${resolved.spacing.controlHeight.lg}px',
  },
  Card: {
    borderRadius: '${resolved.radii.card}px',
    paddingMedium: '${resolved.spacing.cardPaddingPx}px',
  },
}`;
  };

  const code = `import type { GlobalThemeOverrides } from 'naive-ui';

/**
 * Forme v2 -> Naive UI GlobalThemeOverrides (${config.meta.projectName})
 */
export const naiveLightOverrides: GlobalThemeOverrides = ${buildOverrides(resolved.light)};

export const naiveDarkOverrides: GlobalThemeOverrides = ${buildOverrides(resolved.dark)};

export function getNaiveThemeOverrides(mode: 'light' | 'dark'): GlobalThemeOverrides {
  return mode === 'dark' ? naiveDarkOverrides : naiveLightOverrides;
}
`;

  return {
    id: 'naive',
    label: 'Naive UI',
    filename: 'src/theme/naiveTheme.ts',
    language: 'typescript',
    installCommand: 'pnpm add naive-ui',
    description: '适用于 Vue 3 <n-config-provider :theme-overrides="..." />。',
    code,
  };
}

function buildElementPlusAdapter(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): EcosystemExportResult {
  const modeVars = (palette: ResolvedModePalette) => {
    const s = palette.semantic;
    const l3 = mixHexColors(s.primary, s.surface, 0.3);
    const l5 = mixHexColors(s.primary, s.surface, 0.5);
    const l7 = mixHexColors(s.primary, s.surface, 0.7);
    const l8 = mixHexColors(s.primary, s.surface, 0.8);
    const l9 = mixHexColors(s.primary, s.surface, 0.9);
    const d2 = mixHexColors(s.primary, s.fg, 0.2);

    return `  --el-color-primary: ${s.primary};
  --el-color-primary-light-3: ${l3};
  --el-color-primary-light-5: ${l5};
  --el-color-primary-light-7: ${l7};
  --el-color-primary-light-8: ${l8};
  --el-color-primary-light-9: ${l9};
  --el-color-primary-dark-2: ${d2};
  --el-color-success: ${s.success.solid};
  --el-color-warning: ${s.warning.solid};
  --el-color-danger: ${s.danger.solid};
  --el-color-error: ${s.danger.solid};
  --el-color-info: ${s.info.solid};
  --el-bg-color: ${s.surface};
  --el-bg-color-page: ${s.canvas};
  --el-bg-color-overlay: ${s.elevated};
  --el-text-color-primary: ${s.fg};
  --el-text-color-regular: ${s.fgMuted};
  --el-text-color-secondary: ${s.fgSubtle};
  --el-border-color: ${s.border};
  --el-border-color-light: ${s.border};
  --el-fill-color-light: ${s.subtle};`;
  };

  const code = `/* Forme v2 -> Element Plus CSS Variables (${config.meta.projectName}) */
:root {
${modeVars(resolved.light)}
  --el-border-radius-base: ${resolved.radii.control}px;
  --el-border-radius-small: ${Math.max(0, Math.round(resolved.radii.control * 0.65))}px;
  --el-border-radius-round: ${resolved.radii.pill}px;
  --el-font-family: ${resolved.fonts.sans};
  --el-font-size-base: ${resolved.typography.baseSize}px;
}

html.dark,
[data-theme="dark"] {
${modeVars(resolved.dark)}
}
`;

  return {
    id: 'element-plus',
    label: 'Element Plus',
    filename: 'src/theme/element-plus.css',
    language: 'css',
    installCommand: 'pnpm add element-plus',
    description: '基于 OKLCH 混合计算生成完整 Element Plus light-3..9 / dark-2 色阶。',
    code,
  };
}

function buildDaisyUiAdapter(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): EcosystemExportResult {
  const themeBlock = (
    name: string,
    mode: 'light' | 'dark',
    isDefault: boolean,
    palette: ResolvedModePalette,
  ) => {
    const s = palette.semantic;
    return `@plugin "daisyui/theme" {
  name: "${name}";
  default: ${isDefault};
  color-scheme: ${mode};
  --color-base-100: ${s.surface};
  --color-base-200: ${s.canvas};
  --color-base-300: ${s.subtle};
  --color-base-content: ${s.fg};
  --color-primary: ${s.primary};
  --color-primary-content: ${s.primaryFg};
  --color-secondary: ${s.secondary};
  --color-secondary-content: ${s.secondaryFg};
  --color-accent: ${s.primarySoft};
  --color-accent-content: ${s.primarySoftFg};
  --color-neutral: ${palette.scales.neutral.steps[10]};
  --color-neutral-content: ${s.canvas};
  --color-info: ${s.info.solid};
  --color-info-content: ${s.info.fg};
  --color-success: ${s.success.solid};
  --color-success-content: ${s.success.fg};
  --color-warning: ${s.warning.solid};
  --color-warning-content: ${s.warning.fg};
  --color-error: ${s.danger.solid};
  --color-error-content: ${s.danger.fg};
  --radius-selector: ${resolved.radii.badge}px;
  --radius-field: ${resolved.radii.control}px;
  --radius-box: ${resolved.radii.card}px;
  --border: ${config.surface.borderWidth}px;
}`;
  };

  const code = `/* Forme v2 -> DaisyUI v5 Theme (${config.meta.projectName}) */
@import "tailwindcss";
@plugin "daisyui";

${themeBlock('forme-light', 'light', config.color.mode === 'light', resolved.light)}

${themeBlock('forme-dark', 'dark', config.color.mode === 'dark', resolved.dark)}
`;

  return {
    id: 'daisyui',
    label: 'DaisyUI v5',
    filename: 'src/theme/daisyui.css',
    language: 'css',
    installCommand: 'pnpm add -D daisyui@latest tailwindcss@^4',
    description: '声明式 DaisyUI v5 双主题插件，内置圆角与描边宽度契约。',
    code,
  };
}

function buildUnoCssAdapter(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): EcosystemExportResult {
  const brand = scale12ToTailwind(resolved.light.scales.primary);
  const p = sanitizeTokenPrefix(config.engineering.tokenPrefix);

  const code = `import { defineConfig, presetWind4 } from 'unocss';

/**
 * Forme v2 -> UnoCSS Preset Config (${config.meta.projectName})
 */
export default defineConfig({
  presets: [presetWind4()],
  theme: {
    colors: {
      canvas: 'var(--${p}-canvas)',
      surface: 'var(--${p}-surface)',
      subtle: 'var(--${p}-subtle)',
      fg: 'var(--${p}-fg)',
      'fg-muted': 'var(--${p}-fg-muted)',
      border: 'var(--${p}-border)',
      primary: {
        DEFAULT: 'var(--${p}-primary)',
        hover: 'var(--${p}-primary-hover)',
        fg: 'var(--${p}-primary-fg)',
        soft: 'var(--${p}-primary-soft)',
        50: '${brand[50]}',
        100: '${brand[100]}',
        200: '${brand[200]}',
        300: '${brand[300]}',
        400: '${brand[400]}',
        500: '${brand[500]}',
        600: '${brand[600]}',
        700: '${brand[700]}',
        800: '${brand[800]}',
        900: '${brand[900]}',
        950: '${brand[950]}',
      },
      secondary: 'var(--${p}-secondary)',
      success: 'var(--${p}-success)',
      warning: 'var(--${p}-warning)',
      danger: 'var(--${p}-danger)',
      info: 'var(--${p}-info)',
    },
    fontFamily: {
      sans: "${resolved.fonts.sans.replace(/"/g, "'")}",
      mono: "${resolved.fonts.mono.replace(/"/g, "'")}",
    },
    borderRadius: {
      control: '${resolved.radii.control}px',
      card: '${resolved.radii.card}px',
      badge: '${resolved.radii.badge}px',
    },
  },
  shortcuts: {
    'fm-card': 'bg-surface text-fg border border-border rounded-card p-[var(--${p}-card-padding)]',
    'fm-btn-primary': 'bg-primary text-primary-fg rounded-control px-4 h-[var(--${p}-control-md)] inline-flex items-center justify-center font-medium',
  },
});
`;

  return {
    id: 'unocss',
    label: 'UnoCSS',
    filename: 'uno.config.ts',
    language: 'typescript',
    installCommand: 'pnpm add -D unocss',
    description: '将 Forme 令牌、品牌 50-950 色阶与组件快捷类映射到 UnoCSS 配置。',
    code,
    secondaryFilename: 'src/styles/tokens.css',
    secondaryCode: exportUniversalCss(config, resolved),
  };
}

function buildHeadlessAdapter(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): EcosystemExportResult {
  const p = sanitizeTokenPrefix(config.engineering.tokenPrefix);
  const universal = exportUniversalCss(config, resolved);

  const contracts = `
/* Headless Primitives State & Surface Contracts (Radix / Base UI / Ark UI) */
[data-forme-surface][data-paradigm="${config.surface.paradigm}"] {
  background: var(--${p}-surface);
  color: var(--${p}-fg);
  border: var(--${p}-border-width) solid var(--${p}-border);
  border-radius: var(--${p}-radius-card);
  box-shadow: var(--${p}-shadow-sm);
}

[data-forme-control][data-state="checked"],
[data-forme-control][data-state="active"],
[data-forme-control][aria-selected="true"] {
  background: var(--${p}-primary);
  color: var(--${p}-primary-fg);
  border-color: var(--${p}-primary);
}

[data-forme-control][data-disabled],
[data-forme-control]:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}
`;

  return {
    id: 'headless',
    label: 'Headless Primitives',
    filename: 'src/theme/headless-tokens.css',
    language: 'css',
    installCommand: 'pnpm add radix-ui',
    description: '面向 Radix / Base UI / Ark UI 的完整语义令牌与 data-state 交互契约。',
    code: `${universal}\n${contracts}`,
  };
}

/** Generate idiomatic production-ready theme code for any target ecosystem. */
export function exportEcosystemAdapter(
  target: AdapterTargetId,
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): EcosystemExportResult {
  switch (target) {
    case 'universal':
      return {
        id: 'universal',
        label: 'Universal CSS Variables',
        filename: 'src/styles/tokens.css',
        language: 'css',
        installCommand: '# 零依赖原生 CSS，直接在入口导入即可',
        description: '完整明暗语义令牌、12 阶色板、排版缩放与中文优化辅助类。',
        code: exportUniversalCss(config, resolved),
      };
    case 'tailwind-v4':
      return {
        id: 'tailwind-v4',
        label: 'Tailwind CSS v4',
        filename: 'src/styles/tailwind-theme.css',
        language: 'css',
        installCommand: 'pnpm add -D tailwindcss@^4 @tailwindcss/vite',
        description: 'Tailwind v4 @theme inline 与 @custom-variant dark 主题入口。',
        code: exportTailwindV4Css(config, resolved),
      };
    case 'shadcn':
      return buildShadcnAdapter(config, resolved);
    case 'antd':
      return buildAntdAdapter(config, resolved);
    case 'arco':
      return buildArcoAdapter(config, resolved);
    case 'semi':
      return buildSemiAdapter(config, resolved);
    case 'tdesign':
      return buildTDesignAdapter(config, resolved);
    case 'mantine':
      return buildMantineAdapter(config, resolved);
    case 'naive':
      return buildNaiveAdapter(config, resolved);
    case 'element-plus':
      return buildElementPlusAdapter(config, resolved);
    case 'daisyui':
      return buildDaisyUiAdapter(config, resolved);
    case 'unocss':
      return buildUnoCssAdapter(config, resolved);
    case 'headless':
      return buildHeadlessAdapter(config, resolved);
  }
}
