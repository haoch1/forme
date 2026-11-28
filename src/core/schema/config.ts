/**
 * Forme v2 unified design system configuration schema, metadata catalogs,
 * token prefix sanitization, and runtime config normalizer.
 */

import {
  clamp,
  hexToOklch,
  normalizeHue,
  type ChartPaletteStyle,
  type ColorMode,
  type DarkStrategy,
  type HarmonyMode,
  type NeutralTint,
  type OklchColor,
  type SemanticStyle,
} from '../color/oklch';

export type EcosystemId =
  | 'universal'
  | 'tailwind-v4'
  | 'shadcn'
  | 'antd'
  | 'arco'
  | 'semi'
  | 'tdesign'
  | 'mantine'
  | 'naive'
  | 'element-plus'
  | 'daisyui'
  | 'headless';

export type FrameworkId = 'react' | 'vue' | 'svelte' | 'solid' | 'agnostic';

export type LatinFontId =
  | 'inter'
  | 'geist'
  | 'plus-jakarta-sans'
  | 'ibm-plex-sans'
  | 'newsreader'
  | 'system';

export type CjkFontId =
  | 'pingfang'
  | 'noto-sans-sc'
  | 'source-han-sans'
  | 'songti'
  | 'system';

export type MonoFontId = 'jetbrains-mono' | 'geist-mono' | 'fira-code' | 'system';

export type BaseFontSize = 13 | 14 | 15 | 16;
export type TypeScaleRatio = 1.125 | 1.2 | 1.25 | 1.333;
export type HeadingWeight = 500 | 600 | 700 | 800;
export type HeadingTracking = 'tight' | 'normal' | 'wide';
export type BodyLineHeight = 1.5 | 1.65 | 1.75;

export type SurfaceParadigm =
  | 'bordered'
  | 'elevated'
  | 'flat'
  | 'tinted'
  | 'glass'
  | 'brutalist';

export type RadiusToken = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'pill';
export type CardRadiusMode = 'sync' | 'larger' | 'sharp';
export type BorderWidth = 0 | 1 | 1.5 | 2;
export type BorderContrast = 'subtle' | 'standard' | 'strong';
export type ElevationLevel =
  | 'none'
  | 'subtle'
  | 'balanced'
  | 'deep'
  | 'colored'
  | 'hard';
export type FocusRingStyle = 'offset' | 'glow' | 'double';

export type DensityLevel = 'compact' | 'comfortable' | 'spacious';
export type SpacingUnit = 3 | 4 | 5;
export type ShellLayout = 'sidebar' | 'topnav' | 'hybrid' | 'rail' | 'centered';
export type SidebarWidth = 220 | 240 | 260 | 280;
export type MaxContentWidth = 1024 | 1200 | 1280 | 1440 | 'fluid';
export type PagePaddingLevel = 'compact' | 'standard' | 'generous';
export type CardPaddingLevel = 'compact' | 'balanced' | 'airy';

export type IconLibraryId = 'lucide' | 'tabler' | 'phosphor' | 'remix' | 'heroicons';
export type IconStroke = 1.25 | 1.5 | 1.75 | 2;
export type IconSize = 14 | 16 | 18 | 20;
export type MotionProfile = 'snappy' | 'smooth' | 'spring' | 'calm' | 'none';
export type SkeletonStyle = 'pulse' | 'shimmer' | 'static';

export type ButtonVariant = 'solid' | 'soft' | 'gradient' | 'outline' | 'shadowed';
export type InputVariant = 'outlined' | 'filled' | 'underlined';
export type LabelPlacement = 'top' | 'left';
export type RequiredIndicator = 'asterisk' | 'optional-tag' | 'dot';
export type ValidationTiming = 'blur' | 'submit' | 'change';
export type ErrorPlacement = 'inline' | 'tooltip' | 'summary';
export type TabStyle = 'underline' | 'pill' | 'card' | 'ghost';
export type ToastPosition =
  | 'top-right'
  | 'top-center'
  | 'bottom-right'
  | 'bottom-center';
export type ToastStyle = 'rich' | 'neutral' | 'accent-bar';
export type ModalBackdrop = 'dimmed' | 'blurred' | 'light';
export type EmptyStateStyle = 'illustrated' | 'minimal' | 'action-card';

export type WcagTarget = 'AA' | 'AAA';
export type CssStrategy = 'css-vars' | 'tailwind-v4' | 'css-modules' | 'unocss';

