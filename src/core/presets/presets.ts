/**
 * 12 curated cross-paradigm design system presets plus harmonious randomizer.
 */

import {
  BASE_DEFAULT_CONFIG,
  BRAND_SWATCHES,
  mergeConfig,
  type DeepPartialFormeConfig,
  type FormeConfig,
} from '../schema/config';

export interface PresetDefinition {
  id: string;
  name: string;
  englishName: string;
  tagline: string;
  lineage: string;
  tags: readonly string[];
  config: FormeConfig;
}

function buildPreset(
  id: string,
  patch: DeepPartialFormeConfig,
): FormeConfig {
  return mergeConfig(BASE_DEFAULT_CONFIG, {
    ...patch,
    meta: {
      presetId: id,
      ...patch.meta,
    },
  });
}

export const DEFAULT_PRESET_ID = 'swiss-linear';

export const PRESETS: readonly PresetDefinition[] = [
  {
    id: 'swiss-linear',
    name: '极简精密',
    englishName: 'Swiss Linear',
    tagline: '克制的单色线框、紧凑比例与高清晰度科技工作台美学',
    lineage: 'Linear / Vercel / Swiss Grid',
    tags: ['极简', '精密线框', 'Tailwind v4', 'SaaS'],
    config: buildPreset('swiss-linear', {
      meta: { projectName: 'Linear Precision', ecosystem: 'tailwind-v4', framework: 'react' },
      color: {
        mode: 'light',
        darkStrategy: 'slate',
        primary: { l: 0.52, c: 0.21, h: 266 },
        harmony: 'monochrome',
        neutralTint: 'slate',
        surfaceContrast: 'balanced',
        semanticStyle: 'standard',
        chartPalette: 'brand-derived',
      },
      typography: {
        latinFont: 'inter',
        cjkFont: 'pingfang',
        monoFont: 'jetbrains-mono',
        baseSize: 14,
        typeScale: 1.2,
        headingWeight: 600,
        headingTracking: 'tight',
      },
      surface: {
        paradigm: 'bordered',
        radius: 'md',
        borderWidth: 1,
        borderContrast: 'standard',
        elevation: 'subtle',
        focusRing: 'offset',
      },
      iconMotion: {
        iconLibrary: 'lucide',
        iconStroke: 1.75,
        motionProfile: 'snappy',
      },
    }),
  },
  {
    id: 'enterprise-pro',
    name: '企业标准',
    englishName: 'Enterprise Pro',
    tagline: '稳健的 B 端蓝中性层级、规范表单校验与高可读数据表格',
    lineage: 'Ant Design / Enterprise ERP',
    tags: ['企业 B 端', 'Ant Design', '规范表单', '大中台'],
    config: buildPreset('enterprise-pro', {
      meta: { projectName: 'Enterprise Admin', ecosystem: 'antd', framework: 'react' },
      color: {
        mode: 'light',
        darkStrategy: 'slate',
        primary: { l: 0.56, c: 0.2, h: 256 },
        harmony: 'analogous',
        neutralTint: 'zinc',
        surfaceContrast: 'balanced',
        semanticStyle: 'standard',
        chartPalette: 'enterprise',
      },
      typography: {
        latinFont: 'ibm-plex-sans',
        cjkFont: 'noto-sans-sc',
        monoFont: 'jetbrains-mono',
        baseSize: 14,
        typeScale: 1.2,
        headingWeight: 600,
        headingTracking: 'normal',
        bodyLineHeight: 1.5,
      },
      surface: {
        paradigm: 'bordered',
        radius: 'sm',
        cardRadiusMode: 'sync',
        borderWidth: 1,
        borderContrast: 'standard',
        elevation: 'subtle',
      },
      layout: {
        density: 'comfortable',
        shell: 'sidebar',
        sidebarWidth: 240,
      },
      components: {
        buttonVariant: 'solid',
        inputVariant: 'outlined',
        labelPlacement: 'top',
        tableZebra: true,
        tableVerticalBorder: true,
        tableStickyHeader: true,
      },
      engineering: { cssStrategy: 'css-vars' },
    }),
  },
  {
    id: 'tactile-soft',
    name: '柔光拟态',
    englishName: 'Tactile Soft',
    tagline: '大圆角、柔和多层浮影与弹性微交互，呈现温润触感',
    lineage: 'Mantine / Raycast / Craft',
    tags: ['大圆角', '浮层投影', '弹簧动效', 'Mantine'],
    config: buildPreset('tactile-soft', {
      meta: { projectName: 'Tactile Studio', ecosystem: 'mantine', framework: 'react' },
      color: {
        mode: 'light',
        darkStrategy: 'tinted',
        primary: { l: 0.58, c: 0.19, h: 286 },
        harmony: 'analogous',
        neutralTint: 'mauve',
        surfaceContrast: 'balanced',
        semanticStyle: 'soft',
        chartPalette: 'brand-derived',
      },
      typography: {
        latinFont: 'plus-jakarta-sans',
        cjkFont: 'pingfang',
        baseSize: 14,
        typeScale: 1.25,
        headingWeight: 700,
      },
      surface: {
        paradigm: 'elevated',
        radius: 'xl',
        cardRadiusMode: 'larger',
        borderWidth: 1,
        borderContrast: 'subtle',
        elevation: 'deep',
        focusRing: 'glow',
      },
      layout: {
        density: 'spacious',
        pagePadding: 'generous',
        cardPadding: 'airy',
      },
      iconMotion: {
        iconLibrary: 'phosphor',
        iconStroke: 1.75,
        motionProfile: 'spring',
        activeScale: true,
        hoverLift: true,
      },
      components: {
        buttonVariant: 'shadowed',
        inputVariant: 'filled',
        tabStyle: 'pill',
        toastStyle: 'rich',
      },
    }),
  },
  {
    id: 'editorial-craft',
    name: '人文编辑',
    englishName: 'Editorial Craft',
    tagline: '衬线标题搭配暖石纸张底色，为长文阅读与知识刊物而生',
    lineage: 'NYT / Substack / Notion Craft',
    tags: ['衬线阅读', '暖石平面', '零阴影', '知识出版'],
    config: buildPreset('editorial-craft', {
      meta: { projectName: 'Editorial Press', ecosystem: 'universal', framework: 'agnostic' },
      color: {
        mode: 'light',
        darkStrategy: 'warm',
        primary: { l: 0.51, c: 0.16, h: 30 },
        harmony: 'complementary',
        neutralTint: 'stone',
        surfaceContrast: 'low',
        semanticStyle: 'soft',
        chartPalette: 'editorial',
      },
      typography: {
        latinFont: 'newsreader',
        cjkFont: 'songti',
        monoFont: 'jetbrains-mono',
        baseSize: 16,
        typeScale: 1.333,
        headingWeight: 700,
        headingTracking: 'tight',
        bodyLineHeight: 1.75,
        cjkOpticalSpacing: true,
      },
      surface: {
        paradigm: 'flat',
        radius: 'xs',
        cardRadiusMode: 'sharp',
        borderWidth: 1,
        borderContrast: 'subtle',
        elevation: 'none',
      },
      layout: {
        density: 'spacious',
        shell: 'centered',
        maxContentWidth: 1024,
        pagePadding: 'generous',
        cardPadding: 'airy',
      },
      iconMotion: {
        motionProfile: 'calm',
        activeScale: false,
      },
      components: {
        buttonVariant: 'outline',
        inputVariant: 'underlined',
        tabStyle: 'underline',
      },
      engineering: { cssStrategy: 'css-vars' },
    }),
  },
  {
    id: 'data-command',
    name: '高密工作台',
    englishName: 'Data Command',
    tagline: '13px 紧凑栅格、等宽表格数字与固定表头，承载海量业务指标',
    lineage: 'Arco Design / Grafana / Bloomberg',
    tags: ['高密度', '数据驾驶舱', 'Arco', '等宽数字'],
    config: buildPreset('data-command', {
      meta: { projectName: 'Command Telemetry', ecosystem: 'arco', framework: 'react' },
      color: {
        mode: 'light',
        darkStrategy: 'slate',
        primary: { l: 0.55, c: 0.17, h: 224 },
        harmony: 'split-complementary',
        neutralTint: 'slate',
        surfaceContrast: 'high',
        semanticStyle: 'vivid',
        chartPalette: 'telemetry',
      },
      typography: {
        latinFont: 'inter',
        cjkFont: 'noto-sans-sc',
        monoFont: 'jetbrains-mono',
        baseSize: 13,
        typeScale: 1.125,
        headingWeight: 600,
        bodyLineHeight: 1.5,
        tabularNums: true,
      },
      surface: {
        paradigm: 'bordered',
        radius: 'sm',
        borderWidth: 1,
        borderContrast: 'strong',
        elevation: 'none',
      },
      layout: {
        density: 'compact',
        spacingUnit: 3,
        shell: 'rail',
        sidebarWidth: 220,
        maxContentWidth: 'fluid',
        pagePadding: 'compact',
        cardPadding: 'compact',
      },
      iconMotion: {
        iconLibrary: 'tabler',
        iconSize: 14,
        iconStroke: 1.5,
        motionProfile: 'snappy',
      },
      components: {
        tabStyle: 'card',
        tableZebra: true,
        tableVerticalBorder: true,
        tableStickyHeader: true,
      },
    }),
  },
  {
    id: 'modern-saas',
    name: '协作中台',
    englishName: 'Modern SaaS',
    tagline: '微染品牌色板叠加彩色轻投影，适配新一代 AI 协同工作流',
    lineage: 'shadcn/ui / Loom / Notion AI',
    tags: ['微染色板', 'shadcn/ui', 'AI 协同', 'Geist'],
    config: buildPreset('modern-saas', {
      meta: { projectName: 'Collab Cloud', ecosystem: 'shadcn', framework: 'react' },
      color: {
        mode: 'light',
        darkStrategy: 'tinted',
        primary: { l: 0.55, c: 0.21, h: 278 },
        harmony: 'analogous',
        neutralTint: 'brand-subtle',
        surfaceContrast: 'balanced',
        semanticStyle: 'standard',
        chartPalette: 'brand-derived',
      },
      typography: {
        latinFont: 'geist',
        cjkFont: 'pingfang',
        monoFont: 'geist-mono',
        baseSize: 14,
        typeScale: 1.2,
        headingWeight: 600,
        headingTracking: 'tight',
      },
      surface: {
        paradigm: 'tinted',
        radius: 'lg',
        cardRadiusMode: 'sync',
        borderWidth: 1,
        borderContrast: 'subtle',
        elevation: 'colored',
        focusRing: 'glow',
      },
      layout: {
        density: 'comfortable',
        shell: 'hybrid',
      },
      iconMotion: {
        iconLibrary: 'lucide',
        motionProfile: 'smooth',
        hoverLift: true,
      },
      components: {
        buttonVariant: 'solid',
        tabStyle: 'pill',
        emptyStateStyle: 'action-card',
      },
    }),
  },
  {
    id: 'neo-brutalist',
    name: '新粗野先锋',
    englishName: 'Neo-Brutalism',
    tagline: '零圆角、2px 强对比实线、硬偏移投影与张扬色彩表达',
    lineage: 'Gumroad / Figma Config / DaisyUI',
    tags: ['零圆角', '硬投影', '强描边', 'DaisyUI'],
    config: buildPreset('neo-brutalist', {
      meta: { projectName: 'Brutal Lab', ecosystem: 'daisyui', framework: 'agnostic' },
      color: {
        mode: 'light',
        darkStrategy: 'oled',
        primary: { l: 0.58, c: 0.23, h: 28 },
        harmony: 'complementary',
        neutralTint: 'pure',
        surfaceContrast: 'high',
        semanticStyle: 'vivid',
        chartPalette: 'okabe-ito',
      },
      typography: {
        latinFont: 'plus-jakarta-sans',
        cjkFont: 'noto-sans-sc',
        monoFont: 'jetbrains-mono',
        baseSize: 15,
        typeScale: 1.25,
        headingWeight: 800,
        headingTracking: 'tight',
      },
      surface: {
        paradigm: 'brutalist',
        radius: 'none',
        cardRadiusMode: 'sharp',
        borderWidth: 2,
        borderContrast: 'strong',
        elevation: 'hard',
        focusRing: 'double',
      },
      iconMotion: {
        iconStroke: 2,
        motionProfile: 'snappy',
        activeScale: true,
        hoverLift: true,
      },
      components: {
        buttonVariant: 'solid',
        inputVariant: 'outlined',
        tabStyle: 'card',
        toastStyle: 'accent-bar',
      },
    }),
  },
  {
    id: 'frosted-glass',
    name: '毛玻璃视界',
    englishName: 'Frosted Glass',
    tagline: '半透明磨砂材质、高光边缘与弥散光晕，适合空间感界面',
    lineage: 'visionOS / macOS / Radix Headless',
    tags: ['磨砂玻璃', 'Headless', '高光模糊', '渐变按钮'],
    config: buildPreset('frosted-glass', {
      meta: { projectName: 'Glass HUD', ecosystem: 'headless', framework: 'react' },
      color: {
        mode: 'light',
        darkStrategy: 'midnight',
        primary: { l: 0.58, c: 0.19, h: 238 },
        harmony: 'analogous',
        neutralTint: 'brand-rich',
        surfaceContrast: 'balanced',
        semanticStyle: 'vivid',
        chartPalette: 'telemetry',
      },
      typography: {
        latinFont: 'geist',
        cjkFont: 'pingfang',
        baseSize: 14,
        typeScale: 1.2,
        headingWeight: 600,
      },
      surface: {
        paradigm: 'glass',
        radius: 'xl',
        cardRadiusMode: 'larger',
        borderWidth: 1,
        borderContrast: 'subtle',
        elevation: 'colored',
        focusRing: 'glow',
      },
      iconMotion: {
        motionProfile: 'spring',
        hoverLift: true,
      },
      components: {
        buttonVariant: 'gradient',
        inputVariant: 'filled',
        tabStyle: 'pill',
        modalBackdrop: 'blurred',
      },
    }),
  },
  {
    id: 'midnight-dev',
    name: '暗夜终端',
    englishName: 'Midnight Dev',
    tagline: '深邃午夜蓝暗色底板配青蓝高亮与等宽标识，专为开发者平台定制',
    lineage: 'Raycast / Warp / GitHub Dark',
    tags: ['默认暗色', '开发者工具', 'Midnight', '等宽字体'],
    config: buildPreset('midnight-dev', {
      meta: { projectName: 'Midnight CLI', ecosystem: 'shadcn', framework: 'react' },
      color: {
        mode: 'dark',
        darkStrategy: 'midnight',
        primary: { l: 0.68, c: 0.16, h: 205 },
        harmony: 'split-complementary',
        neutralTint: 'slate',
        surfaceContrast: 'balanced',
        semanticStyle: 'vivid',
        chartPalette: 'telemetry',
      },
      typography: {
        latinFont: 'geist',
        cjkFont: 'noto-sans-sc',
        monoFont: 'jetbrains-mono',
        baseSize: 14,
        typeScale: 1.2,
        headingWeight: 600,
        tabularNums: true,
      },
      surface: {
        paradigm: 'bordered',
        radius: 'sm',
        borderWidth: 1,
        borderContrast: 'standard',
        elevation: 'subtle',
        focusRing: 'glow',
      },
      layout: {
        density: 'comfortable',
        shell: 'sidebar',
      },
      iconMotion: {
        iconLibrary: 'lucide',
        iconStroke: 1.5,
        motionProfile: 'snappy',
      },
      components: {
        buttonVariant: 'solid',
        tabStyle: 'ghost',
        tableStickyHeader: true,
      },
    }),
  },
  {
    id: 'emerald-fintech',
    name: '翡翠金融',
    englishName: 'Emerald FinTech',
    tagline: '默认 WCAG AAA 级严苛对比度、强制等宽数字与高置信度线条',
    lineage: 'Stripe / TDesign / Wealthfront',
    tags: ['WCAG AAA', '金融账务', '等宽数字', 'TDesign'],
    config: buildPreset('emerald-fintech', {
      meta: { projectName: 'Emerald Ledger', ecosystem: 'tdesign', framework: 'react' },
      color: {
        mode: 'light',
        darkStrategy: 'slate',
        primary: { l: 0.41, c: 0.15, h: 160 },
        harmony: 'monochrome',
        neutralTint: 'zinc',
        surfaceContrast: 'high',
        semanticStyle: 'high-contrast',
        chartPalette: 'enterprise',
      },
      typography: {
        latinFont: 'ibm-plex-sans',
        cjkFont: 'source-han-sans',
        monoFont: 'jetbrains-mono',
        baseSize: 14,
        typeScale: 1.2,
        headingWeight: 700,
        tabularNums: true,
        cjkOpticalSpacing: true,
      },
      surface: {
        paradigm: 'bordered',
        radius: 'sm',
        borderWidth: 1,
        borderContrast: 'strong',
        elevation: 'subtle',
        focusRing: 'double',
      },
      components: {
        tableZebra: true,
        tableVerticalBorder: true,
        tableStickyHeader: true,
        requiredIndicator: 'asterisk',
      },
      engineering: {
        wcagTarget: 'AAA',
        cssStrategy: 'css-vars',
      },
    }),
  },
  {
    id: 'zen-cjk',
    name: '雅致暖纸',
    englishName: 'Zen CJK',
    tagline: '为长段落中文界面深度优化：1.75 宽松行高、中英混排光学间距与暖纸色调',
    lineage: 'Semi Design / Douban / 东方审美',
    tags: ['中文排印', '暖石质感', 'Semi Design', '长文舒适'],
    config: buildPreset('zen-cjk', {
      meta: { projectName: 'Zen Reader', ecosystem: 'semi', framework: 'react' },
      color: {
        mode: 'light',
        darkStrategy: 'warm',
        primary: { l: 0.5, c: 0.11, h: 148 },
        harmony: 'analogous',
        neutralTint: 'stone',
        surfaceContrast: 'low',
        semanticStyle: 'soft',
        chartPalette: 'editorial',
      },
      typography: {
        latinFont: 'inter',
        cjkFont: 'source-han-sans',
        monoFont: 'jetbrains-mono',
        baseSize: 15,
        typeScale: 1.2,
        headingWeight: 600,
        headingTracking: 'normal',
        bodyLineHeight: 1.75,
        cjkOpticalSpacing: true,
      },
      surface: {
        paradigm: 'flat',
        radius: 'md',
        borderWidth: 1,
        borderContrast: 'subtle',
        elevation: 'none',
      },
      layout: {
        density: 'spacious',
        shell: 'topnav',
        pagePadding: 'generous',
        cardPadding: 'airy',
      },
      iconMotion: {
        iconLibrary: 'remix',
        motionProfile: 'calm',
        activeScale: false,
      },
      components: {
        buttonVariant: 'soft',
        tabStyle: 'underline',
      },
      engineering: { cssStrategy: 'css-vars' },
    }),
  },
  {
    id: 'vibrant-studio',
    name: '活力消费',
    englishName: 'Vibrant Studio',
    tagline: '高饱和洋红主色、胶囊圆角与渐变动效，点亮创意与消费级应用',
    lineage: 'Spotify / Arc / Naive UI',
    tags: ['胶囊圆角', '高饱和', 'Naive UI', 'Vue 3'],
    config: buildPreset('vibrant-studio', {
      meta: { projectName: 'Vibrant Creative', ecosystem: 'naive', framework: 'vue' },
      color: {
        mode: 'light',
        darkStrategy: 'tinted',
        primary: { l: 0.56, c: 0.23, h: 350 },
        harmony: 'triadic',
        neutralTint: 'mauve',
        surfaceContrast: 'balanced',
        semanticStyle: 'vivid',
        chartPalette: 'brand-derived',
      },
      typography: {
        latinFont: 'plus-jakarta-sans',
        cjkFont: 'pingfang',
        baseSize: 15,
        typeScale: 1.25,
        headingWeight: 700,
      },
      surface: {
        paradigm: 'elevated',
        radius: 'pill',
        cardRadiusMode: 'larger',
        borderWidth: 1,
        borderContrast: 'subtle',
        elevation: 'colored',
        focusRing: 'glow',
      },
      iconMotion: {
        iconLibrary: 'phosphor',
        motionProfile: 'spring',
        activeScale: true,
        hoverLift: true,
      },
      components: {
        buttonVariant: 'gradient',
        tabStyle: 'pill',
        toastPosition: 'bottom-right',
        emptyStateStyle: 'illustrated',
      },
    }),
  },
];

