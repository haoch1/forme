/**
 * Generates comprehensive Chinese DESIGN_SYSTEM.md and AI Coding Assistant Brief.
 */

import {
  auditThemeContrast,
  type ContrastAuditReport,
} from '../color/contrast';
import { formatOklch } from '../color/oklch';
import {
  CJK_FONTS,
  ECOSYSTEM_META,
  ICON_LIBRARIES,
  LATIN_FONTS,
  MONO_FONTS,
  SURFACE_PARADIGMS,
  sanitizeTokenPrefix,
  type FormeConfig,
} from '../schema/config';
import type { ResolvedDesignSystem } from '../tokens/resolver';

/** Export a comprehensive Chinese DESIGN_SYSTEM.md specification & AI brief. */
export function exportDesignSpecMarkdown(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
  audit: ContrastAuditReport = auditThemeContrast(
    resolved,
    config.engineering.wcagTarget,
  ),
): string {
  const prefix = sanitizeTokenPrefix(config.engineering.tokenPrefix);
  const eco = ECOSYSTEM_META[config.meta.ecosystem];
  const paradigm = SURFACE_PARADIGMS[config.surface.paradigm];
  const latin = LATIN_FONTS[config.typography.latinFont];
  const cjk = CJK_FONTS[config.typography.cjkFont];
  const mono = MONO_FONTS[config.typography.monoFont];
  const iconMeta = ICON_LIBRARIES[config.iconMotion.iconLibrary];

  const l = resolved.light.semantic;
  const d = resolved.dark.semantic;

  const auditRows = audit.pairs
    .filter((pair) => pair.mode === config.color.mode)
    .map(
      (pair) =>
        `| ${pair.label} | \`${pair.fg}\` | \`${pair.bg}\` | ${pair.wcagRatio.toFixed(2)}:1 (${pair.wcagRating}) | Lc ${pair.apcaLc.toFixed(1)} | ${pair.passed ? '通过' : '需关注'} |`,
    )
    .join('\n');

  const rampRows = (
    Object.entries(resolved.typography.ramp) as Array<
      [string, { fontSize: number; lineHeight: number; letterSpacing: string }]
    >
  )
    .map(
      ([step, spec]) =>
        `| \`${step}\` | ${spec.fontSize}px | ${spec.lineHeight} | \`${spec.letterSpacing}\` | \`--${prefix}-text-${step}\` |`,
    )
    .join('\n');

  return `# ${config.meta.projectName} — 设计系统架构规范 (DESIGN_SYSTEM.md)

> 由 **Forme v2** 编译生成 | 预设基底：\`${config.meta.presetId}\` | 目标生态：**${eco.name}** (${config.meta.framework}) | 令牌前缀：\`--${prefix}-*\`

---

## 1. 核心架构定位 (System Overview)

- **目标组件生态**：${eco.name} (\`${eco.packageName}\`)
- **前端框架**：\`${config.meta.framework}\`
- **默认明暗模式**：\`${config.color.mode}\`（暗色策略：\`${config.color.darkStrategy}\`）
- **表面材质范式**：**${paradigm.name} (${paradigm.englishName})** — ${paradigm.description}
- **无障碍合规模板**：WCAG 2.1 **${config.engineering.wcagTarget}**（双模式审计综合评分：**${audit.score} / 100**，通过 **${audit.passedCount} / ${audit.totalCount}** 项）

---

## 2. OKLCH 色彩体系与双模式语义令牌

- **主品牌种子 (OKLCH)**：\`${formatOklch(resolved.primarySeed)}\`（和声模式：\`${config.color.harmony}\`）
- **辅品牌衍生 (OKLCH)**：\`${formatOklch(resolved.secondarySeed)}\`
- **中性色倾向**：\`${config.color.neutralTint}\` | **表面对比**：\`${config.color.surfaceContrast}\` | **功能色风格**：\`${config.color.semanticStyle}\`

| 语义角色 | CSS 变量 | 亮色值 (Light) | 暗色值 (Dark) | 用途说明 |
| :--- | :--- | :--- | :--- | :--- |
| 画布背景 | \`--${prefix}-canvas\` | \`${l.canvas}\` | \`${d.canvas}\` | 应用最底层画布 |
| 卡片表面 | \`--${prefix}-surface\` | \`${l.surface}\` | \`${d.surface}\` | 卡片、面板与表单容器 |
| 柔和底色 | \`--${prefix}-subtle\` | \`${l.subtle}\` | \`${d.subtle}\` | 次级容器与表头底色 |
| 主文字 | \`--${prefix}-fg\` | \`${l.fg}\` | \`${d.fg}\` | 标题与核心正文 |
| 次级文字 | \`--${prefix}-fg-muted\` | \`${l.fgMuted}\` | \`${d.fgMuted}\` | 辅助说明与标签 |
| 默认边框 | \`--${prefix}-border\` | \`${l.border}\` | \`${d.border}\` | 卡片与分割线 |
| 品牌主色 | \`--${prefix}-primary\` | \`${l.primary}\` | \`${d.primary}\` | 核心 CTA 与激活状态 |
| 主色文字 | \`--${prefix}-primary-fg\` | \`${l.primaryFg}\` | \`${d.primaryFg}\` | 实心主按钮文字 |
| 品牌柔和 | \`--${prefix}-primary-soft\` | \`${l.primarySoft}\` | \`${d.primarySoft}\` | 徽章与选中态底色 |
| 辅色 | \`--${prefix}-secondary\` | \`${l.secondary}\` | \`${d.secondary}\` | 次要强调与图表搭配 |
| 成功 / 警告 / 危险 / 信息 | \`--${prefix}-success / warning / danger / info\` | \`${l.success.solid}\` / \`${l.warning.solid}\` / \`${l.danger.solid}\` / \`${l.info.solid}\` | \`${d.success.solid}\` / \`${d.warning.solid}\` / \`${d.danger.solid}\` / \`${d.info.solid}\` | 状态提示与反馈 |

### 数据可视化色板 (\`${config.color.chartPalette}\`)
- 亮色序列：${l.chart.map((c) => `\`${c}\``).join(' · ')}
- 暗色序列：${d.chart.map((c) => `\`${c}\``).join(' · ')}