export interface FormeConfig {
  schemaVersion: 2;
  meta: {
    projectName: string;
    presetId: string;
    ecosystem: EcosystemId;
    framework: FrameworkId;
  };
  color: {
    mode: ColorMode;
    darkStrategy: DarkStrategy;
    primary: OklchColor;
    harmony: HarmonyMode;
    neutralTint: NeutralTint;
    surfaceContrast: 'low' | 'balanced' | 'high';
    semanticStyle: SemanticStyle;
    chartPalette: ChartPaletteStyle;
  };
  typography: {
    latinFont: LatinFontId;
    cjkFont: CjkFontId;
    monoFont: MonoFontId;
    baseSize: BaseFontSize;
    typeScale: TypeScaleRatio;
    headingWeight: HeadingWeight;
    headingTracking: HeadingTracking;
    bodyLineHeight: BodyLineHeight;
    tabularNums: boolean;
    cjkOpticalSpacing: boolean;
  };
  surface: {
    paradigm: SurfaceParadigm;
    radius: RadiusToken;
    cardRadiusMode: CardRadiusMode;
    borderWidth: BorderWidth;
    borderContrast: BorderContrast;
    elevation: ElevationLevel;
    focusRing: FocusRingStyle;
  };
  layout: {
    density: DensityLevel;
    spacingUnit: SpacingUnit;
    shell: ShellLayout;
    sidebarWidth: SidebarWidth;
    maxContentWidth: MaxContentWidth;
    pagePadding: PagePaddingLevel;
    cardPadding: CardPaddingLevel;
  };
  iconMotion: {
    iconLibrary: IconLibraryId;
    iconStroke: IconStroke;
    iconSize: IconSize;
    motionProfile: MotionProfile;
    activeScale: boolean;
    hoverLift: boolean;
    skeletonStyle: SkeletonStyle;
  };
  components: {
    buttonVariant: ButtonVariant;
    inputVariant: InputVariant;
    labelPlacement: LabelPlacement;
    requiredIndicator: RequiredIndicator;
    validationTiming: ValidationTiming;
    errorPlacement: ErrorPlacement;
    tabStyle: TabStyle;
    tableZebra: boolean;
    tableVerticalBorder: boolean;
    tableStickyHeader: boolean;
    toastPosition: ToastPosition;
    toastStyle: ToastStyle;
    modalBackdrop: ModalBackdrop;
    modalCloseOnBackdrop: boolean;
    emptyStateStyle: EmptyStateStyle;
  };
  engineering: {
    wcagTarget: WcagTarget;
    respectReducedMotion: boolean;
    cssStrategy: CssStrategy;
    tokenPrefix: string;
  };
}

export type DeepPartialFormeConfig = {
  schemaVersion?: 2;
  meta?: Partial<FormeConfig['meta']>;
  color?: Partial<FormeConfig['color']>;
  typography?: Partial<FormeConfig['typography']>;
  surface?: Partial<FormeConfig['surface']>;
  layout?: Partial<FormeConfig['layout']>;
  iconMotion?: Partial<FormeConfig['iconMotion']>;
  components?: Partial<FormeConfig['components']>;
  engineering?: Partial<FormeConfig['engineering']>;
};

export interface EcosystemMeta {
  id: EcosystemId;
  name: string;
  shortName: string;
  vendor: string;
  frameworks: FrameworkId[];
  packageName: string;
  description: string;
  badge: string;
}

