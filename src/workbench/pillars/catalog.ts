import type { InspectorPillar } from '@/store/useFormeStore';

export interface PillarMeta {
  id: InspectorPillar;
  label: string;
  shortLabel: string;
  englishLabel: string;
  description: string;
}

export const PILLAR_LIST: readonly PillarMeta[] = [
  {
    id: 'presets',
    label: '范式与生态',
    shortLabel: '生态',
    englishLabel: 'Presets & Stack',
    description: '选择基底预设、目标前端框架、CSS 策略与无障碍目标等级。',
  },
  {
    id: 'color',
    label: '色彩引擎',
    shortLabel: '色彩',
    englishLabel: 'OKLCH Color',
    description: '基于感知均匀的 OKLCH 色域构建双模式 12 阶色板与图表序列。',
  },
  {
    id: 'typography',
    label: '中英排版',
    shortLabel: '排版',
    englishLabel: 'Typography & CJK',
    description: '协调西文字体、中文字体回退链、字号阶梯与等宽数字对齐。',
  },
  {
    id: 'surface',
    label: '材质几何',
    shortLabel: '材质',
    englishLabel: 'Surface & Shape',
    description: '定义表面范式、圆角系统、描边对比度、立体阴影与聚焦环风格。',
  },
  {
    id: 'layout',
    label: '空间布局',
    shortLabel: '布局',
    englishLabel: 'Layout & Density',
    description: '控制密度缩放系数、栅格基准单位、应用壳层结构与留白比例。',
  },
  {
    id: 'iconMotion',
    label: '图标动效',
    shortLabel: '动效',
    englishLabel: 'Icons & Motion',
    description: '设定图标体系、线宽尺度、物理动效曲线、微交互反馈与骨架屏。',
  },
  {
    id: 'components',
    label: '组件规范',
    shortLabel: '组件',
    englishLabel: 'Component Specs',
    description: '统一按钮变体、表单校验时机、表格增强、Toast 与空状态规范。',
  },
];

export interface SearchableSetting {
  id: string;
  pillar: InspectorPillar;
  label: string;
  english: string;
  keywords: string;
}