---

## 3. WCAG 2.1 + APCA 无障碍审计明细（当前模式：${config.color.mode}）

| 检查项 | 前景色 | 背景色 | WCAG 2.1 | APCA Lc | 状态 |
| :--- | :--- | :--- | :--- | :--- | :--- |
${auditRows}

---

## 4. 中英混排排版规范 (Typography & CJK Discipline)

- **西文字体**：${latin.name}（\`${latin.stack}\`）
- **中文字体**：${cjk.name}（\`${cjk.stack}\`）
- **等宽字体**：${mono.name}（\`${mono.stack}\`）
- **基准字号 / 缩放比**：\`${config.typography.baseSize}px\` / \`${config.typography.typeScale}\`
- **正文行高 / 标题字重**：\`${config.typography.bodyLineHeight}\` / \`${config.typography.headingWeight}\`（字距：\`${config.typography.headingTracking}\`）
- **数字等宽对齐 (\`tabular-nums\`)**：${config.typography.tabularNums ? `强制开启（所有 KPI、金额与表格数值使用 \`.${prefix}-tabular\`）` : '默认关闭'}
- **中文混排光学优化**：${config.typography.cjkOpticalSpacing ? '开启（启用 `line-break: strict` 与标点避头尾）' : '标准'}

| 阶梯 | 字号 | 行高 | 字距 | 变量名 |
| :--- | :--- | :--- | :--- | :--- |
${rampRows}

---

## 5. 表面材质、圆角、空间栅格与图标动效