export const ECOSYSTEM_META: Record<EcosystemId, EcosystemMeta> = {
  universal: {
    id: 'universal',
    name: 'Universal CSS Variables',
    shortName: '通用 CSS',
    vendor: 'W3C / Native',
    frameworks: ['react', 'vue', 'svelte', 'solid', 'agnostic'],
    packageName: '无依赖 (原生 CSS)',
    description: '零运行时依赖的通用语义 CSS 自定义属性，跨框架开箱即用。',
    badge: '零依赖',
  },
  'tailwind-v4': {
    id: 'tailwind-v4',
    name: 'Tailwind CSS v4',
    shortName: 'Tailwind v4',
    vendor: 'Tailwind Labs',
    frameworks: ['react', 'vue', 'svelte', 'solid', 'agnostic'],
    packageName: 'tailwindcss@^4',
    description: '基于 @theme inline 与 @custom-variant dark 的现代原子化令牌映射。',
    badge: '原子化',
  },
  shadcn: {
    id: 'shadcn',
    name: 'shadcn/ui',
    shortName: 'shadcn/ui',
    vendor: 'shadcn',
    frameworks: ['react', 'vue', 'svelte', 'solid'],
    packageName: 'radix-ui + tailwindcss',
    description: '兼容 shadcn/ui 语义变量与 Tailwind v4 @theme inline 映射。',
    badge: '复制源码',
  },
  antd: {
    id: 'antd',
    name: 'Ant Design 5/6',
    shortName: 'Ant Design',
    vendor: 'Ant Group',
    frameworks: ['react'],
    packageName: 'antd',
    description: '生成强类型 ConfigProvider ThemeConfig 与 SeedToken 覆盖配置。',
    badge: '企业级 React',
  },
  arco: {
    id: 'arco',
    name: 'Arco Design',
    shortName: 'Arco Design',
    vendor: 'ByteDance',
    frameworks: ['react', 'vue'],
    packageName: '@arco-design/web-react',
    description: '覆盖 --arcoblue-1..10 色阶与中性/圆角 CSS 变量体系。',
    badge: '字节生态',
  },
  semi: {
    id: 'semi',
    name: 'Semi Design',
    shortName: 'Semi Design',
    vendor: 'Douyin FE',
    frameworks: ['react'],
    packageName: '@douyinfe/semi-ui',
    description: '输出 --semi-color-* 与 --semi-border-radius-* 主题覆盖变量。',
    badge: 'DSM 兼容',
  },
  tdesign: {
    id: 'tdesign',
    name: 'TDesign',
    shortName: 'TDesign',
    vendor: 'Tencent',
    frameworks: ['react', 'vue'],
    packageName: 'tdesign-react / tdesign-vue-next',
    description: '完整映射 --td-brand-color-1..10、功能色与圆角排版令牌。',
    badge: '腾讯体系',
  },
  mantine: {
    id: 'mantine',
    name: 'Mantine v7/v8',
    shortName: 'Mantine',
    vendor: 'Mantine',
    frameworks: ['react'],
    packageName: '@mantine/core',
    description: '导出 10 阶色板 Tuple 与 Mantine createTheme 主题对象。',
    badge: '全功能 Hooks',
  },
  naive: {
    id: 'naive',
    name: 'Naive UI',
    shortName: 'Naive UI',
    vendor: 'TuSimple',
    frameworks: ['vue'],
    packageName: 'naive-ui',
    description: '输出 TypeScript GlobalThemeOverrides 明暗双态主题配置。',
    badge: 'Vue 3 首选',
  },
  'element-plus': {
    id: 'element-plus',
    name: 'Element Plus',
    shortName: 'Element Plus',
    vendor: 'Element',
    frameworks: ['vue'],
    packageName: 'element-plus',
    description: '生成 --el-color-primary 与 light/dark 阶梯覆盖样式。',
    badge: 'Vue 3 企业',
  },
  daisyui: {
    id: 'daisyui',
    name: 'DaisyUI v5',
    shortName: 'DaisyUI',
    vendor: 'DaisyUI',
    frameworks: ['react', 'vue', 'svelte', 'solid', 'agnostic'],
    packageName: 'daisyui@^5',
    description: '基于 Tailwind v4 @plugin "daisyui/theme" 的声明式主题插件。',
    badge: '纯 CSS 组件',
  },
  headless: {
    id: 'headless',
    name: 'Headless Primitives',
    shortName: 'Headless',
    vendor: 'Radix / Base UI / Ark UI',
    frameworks: ['react', 'vue', 'svelte', 'solid'],
    packageName: 'radix-ui / @base-ui/react / @ark-ui/react',
    description: '面向无头原语的语义令牌与 [data-state]/[data-paradigm] 交互契约。',
    badge: '高自由度',
  },
};

export interface FontOption<T extends string = string> {
  id: T;
  name: string;
  stack: string;
  category: 'sans' | 'serif' | 'mono' | 'cjk';
  description: string;
}

export const LATIN_FONTS: Record<LatinFontId, FontOption<LatinFontId>> = {
  inter: {
    id: 'inter',
    name: 'Inter',
    stack: "'Inter Variable', 'Inter'",
    category: 'sans',
    description: '现代高清晰度界面字体，屏幕小字号极具辨识度。',
  },
  geist: {
    id: 'geist',
    name: 'Geist',
    stack: "'Geist Variable', 'Geist'",
    category: 'sans',
    description: 'Vercel 工程美学无衬线体，几何规整利落。',
  },
  'plus-jakarta-sans': {
    id: 'plus-jakarta-sans',
    name: 'Plus Jakarta Sans',
    stack: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans'",
    category: 'sans',
    description: '柔和几何张力，适合消费产品、品牌展示与现代 SaaS。',
  },
  'ibm-plex-sans': {
    id: 'ibm-plex-sans',
    name: 'IBM Plex Sans',
    stack: "'IBM Plex Sans Variable', 'IBM Plex Sans'",
    category: 'sans',
    description: '精密工程与金融报表气息，与数字和中文体协调。',
  },
  newsreader: {
    id: 'newsreader',
    name: 'Newsreader',
    stack: "'Newsreader Variable', 'Newsreader', Georgia",
    category: 'serif',
    description: '人文衬线阅读字体，适合内容编辑与知识出版平台。',
  },
  system: {
    id: 'system',
    name: 'System UI',
    stack: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI'",
    category: 'sans',
    description: '零字体加载开销，直接跟随操作系统原生渲染。',
  },
};