export function getPresetById(id: string): PresetDefinition | undefined {
  return PRESETS.find((preset) => preset.id === id);
}

export function getDefaultConfig(): FormeConfig {
  const preset = getPresetById(DEFAULT_PRESET_ID);
  return structuredClone(preset ? preset.config : BASE_DEFAULT_CONFIG);
}

function pickOne<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/**
 * Generate a cohesive, visually harmonious random design system configuration
 * while preserving the user's current ecosystem, framework, and project name.
 */
export function generateRandomHarmoniousConfig(current: FormeConfig): FormeConfig {
  const swatch = pickOne(BRAND_SWATCHES.slice(0, 16));
  const hueJitter = (Math.random() - 0.5) * 14;
  const primary = {
    l: Math.round((0.5 + Math.random() * 0.1) * 1000) / 1000,
    c: Math.round(Math.max(0.12, Math.min(0.24, swatch.oklch.c)) * 1000) / 1000,
    h: Math.round(((swatch.oklch.h + hueJitter + 360) % 360) * 10) / 10,
  };

  const paradigm = pickOne([
    'bordered',
    'elevated',
    'flat',
    'tinted',
    'glass',
    'brutalist',
  ] as const);

  const isBrutalist = paradigm === 'brutalist';
  const radius = isBrutalist
    ? 'none'
    : pickOne(['xs', 'sm', 'md', 'lg', 'xl'] as const);

  const elevation = isBrutalist
    ? 'hard'
    : paradigm === 'flat'
      ? 'none'
      : paradigm === 'elevated' || paradigm === 'glass'
        ? pickOne(['balanced', 'deep', 'colored'] as const)
        : pickOne(['none', 'subtle', 'balanced'] as const);

  return mergeConfig(current, {
    color: {
      primary,
      harmony: pickOne([
        'monochrome',
        'analogous',
        'complementary',
        'split-complementary',
        'triadic',
      ] as const),
      neutralTint: isBrutalist
        ? 'pure'
        : pickOne(['slate', 'zinc', 'stone', 'mauve', 'brand-subtle'] as const),
      darkStrategy: pickOne(['slate', 'tinted', 'warm', 'midnight'] as const),
      chartPalette: pickOne([
        'brand-derived',
        'enterprise',
        'okabe-ito',
        'editorial',
        'telemetry',
      ] as const),
    },
    typography: {
      latinFont: pickOne([
        'inter',
        'geist',
        'plus-jakarta-sans',
        'ibm-plex-sans',
        'newsreader',
      ] as const),
      headingWeight: isBrutalist ? 800 : pickOne([600, 700] as const),
    },
    surface: {
      paradigm,
      radius,
      borderWidth: isBrutalist ? 2 : 1,
      borderContrast: isBrutalist ? 'strong' : pickOne(['subtle', 'standard'] as const),
      elevation,
      focusRing: isBrutalist ? 'double' : pickOne(['offset', 'glow'] as const),
    },
    iconMotion: {
      motionProfile: pickOne(['snappy', 'smooth', 'spring', 'calm'] as const),
    },
    components: {
      buttonVariant: isBrutalist
        ? 'solid'
        : pickOne(['solid', 'soft', 'gradient', 'shadowed'] as const),
      tabStyle: pickOne(['underline', 'pill', 'card', 'ghost'] as const),
    },
  });
}