- **圆角契约**：控件 \`${resolved.radii.control}px\` | 卡片 \`${resolved.radii.card}px\`（模式：\`${config.surface.cardRadiusMode}\`） | 徽章 \`${resolved.radii.badge}px\`
- **边框与阴影**：线宽 \`${config.surface.borderWidth}px\`（对比度 \`${config.surface.borderContrast}\`） | 阴影强度 \`${config.surface.elevation}\` | 聚焦环 \`${config.surface.focusRing}\`
- **布局密度**：\`${config.layout.density}\`（基准单位 \`${resolved.spacing.unit}px\` | 页面留白 \`${resolved.spacing.pagePaddingPx}px\` | 卡片内边距 \`${resolved.spacing.cardPaddingPx}px\`）
- **应用壳层**：\`${config.layout.shell}\`（侧边栏宽度 \`${resolved.spacing.sidebarWidthPx}px\` | 内容最大宽度 \`${resolved.spacing.maxContentWidth}\`）
- **控件高度**：\`sm: ${resolved.spacing.controlHeight.sm}px\` · \`md: ${resolved.spacing.controlHeight.md}px\` · \`lg: ${resolved.spacing.controlHeight.lg}px\`
- **图标体系**：${iconMeta.name}（\`${iconMeta.packageName}\`），默认尺寸 \`${resolved.icon.size}px\`，描边 \`${resolved.icon.stroke}\`
- **动效特征**：\`${config.iconMotion.motionProfile}\`（fast \`${resolved.motion.fastMs}ms\` / base \`${resolved.motion.baseMs}ms\`），点击微缩 \`${config.iconMotion.activeScale ? '开启' : '关闭'}\`，悬浮上移 \`${config.iconMotion.hoverLift ? '开启' : '关闭'}\`，骨架屏 \`${config.iconMotion.skeletonStyle}\`

---

## 6. 组件与表单交互规范

| 组件维度 | 选定规范 | 说明 |
| :--- | :--- | :--- |
| 主按钮变体 | \`${config.components.buttonVariant}\` | 统一所有主要操作按钮质感 |
| 输入框风格 | \`${config.components.inputVariant}\` | 表单控件基础视觉载体 |
| 标签位置 / 必填标识 | \`${config.components.labelPlacement}\` / \`${config.components.requiredIndicator}\` | 保证整站表单扫描节奏一致 |
| 校验时机 / 错误展示 | \`${config.components.validationTiming}\` / \`${config.components.errorPlacement}\` | 控制用户输入反馈打断频率 |
| 选项卡风格 | \`${config.components.tabStyle}\` | 导航与局部视图切换 |
| 表格增强 | 斑马纹 \`${config.components.tableZebra}\` · 竖线 \`${config.components.tableVerticalBorder}\` · 吸顶 \`${config.components.tableStickyHeader}\` | 适配信息密度 |
| Toast 通知 | 位置 \`${config.components.toastPosition}\` · 样式 \`${config.components.toastStyle}\` | 全局反馈一致性 |
| Modal 遮罩与空状态 | 遮罩 \`${config.components.modalBackdrop}\` · 空状态 \`${config.components.emptyStateStyle}\` | 统一弹窗和无数据引导 |

---

## 7. AI 编程助手协作指令 (AI Assistant Coding Brief)

> 可将本段直接放入仓库根目录 \`AGENTS.md\`、\`.cursorrules\` 或系统提示词中，约束 AI 严格遵循设计系统：

1. **严禁硬编码颜色与圆角**：所有新建组件必须引用 \`var(--${prefix}-*)\` 语义变量或对应 \`${eco.name}\` 主题令牌，不得手写 \`#ffffff\`、\`#3b82f6\` 等裸 Hex 色值。
2. **强制遵循明暗双态**：使用 \`--${prefix}-canvas\`、\`--${prefix}-surface\`、\`--${prefix}-fg\`、\`--${prefix}-border\` 自动响应 \`[data-theme="dark"]\` / \`.dark\`，禁止写死亮色背景或黑字。
3. **严格对齐中英混排与数字规范**：所有数据指标、表格金额与时间戳必须挂载 \`tabular-nums\`（\`.${prefix}-tabular\`）；中文段落遵循 \`${config.typography.bodyLineHeight}\` 行高。
4. **保持表面与表单协议一致**：卡片遵循 **${paradigm.englishName}** 材质与 \`${resolved.radii.card}px\` 圆角；表单统一采用 \`${config.components.labelPlacement}\` 标签与 \`${config.components.validationTiming}\` 校验时机。
5. **尊重无障碍与减弱动效**：交互元素必须具备清晰 \`:focus-visible\` 状态（${config.surface.focusRing}），并在 \`prefers-reduced-motion: reduce\` 下回退动效时长为 \`0ms\`。
`;
}