export const CJK_FONTS: Record<CjkFontId, FontOption<CjkFontId>> = {
  pingfang: {
    id: 'pingfang',
    name: '苹方 / PingFang SC',
    stack: "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei'",
    category: 'cjk',
    description: 'macOS / iOS 默认高颜值中文黑体，Windows 自动回退雅黑。',
  },
  'noto-sans-sc': {
    id: 'noto-sans-sc',
    name: '思源黑体 / Noto Sans SC',
    stack: "'Noto Sans SC', 'Source Han Sans SC', 'PingFang SC', 'Microsoft YaHei'",
    category: 'cjk',
    description: '跨平台字重均衡的标准无衬线黑体，信息密度高。',
  },
  'source-han-sans': {
    id: 'source-han-sans',
    name: 'Source Han Sans',
    stack: "'Source Han Sans SC', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei'",
    category: 'cjk',
    description: 'Adobe 与 Google 联合打造的现代东亚屏显黑体。',
  },
  songti: {
    id: 'songti',
    name: '宋体 / 思源宋体',
    stack: "'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', 'SimSun', serif",
    category: 'cjk',
    description: '兼具书卷气与精致衬线对比，适合文档与长文阅读。',
  },
  system: {
    id: 'system',
    name: '系统默认中文',
    stack: "'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif",
    category: 'cjk',
    description: '遵循浏览器与系统默认中文字体回退链。',
  },
};

export const MONO_FONTS: Record<MonoFontId, FontOption<MonoFontId>> = {
  'jetbrains-mono': {
    id: 'jetbrains-mono',
    name: 'JetBrains Mono',
    stack: "'JetBrains Mono Variable', 'JetBrains Mono', monospace",
    category: 'mono',
    description: '高 x-height 开发者等宽体，代码与表格数字对齐清晰。',
  },
  'geist-mono': {
    id: 'geist-mono',
    name: 'Geist Mono',
    stack: "'Geist Mono', 'JetBrains Mono Variable', ui-monospace, monospace",
    category: 'mono',
    description: '极简瑞士风等宽字形，适合终端与令牌实验室。',
  },
  'fira-code': {
    id: 'fira-code',
    name: 'Fira Code',
    stack: "'Fira Code', 'JetBrains Mono Variable', ui-monospace, monospace",
    category: 'mono',
    description: '经典编程等宽体，兼容连字阅读体验。',
  },
  system: {
    id: 'system',
    name: 'UI Monospace',
    stack: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    category: 'mono',
    description: '操作系统原生等宽字体栈，零额外体积。',
  },
};

export interface BrandSwatch {
  id: string;
  name: string;
  hex: string;
  oklch: OklchColor;
}

function makeSwatch(id: string, name: string, hex: string): BrandSwatch {
  const raw = hexToOklch(hex);
  return {
    id,
    name,
    hex,
    oklch: {
      l: Math.round(raw.l * 1000) / 1000,
      c: Math.round(raw.c * 1000) / 1000,
      h: Math.round(raw.h * 10) / 10,
    },
  };
}

export const BRAND_SWATCHES: readonly BrandSwatch[] = [
  makeSwatch('obsidian', '玄石深墨', '#18181b'),
  makeSwatch('graphite', '石墨灰蓝', '#334155'),
  makeSwatch('navy', '商务深蓝', '#1e40af'),
  makeSwatch('indigo', '企业靛蓝', '#3748a8'),
  makeSwatch('steel-cyan', '冷钢青', '#155e75'),
  makeSwatch('pine', '松林深绿', '#166534'),
  makeSwatch('deep-teal', '深海松石', '#115e59'),
  makeSwatch('terracotta', '暖陶棕', '#8c4230'),
  makeSwatch('bronze', '古铜琥珀', '#92400e'),
  makeSwatch('smoked-plum', '烟熏梅紫', '#5b21b6'),
  makeSwatch('cobalt', '静谧钴蓝', '#2b5cb8'),
  makeSwatch('cerulean', '深海天青', '#1d6f96'),
  makeSwatch('celadon', '青瓷雅绿', '#2d6a56'),
  makeSwatch('olive', '橄榄深绿', '#4d6b2a'),
  makeSwatch('ochre', '赭石暖金', '#a16207'),
  makeSwatch('vermilion', '刊物朱砂', '#a8382b'),
  makeSwatch('berry', '浆果玫瑰', '#9f2c50'),
  makeSwatch('slate-violet', '雾蓝紫', '#4f4b9c'),
];

export interface IconLibraryMeta {
  id: IconLibraryId;
  name: string;
  packageName: string;
  style: string;
  description: string;
  sampleImport: string;
}