export const SEARCHABLE_SETTINGS: readonly SearchableSetting[] = [
  // Presets & Engineering
  {
    id: 'meta.presetId',
    pillar: 'presets',
    label: '设计系统基底预设',
    english: 'Preset Theme',
    keywords: '预设 主题 风格 linear enterprise brutalist glass cjk fintech 基底',
  },
  {
    id: 'meta.projectName',
    pillar: 'presets',
    label: '项目名称',
    english: 'Project Name',
    keywords: '项目 名称 标题 slug 导出 模板',
  },
  {
    id: 'meta.ecosystem',
    pillar: 'presets',
    label: '目标组件生态',
    english: 'Target Ecosystem',
    keywords: '生态 组件库 tailwind shadcn antd arco semi tdesign mantine naive element daisyui headless',
  },
  {
    id: 'meta.framework',
    pillar: 'presets',
    label: '目标前端框架',
    english: 'Framework',
    keywords: '框架 react vue svelte solid agnostic',
  },
  {
    id: 'engineering.cssStrategy',
    pillar: 'presets',
    label: '样式输出策略',
    english: 'CSS Strategy',
    keywords: 'css strategy tailwind css-vars modules unocss 策略',
  },
  {
    id: 'engineering.tokenPrefix',
    pillar: 'presets',
    label: 'CSS 变量前缀',
    english: 'Token Prefix',
    keywords: '前缀 prefix css var 变量名 fm',
  },
  {
    id: 'engineering.wcagTarget',
    pillar: 'presets',
    label: 'WCAG 无障碍目标',
    english: 'WCAG Target',
    keywords: '无障碍 对比度 wcag aa aaa 审计 合规',
  },

  // Color
  {
    id: 'color.mode',
    pillar: 'color',
    label: '预览明暗模式',
    english: 'Color Mode',
    keywords: '明暗 亮色 暗色 深色 浅色 light dark mode',
  },
  {
    id: 'color.darkStrategy',
    pillar: 'color',
    label: '暗色背景策略',
    english: 'Dark Strategy',
    keywords: '暗色 策略 slate tinted oled warm midnight 纯黑 午夜蓝',
  },
  {
    id: 'color.primary',
    pillar: 'color',
    label: '品牌主色 (OKLCH)',
    english: 'Primary Color OKLCH',
    keywords: '主色 品牌色 hex oklch 色相 彩度 明度 swatch hue chroma lightness',
  },
  {
    id: 'color.harmony',
    pillar: 'color',
    label: '辅色和声规则',
    english: 'Color Harmony',
    keywords: '和声 辅色 monochrome analogous complementary split triadic 配色',
  },
  {
    id: 'color.neutralTint',
    pillar: 'color',
    label: '中性灰倾向',
    english: 'Neutral Tint',
    keywords: '中性灰 灰阶 pure slate zinc stone mauve brand tint 背景灰',
  },
  {
    id: 'color.surfaceContrast',
    pillar: 'color',
    label: '表面层次对比度',
    english: 'Surface Contrast',
    keywords: '表面 对比度 low balanced high 层级 画布',
  },
  {
    id: 'color.semanticStyle',
    pillar: 'color',
    label: '功能状态色风格',
    english: 'Semantic Style',
    keywords: '语义色 功能色 success warning danger info standard vivid soft high-contrast',
  },
  {
    id: 'color.chartPalette',
    pillar: 'color',
    label: '数据可视化色板',
    english: 'Chart Palette',
    keywords: '图表 可视化 色板 chart okabe-ito enterprise editorial telemetry 色盲友好',
  },

  // Typography
  {
    id: 'typography.latinFont',
    pillar: 'typography',
    label: '西文 / 英文数字字体',
    english: 'Latin Font',
    keywords: '西文 英文 字体 inter geist jakarta ibm newsreader system serif',
  },
  {
    id: 'typography.cjkFont',
    pillar: 'typography',
    label: '中文正文字体栈',
    english: 'CJK Font',
    keywords: '中文 字体 苹方 pingfang 思源黑体 noto source han 宋体 songti',
  },
  {
    id: 'typography.monoFont',
    pillar: 'typography',
    label: '等宽代码字体',
    english: 'Mono Font',
    keywords: '等宽 代码 字体 jetbrains geist fira monospace',
  },
  {
    id: 'typography.baseSize',
    pillar: 'typography',
    label: '基准正文字号',
    english: 'Base Font Size',
    keywords: '字号 大小 13 14 15 16 px font size',
  },
  {
    id: 'typography.typeScale',
    pillar: 'typography',
    label: '字阶比例尺',
    english: 'Type Scale Ratio',
    keywords: '比例 缩放 字阶 scale ratio 1.125 1.2 1.25 1.333',
  },
  {
    id: 'typography.headingWeight',
    pillar: 'typography',
    label: '标题字重',
    english: 'Heading Weight',
    keywords: '标题 字重 weight 500 600 700 800 bold',
  },
  {
    id: 'typography.headingTracking',
    pillar: 'typography',
    label: '标题字距',
    english: 'Heading Tracking',
    keywords: '字距 间距 tracking letter-spacing tight normal wide',
  },
  {
    id: 'typography.bodyLineHeight',
    pillar: 'typography',
    label: '正文行高',
    english: 'Body Line Height',
    keywords: '行高 line height 1.5 1.65 1.75 阅读',
  },
  {
    id: 'typography.tabularNums',
    pillar: 'typography',
    label: '等宽数字对齐',
    english: 'Tabular Nums',
    keywords: '等宽数字 tabular-nums kpi 财务 表格 数字对齐',
  },
  {
    id: 'typography.cjkOpticalSpacing',
    pillar: 'typography',
    label: '中英混排光学优化',
    english: 'CJK Optical Spacing',
    keywords: '中英混排 光学 标点 避头尾 cjk optical spacing line-break',
  },

  // Surface
  {
    id: 'surface.paradigm',
    pillar: 'surface',
    label: '表面材质范式',
    english: 'Surface Paradigm',
    keywords: '材质 范式 bordered elevated flat tinted glass brutalist 线框 浮层 玻璃 粗野',
  },
  {
    id: 'surface.radius',
    pillar: 'surface',
    label: '全局圆角基准',
    english: 'Border Radius',
    keywords: '圆角 radius none xs sm md lg xl pill 胶囊',
  },
  {
    id: 'surface.cardRadiusMode',
    pillar: 'surface',
    label: '卡片圆角联动模式',
    english: 'Card Radius Mode',
    keywords: '卡片 圆角 sync larger sharp 联动',
  },
  {
    id: 'surface.borderWidth',
    pillar: 'surface',
    label: '边框线宽',
    english: 'Border Width',
    keywords: '边框 线宽 border width 0 1 1.5 2 px',
  },
  {
    id: 'surface.borderContrast',
    pillar: 'surface',
    label: '边框对比强度',
    english: 'Border Contrast',
    keywords: '边框 对比度 subtle standard strong 分割线',
  },
  {
    id: 'surface.elevation',
    pillar: 'surface',
    label: '投影层次强度',
    english: 'Elevation Shadows',
    keywords: '阴影 投影 elevation shadow none subtle balanced deep colored hard',
  },
  {
    id: 'surface.focusRing',
    pillar: 'surface',
    label: '键盘聚焦环风格',
    english: 'Focus Ring Style',
    keywords: '聚焦环 focus ring offset glow double 键盘 可访问性',
  },

  // Layout
  {
    id: 'layout.density',
    pillar: 'layout',
    label: '全局空间密度',
    english: 'Density',
    keywords: '密度 紧凑 宽松 density compact comfortable spacious',
  },
  {
    id: 'layout.spacingUnit',
    pillar: 'layout',
    label: '原子间距基准单位',
    english: 'Spacing Unit',
    keywords: '间距 基准 unit 3 4 5 px 栅格',
  },
  {
    id: 'layout.shell',
    pillar: 'layout',
    label: '应用壳层结构',
    english: 'App Shell Layout',
    keywords: '布局 壳层 导航 shell sidebar topnav hybrid rail centered 侧边栏 顶栏',
  },
  {
    id: 'layout.sidebarWidth',
    pillar: 'layout',
    label: '侧边栏宽度',
    english: 'Sidebar Width',
    keywords: '侧边栏 宽度 sidebar width 220 240 260 280',
  },
  {
    id: 'layout.maxContentWidth',
    pillar: 'layout',
    label: '内容区最大宽度',
    english: 'Max Content Width',
    keywords: '最大宽度 容器 max-width 1024 1200 1280 1440 fluid',
  },
  {
    id: 'layout.pagePadding',
    pillar: 'layout',
    label: '页面外边距规格',
    english: 'Page Padding',
    keywords: '页面 内边距 留白 page padding compact standard generous',
  },
  {
    id: 'layout.cardPadding',
    pillar: 'layout',
    label: '卡片内边距规格',
    english: 'Card Padding',
    keywords: '卡片 内边距 card padding compact balanced airy',
  },

  // Icon & Motion
  {
    id: 'iconMotion.iconLibrary',
    pillar: 'iconMotion',
    label: '推荐图标库体系',
    english: 'Icon Library',
    keywords: '图标 图标库 lucide tabler phosphor remix heroicons',
  },
  {
    id: 'iconMotion.iconStroke',
    pillar: 'iconMotion',
    label: '图标描边粗细',
    english: 'Icon Stroke',
    keywords: '图标 描边 线宽 stroke 1.25 1.5 1.75 2',
  },
  {
    id: 'iconMotion.iconSize',
    pillar: 'iconMotion',
    label: '默认图标尺寸',
    english: 'Icon Size',
    keywords: '图标 尺寸 大小 size 14 16 18 20',
  },
  {
    id: 'iconMotion.motionProfile',
    pillar: 'iconMotion',
    label: '动效曲线特征',
    english: 'Motion Profile',
    keywords: '动效 动画 曲线 motion snappy smooth spring calm none 无动画',
  },
  {
    id: 'iconMotion.activeScale',
    pillar: 'iconMotion',
    label: '按压微缩反馈',
    english: 'Active Scale',
    keywords: '按压 微缩 点击 active scale 反馈',
  },
  {
    id: 'iconMotion.hoverLift',
    pillar: 'iconMotion',
    label: '悬浮上浮反馈',
    english: 'Hover Lift',
    keywords: '悬浮 上移 hover lift 卡片微交互',
  },
  {
    id: 'engineering.respectReducedMotion',
    pillar: 'iconMotion',
    label: '遵循减弱动态偏好',
    english: 'Respect Reduced Motion',
    keywords: '减弱动效 prefers-reduced-motion 无障碍 动画回退',
  },
  {
    id: 'iconMotion.skeletonStyle',
    pillar: 'iconMotion',
    label: '骨架屏加载风格',
    english: 'Skeleton Style',
    keywords: '骨架屏 加载 skeleton pulse shimmer static',
  },

  // Components
  {
    id: 'components.buttonVariant',
    pillar: 'components',
    label: '主按钮默认变体',
    english: 'Button Variant',
    keywords: '按钮 变体 button solid soft gradient outline shadowed',
  },
  {
    id: 'components.inputVariant',
    pillar: 'components',
    label: '输入框视觉样式',
    english: 'Input Variant',
    keywords: '输入框 表单 input outlined filled underlined',
  },
  {
    id: 'components.labelPlacement',
    pillar: 'components',
    label: '表单标签布局',
    english: 'Label Placement',
    keywords: '标签 位置 label placement top left 表单',
  },
  {
    id: 'components.requiredIndicator',
    pillar: 'components',
    label: '必填字段标识',
    english: 'Required Indicator',
    keywords: '必填 标识 星号 required asterisk optional dot',
  },
  {
    id: 'components.validationTiming',
    pillar: 'components',
    label: '表单校验时机',
    english: 'Validation Timing',
    keywords: '校验 验证 时机 validation blur submit change',
  },
  {
    id: 'components.errorPlacement',
    pillar: 'components',
    label: '错误提示呈现方式',
    english: 'Error Placement',
    keywords: '错误 提示 error placement inline tooltip summary',
  },
  {
    id: 'components.tabStyle',
    pillar: 'components',
    label: '选项卡样式',
    english: 'Tab Style',
    keywords: '选项卡 tabs underline pill card ghost',
  },
  {
    id: 'components.tableZebra',
    pillar: 'components',
    label: '表格斑马条纹',
    english: 'Table Zebra',
    keywords: '表格 斑马纹 zebra table',
  },
  {
    id: 'components.tableVerticalBorder',
    pillar: 'components',
    label: '表格垂直列分割线',
    english: 'Table Vertical Border',
    keywords: '表格 竖线 边框 vertical border table',
  },
  {
    id: 'components.tableStickyHeader',
    pillar: 'components',
    label: '表格吸顶表头',
    english: 'Table Sticky Header',
    keywords: '表格 吸顶 固定表头 sticky header table',
  },
  {
    id: 'components.toastPosition',
    pillar: 'components',
    label: 'Toast 通知位置',
    english: 'Toast Position',
    keywords: '通知 toast position top-right top-center bottom-right bottom-center',
  },
  {
    id: 'components.toastStyle',
    pillar: 'components',
    label: 'Toast 通知样式',
    english: 'Toast Style',
    keywords: '通知 toast style rich neutral accent-bar',
  },
  {
    id: 'components.modalBackdrop',
    pillar: 'components',
    label: '弹窗遮罩风格',
    english: 'Modal Backdrop',
    keywords: '弹窗 模态框 遮罩 modal backdrop dimmed blurred light',
  },
  {
    id: 'components.modalCloseOnBackdrop',
    pillar: 'components',
    label: '点击遮罩关闭弹窗',
    english: 'Close Modal on Backdrop',
    keywords: '弹窗 点击遮罩 关闭 backdrop close',
  },
  {
    id: 'components.emptyStateStyle',
    pillar: 'components',
    label: '空状态呈现模式',
    english: 'Empty State Style',
    keywords: '空状态 empty state illustrated minimal action-card',
  },
];

export function matchSearchQuery(item: SearchableSetting, query: string): boolean {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return false;
  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const haystack = `${item.label} ${item.english} ${item.keywords} ${item.id}`.toLowerCase();
  return tokens.every((token) => haystack.includes(token));
}