export const ICON_LIBRARIES: Record<IconLibraryId, IconLibraryMeta> = {
  lucide: {
    id: 'lucide',
    name: 'Lucide Icons',
    packageName: 'lucide-react',
    style: '均匀描边线性 (24px 基准)',
    description: '社区最普及的轻量化线性图标集，支持精细 strokeWidth 调节。',
    sampleImport: "import { Sparkles, Check, ArrowRight } from 'lucide-react';",
  },
  tabler: {
    id: 'tabler',
    name: 'Tabler Icons',
    packageName: '@tabler/icons-react',
    style: '精密工程风 (24px 网格)',
    description: '超 5000+ 覆盖管理后台与 B 端场景的像素级对齐图标。',
    sampleImport: "import { IconSparkles, IconCheck } from '@tabler/icons-react';",
  },
  phosphor: {
    id: 'phosphor',
    name: 'Phosphor Icons',
    packageName: '@phosphor-icons/react',
    style: '6 种字重变体 (Thin -> Duotone)',
    description: '具备双色调与多字重切换能力，适合情感化与设计工具产品。',
    sampleImport: "import { Sparkle, CheckCircle } from '@phosphor-icons/react';",
  },
  remix: {
    id: 'remix',
    name: 'Remix Icon',
    packageName: '@remixicon/react',
    style: '中立线性/面性双态',
    description: '由中文设计团队打造的平衡几何体系，与中文界面天然契合。',
    sampleImport: "import { RiSparklingLine, RiCheckLine } from '@remixicon/react';",
  },
  heroicons: {
    id: 'heroicons',
    name: 'Heroicons',
    packageName: '@heroicons/react',
    style: 'Tailwind 官方手绘风格',
    description: '提供 24px Outline 与 20px Solid 双套视觉规格。',
    sampleImport: "import { SparklesIcon, CheckIcon } from '@heroicons/react/24/outline';",
  },
};

export interface SurfaceParadigmMeta {
  id: SurfaceParadigm;
  name: string;
  englishName: string;
  description: string;
  recommendedFor: string;
}

export const SURFACE_PARADIGMS: Record<SurfaceParadigm, SurfaceParadigmMeta> = {
  bordered: {
    id: 'bordered',
    name: '精密线框',
    englishName: 'Bordered',
    description: '以 1px 清晰边框划分信息层级，阴影克制，结构感极强。',
    recommendedFor: '开发者工具、SaaS 控制台、精密工作台',
  },
  elevated: {
    id: 'elevated',
    name: '柔和浮层',
    englishName: 'Elevated',
    description: '弱化显式描边，通过多层扩散阴影建立空气感与空间层次。',
    recommendedFor: '现代仪表盘、消费级桌面应用、卡片流',
  },
  flat: {
    id: 'flat',
    name: '纯粹平面',
    englishName: 'Flat',
    description: '通过底色明暗与留白区分层级，零阴影负担，阅读极度纯粹。',
    recommendedFor: '文档阅读、内容发布、极简工具',
  },
  tinted: {
    id: 'tinted',
    name: '微染色板',
    englishName: 'Tinted',
    description: '画布与表面融入品牌微色相，营造柔和一致的品牌沉浸感。',
    recommendedFor: 'AI 产品、协作中台、创意工具',
  },
  glass: {
    id: 'glass',
    name: '磨砂玻璃',
    englishName: 'Glass',
    description: '半透明背景叠加 backdrop-filter 模糊与高光内描边。',
    recommendedFor: '空间计算、媒体控制台、浮层 HUD',
  },
  brutalist: {
    id: 'brutalist',
    name: '新粗野主义',
    englishName: 'Brutalist',
    description: '高对比粗边框、零模糊硬偏移投影与强冲击力色块。',
    recommendedFor: '先锋品牌、潮流营销、黑客松工具',
  },
};

export const BASE_DEFAULT_CONFIG: FormeConfig = {
  schemaVersion: 2,
  meta: {
    projectName: 'Forme Cloud',
    presetId: 'swiss-linear',
    ecosystem: 'tailwind-v4',
    framework: 'react',
  },
  color: {
    mode: 'light',
    darkStrategy: 'slate',
    primary: { l: 0.22, c: 0.008, h: 260 },
    harmony: 'monochrome',
    neutralTint: 'zinc',
    surfaceContrast: 'balanced',
    semanticStyle: 'soft',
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
    bodyLineHeight: 1.65,
    tabularNums: true,
    cjkOpticalSpacing: true,
  },
  surface: {
    paradigm: 'bordered',
    radius: 'md',
    cardRadiusMode: 'sync',
    borderWidth: 1,
    borderContrast: 'standard',
    elevation: 'subtle',
    focusRing: 'offset',
  },
  layout: {
    density: 'comfortable',
    spacingUnit: 4,
    shell: 'sidebar',
    sidebarWidth: 240,
    maxContentWidth: 1280,
    pagePadding: 'standard',
    cardPadding: 'balanced',
  },
  iconMotion: {
    iconLibrary: 'lucide',
    iconStroke: 1.75,
    iconSize: 16,
    motionProfile: 'snappy',
    activeScale: true,
    hoverLift: false,
    skeletonStyle: 'shimmer',
  },
  components: {
    buttonVariant: 'solid',
    inputVariant: 'outlined',
    labelPlacement: 'top',
    requiredIndicator: 'asterisk',
    validationTiming: 'blur',
    errorPlacement: 'inline',
    tabStyle: 'underline',
    tableZebra: false,
    tableVerticalBorder: false,
    tableStickyHeader: true,
    toastPosition: 'top-right',
    toastStyle: 'rich',
    modalBackdrop: 'dimmed',
    modalCloseOnBackdrop: true,
    emptyStateStyle: 'illustrated',
  },
  engineering: {
    wcagTarget: 'AA',
    respectReducedMotion: true,
    cssStrategy: 'tailwind-v4',
    tokenPrefix: 'fm',
  },
};

/** Sanitize a CSS custom property prefix into a safe lowercase kebab identifier. */
export function sanitizeTokenPrefix(prefix: string | undefined | null): string {
  if (typeof prefix !== 'string') return 'fm';
  const cleaned = prefix
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[^a-z]+/, '')
    .replace(/-+$/, '');
  return cleaned.length > 0 ? cleaned.slice(0, 24) : 'fm';
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pickEnum<T extends string | number>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function pickBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function pickString(value: unknown, fallback: string, maxLen = 80): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed.slice(0, maxLen) : fallback;
}

function pickOklch(value: unknown, fallback: OklchColor): OklchColor {
  if (!isPlainRecord(value)) return { ...fallback };
  const l =
    typeof value.l === 'number' && Number.isFinite(value.l)
      ? Math.round(clamp(value.l, 0.18, 0.92) * 1000) / 1000
      : fallback.l;
  const c =
    typeof value.c === 'number' && Number.isFinite(value.c)
      ? Math.round(clamp(value.c, 0, 0.36) * 1000) / 1000
      : fallback.c;
  const h =
    typeof value.h === 'number' && Number.isFinite(value.h)
      ? Math.round(normalizeHue(value.h) * 10) / 10
      : fallback.h;
  return { l, c, h };
}

const ECOSYSTEM_IDS = Object.keys(ECOSYSTEM_META) as EcosystemId[];
const LATIN_FONT_IDS = Object.keys(LATIN_FONTS) as LatinFontId[];
const CJK_FONT_IDS = Object.keys(CJK_FONTS) as CjkFontId[];
const MONO_FONT_IDS = Object.keys(MONO_FONTS) as MonoFontId[];
const ICON_LIB_IDS = Object.keys(ICON_LIBRARIES) as IconLibraryId[];
const PARADIGM_IDS = Object.keys(SURFACE_PARADIGMS) as SurfaceParadigm[];

/** Normalize any unknown or partial config input into a valid FormeConfig v2. */
export function normalizeConfig(
  raw: unknown,
  fallback: FormeConfig = BASE_DEFAULT_CONFIG,
): FormeConfig {
  const src = isPlainRecord(raw) ? raw : {};
  const meta = isPlainRecord(src.meta) ? src.meta : {};
  const color = isPlainRecord(src.color) ? src.color : {};
  const typography = isPlainRecord(src.typography) ? src.typography : {};
  const surface = isPlainRecord(src.surface) ? src.surface : {};
  const layout = isPlainRecord(src.layout) ? src.layout : {};
  const iconMotion = isPlainRecord(src.iconMotion) ? src.iconMotion : {};
  const components = isPlainRecord(src.components) ? src.components : {};
  const engineering = isPlainRecord(src.engineering) ? src.engineering : {};

  return {
    schemaVersion: 2,
    meta: {
      projectName: pickString(meta.projectName, fallback.meta.projectName, 64),
      presetId: pickString(meta.presetId, fallback.meta.presetId, 48),
      ecosystem: pickEnum(meta.ecosystem, ECOSYSTEM_IDS, fallback.meta.ecosystem),
      framework: pickEnum(
        meta.framework,
        ['react', 'vue', 'svelte', 'solid', 'agnostic'] as const,
        fallback.meta.framework,
      ),
    },
    color: {
      mode: pickEnum(color.mode, ['light', 'dark'] as const, fallback.color.mode),
      darkStrategy: pickEnum(
        color.darkStrategy,
        ['slate', 'tinted', 'oled', 'warm', 'midnight'] as const,
        fallback.color.darkStrategy,
      ),
      primary: pickOklch(color.primary, fallback.color.primary),
      harmony: pickEnum(
        color.harmony,
        [
          'monochrome',
          'analogous',
          'complementary',
          'split-complementary',
          'triadic',
        ] as const,
        fallback.color.harmony,
      ),
      neutralTint: pickEnum(
        color.neutralTint,
        [
          'pure',
          'slate',
          'zinc',
          'stone',
          'mauve',
          'brand-subtle',
          'brand-rich',
        ] as const,
        fallback.color.neutralTint,
      ),
      surfaceContrast: pickEnum(
        color.surfaceContrast,
        ['low', 'balanced', 'high'] as const,
        fallback.color.surfaceContrast,
      ),
      semanticStyle: pickEnum(
        color.semanticStyle,
        ['standard', 'vivid', 'soft', 'high-contrast'] as const,
        fallback.color.semanticStyle,
      ),
      chartPalette: pickEnum(
        color.chartPalette,
        ['brand-derived', 'enterprise', 'okabe-ito', 'editorial', 'telemetry'] as const,
        fallback.color.chartPalette,
      ),
    },
    typography: {
      latinFont: pickEnum(
        typography.latinFont,
        LATIN_FONT_IDS,
        fallback.typography.latinFont,
      ),
      cjkFont: pickEnum(typography.cjkFont, CJK_FONT_IDS, fallback.typography.cjkFont),
      monoFont: pickEnum(
        typography.monoFont,
        MONO_FONT_IDS,
        fallback.typography.monoFont,
      ),
      baseSize: pickEnum(
        typography.baseSize,
        [13, 14, 15, 16] as const,
        fallback.typography.baseSize,
      ),
      typeScale: pickEnum(
        typography.typeScale,
        [1.125, 1.2, 1.25, 1.333] as const,
        fallback.typography.typeScale,
      ),
      headingWeight: pickEnum(
        typography.headingWeight,
        [500, 600, 700, 800] as const,
        fallback.typography.headingWeight,
      ),
      headingTracking: pickEnum(
        typography.headingTracking,
        ['tight', 'normal', 'wide'] as const,
        fallback.typography.headingTracking,
      ),
      bodyLineHeight: pickEnum(
        typography.bodyLineHeight,
        [1.5, 1.65, 1.75] as const,
        fallback.typography.bodyLineHeight,
      ),
      tabularNums: pickBoolean(typography.tabularNums, fallback.typography.tabularNums),
      cjkOpticalSpacing: pickBoolean(
        typography.cjkOpticalSpacing,
        fallback.typography.cjkOpticalSpacing,
      ),
    },
    surface: {
      paradigm: pickEnum(surface.paradigm, PARADIGM_IDS, fallback.surface.paradigm),
      radius: pickEnum(
        surface.radius,
        ['none', 'xs', 'sm', 'md', 'lg', 'xl', 'pill'] as const,
        fallback.surface.radius,
      ),
      cardRadiusMode: pickEnum(
        surface.cardRadiusMode,
        ['sync', 'larger', 'sharp'] as const,
        fallback.surface.cardRadiusMode,
      ),
      borderWidth: pickEnum(
        surface.borderWidth,
        [0, 1, 1.5, 2] as const,
        fallback.surface.borderWidth,
      ),
      borderContrast: pickEnum(
        surface.borderContrast,
        ['subtle', 'standard', 'strong'] as const,
        fallback.surface.borderContrast,
      ),
      elevation: pickEnum(
        surface.elevation,
        ['none', 'subtle', 'balanced', 'deep', 'colored', 'hard'] as const,
        fallback.surface.elevation,
      ),
      focusRing: pickEnum(
        surface.focusRing,
        ['offset', 'glow', 'double'] as const,
        fallback.surface.focusRing,
      ),
    },
    layout: {
      density: pickEnum(
        layout.density,
        ['compact', 'comfortable', 'spacious'] as const,
        fallback.layout.density,
      ),
      spacingUnit: pickEnum(
        layout.spacingUnit,
        [3, 4, 5] as const,
        fallback.layout.spacingUnit,
      ),
      shell: pickEnum(
        layout.shell,
        ['sidebar', 'topnav', 'hybrid', 'rail', 'centered'] as const,
        fallback.layout.shell,
      ),
      sidebarWidth: pickEnum(
        layout.sidebarWidth,
        [220, 240, 260, 280] as const,
        fallback.layout.sidebarWidth,
      ),
      maxContentWidth: pickEnum(
        layout.maxContentWidth,
        [1024, 1200, 1280, 1440, 'fluid'] as const,
        fallback.layout.maxContentWidth,
      ),
      pagePadding: pickEnum(
        layout.pagePadding,
        ['compact', 'standard', 'generous'] as const,
        fallback.layout.pagePadding,
      ),
      cardPadding: pickEnum(
        layout.cardPadding,
        ['compact', 'balanced', 'airy'] as const,
        fallback.layout.cardPadding,
      ),
    },
    iconMotion: {
      iconLibrary: pickEnum(
        iconMotion.iconLibrary,
        ICON_LIB_IDS,
        fallback.iconMotion.iconLibrary,
      ),
      iconStroke: pickEnum(
        iconMotion.iconStroke,
        [1.25, 1.5, 1.75, 2] as const,
        fallback.iconMotion.iconStroke,
      ),
      iconSize: pickEnum(
        iconMotion.iconSize,
        [14, 16, 18, 20] as const,
        fallback.iconMotion.iconSize,
      ),
      motionProfile: pickEnum(
        iconMotion.motionProfile,
        ['snappy', 'smooth', 'spring', 'calm', 'none'] as const,
        fallback.iconMotion.motionProfile,
      ),
      activeScale: pickBoolean(
        iconMotion.activeScale,
        fallback.iconMotion.activeScale,
      ),
      hoverLift: pickBoolean(iconMotion.hoverLift, fallback.iconMotion.hoverLift),
      skeletonStyle: pickEnum(
        iconMotion.skeletonStyle,
        ['pulse', 'shimmer', 'static'] as const,
        fallback.iconMotion.skeletonStyle,
      ),
    },
    components: {
      buttonVariant: pickEnum(
        components.buttonVariant,
        ['solid', 'soft', 'gradient', 'outline', 'shadowed'] as const,
        fallback.components.buttonVariant,
      ),
      inputVariant: pickEnum(
        components.inputVariant,
        ['outlined', 'filled', 'underlined'] as const,
        fallback.components.inputVariant,
      ),
      labelPlacement: pickEnum(
        components.labelPlacement,
        ['top', 'left'] as const,
        fallback.components.labelPlacement,
      ),
      requiredIndicator: pickEnum(
        components.requiredIndicator,
        ['asterisk', 'optional-tag', 'dot'] as const,
        fallback.components.requiredIndicator,
      ),
      validationTiming: pickEnum(
        components.validationTiming,
        ['blur', 'submit', 'change'] as const,
        fallback.components.validationTiming,
      ),
      errorPlacement: pickEnum(
        components.errorPlacement,
        ['inline', 'tooltip', 'summary'] as const,
        fallback.components.errorPlacement,
      ),
      tabStyle: pickEnum(
        components.tabStyle,
        ['underline', 'pill', 'card', 'ghost'] as const,
        fallback.components.tabStyle,
      ),
      tableZebra: pickBoolean(
        components.tableZebra,
        fallback.components.tableZebra,
      ),
      tableVerticalBorder: pickBoolean(
        components.tableVerticalBorder,
        fallback.components.tableVerticalBorder,
      ),
      tableStickyHeader: pickBoolean(
        components.tableStickyHeader,
        fallback.components.tableStickyHeader,
      ),
      toastPosition: pickEnum(
        components.toastPosition,
        ['top-right', 'top-center', 'bottom-right', 'bottom-center'] as const,
        fallback.components.toastPosition,
      ),
      toastStyle: pickEnum(
        components.toastStyle,
        ['rich', 'neutral', 'accent-bar'] as const,
        fallback.components.toastStyle,
      ),
      modalBackdrop: pickEnum(
        components.modalBackdrop,
        ['dimmed', 'blurred', 'light'] as const,
        fallback.components.modalBackdrop,
      ),
      modalCloseOnBackdrop: pickBoolean(
        components.modalCloseOnBackdrop,
        fallback.components.modalCloseOnBackdrop,
      ),
      emptyStateStyle: pickEnum(
        components.emptyStateStyle,
        ['illustrated', 'minimal', 'action-card'] as const,
        fallback.components.emptyStateStyle,
      ),
    },
    engineering: {
      wcagTarget: pickEnum(
        engineering.wcagTarget,
        ['AA', 'AAA'] as const,
        fallback.engineering.wcagTarget,
      ),
      respectReducedMotion: pickBoolean(
        engineering.respectReducedMotion,
        fallback.engineering.respectReducedMotion,
      ),
      cssStrategy: pickEnum(
        engineering.cssStrategy,
        ['css-vars', 'tailwind-v4', 'css-modules', 'unocss'] as const,
        fallback.engineering.cssStrategy,
      ),
      tokenPrefix: sanitizeTokenPrefix(
        typeof engineering.tokenPrefix === 'string'
          ? engineering.tokenPrefix
          : fallback.engineering.tokenPrefix,
      ),
    },
  };
}

/** Merge a deep partial patch onto an existing FormeConfig and normalize it. */
export function mergeConfig(
  current: FormeConfig,
  patch: DeepPartialFormeConfig,
): FormeConfig {
  return normalizeConfig(
    {
      schemaVersion: 2,
      meta: { ...current.meta, ...patch.meta },
      color: { ...current.color, ...patch.color },
      typography: { ...current.typography, ...patch.typography },
      surface: { ...current.surface, ...patch.surface },
      layout: { ...current.layout, ...patch.layout },
      iconMotion: { ...current.iconMotion, ...patch.iconMotion },
      components: { ...current.components, ...patch.components },
      engineering: { ...current.engineering, ...patch.engineering },
    },
    current,
  );
}
