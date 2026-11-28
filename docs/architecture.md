# Forme v2 系统架构说明

Forme v2 采用**严格分层的纯前端单页架构**：将“设计数学与多生态编译引擎”、“状态与历史栈”、“实时预览沙箱”和“工作台操作壳层”彻底解耦。任何预览样式（圆角、底色、阴影、字号、边框）的剧烈变更，都不会污染工作台自身界面；同时核心引擎完全脱离 DOM 与 React，可在浏览器、Node.js 或测试环境中独立复用。

---

## 1. 分层架构全景

```text
┌─────────────────────────────────────────────────────────────────────────┐
│  src/workbench/  (工作台外壳层 · 严格消费 --studio-* 隔离变量)             │
│  · 顶部导航 / 5 视图切换 / 视口切换 / 明暗双屏对比 (Split Compare)          │
│  · 7 大支柱配置面板 (精简/专业双模式) · 命令面板 · 关于弹窗                 │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ 读写配置 / 视图状态 / Undo-Redo
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  src/store/useFormeStore.ts  (Zustand 状态层)                           │
│  · FormeConfig v2 · 50 步历史栈 · localStorage · URL Hash 同步           │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ 传入 FormeConfig
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  src/core/  (纯 TypeScript 设计引擎 · 零 DOM / 零框架依赖)               │
│  · color/ (OKLCH 转换、色域映射、WCAG 2.1 + APCA 审计、autoFix)           │
│  · schema/ & presets/ (Schema v2 校验标准化 + 12 套预设)                  │
│  · tokens/resolver.ts (compile -> ResolvedDesignSystem + --fm-* vars)   │
│  · exporters/ (13 生态适配器、DTCG v2025.10、Markdown 规范、fflate ZIP)   │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ buildPreviewCssVars(resolved, mode)
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  src/preview/  (实时预览边界 · 严格消费 [data-forme-preview] --fm-*)     │
│  · 独立 mode ('light' | 'dark') 渲染支持双屏对比                          │
│  · 局部 Radix Portal 容器隔离，确保弹层继承当前预览主题令牌               │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. `src/core/`：框架无关的纯 TypeScript 引擎

[src/core/](../src/core/) 是 Forme 的计算内核，通过 [src/core/index.ts](../src/core/index.ts) 统一对外导出。该层不包含任何 React 或浏览器 DOM API 调用，并在 `vitest.config.ts` 指定的 `environment: 'node'` 下通过单元测试验证。

| 子模块 | 核心职责 | 关键导出 |
| :--- | :--- | :--- |
| [color/oklch.ts](../src/core/color/oklch.ts) | sRGB / Oklab / OKLCH 空间转换、保明度色相二分色域映射、12 阶 UI 色板、10 阶/Tailwind 阶梯映射、5 种暗色策略与 8 色图表色板 | `oklchToSrgbHex`, `generateScale`, `scale12To10`, `scale12ToTailwind`, `generateNeutralScale`, `generateChartPalette` |
| [color/wcag.ts](../src/core/color/wcag.ts) | WCAG 2.1 相对亮度比与 APCA SAPC 0.0.98G-4g 极性对比度计算（独立拆分以消除与解析器之间的循环依赖） | `getWcagContrast`, `getApcaContrast`, `pickAccessibleTextColor`, `ensureWcagContrast` |
| [color/contrast.ts](../src/core/color/contrast.ts) | 亮暗双模式 30 项关键配色对审计与保色相最小化自动修复 | `auditThemeContrast`, `autoFixContrast` |
| [schema/config.ts](../src/core/schema/config.ts) | `FormeConfig` v2 完整契约（覆盖 7 大支柱与工程选项）、12 生态元信息、字体目录、18 个精选品牌色、图标库与范式目录、运行时防御性标准化 | `FormeConfig`, `ECOSYSTEM_META`, `BRAND_SWATCHES`, `normalizeConfig`, `mergeConfig`, `sanitizeTokenPrefix` |
| [presets/presets.ts](../src/core/presets/presets.ts) | 12 套跨流派预设定义与保留生态偏好的和谐随机生成器 | `PRESETS`, `DEFAULT_PRESET_ID`, `getPresetById`, `generateRandomHarmoniousConfig` |
| [tokens/resolver.ts](../src/core/tokens/resolver.ts) | 将配置编译为亮暗双态语义令牌、排版阶梯、间距标尺、圆角、阴影、动效参数及 `--fm-*` CSS 变量映射 | `resolveDesignSystem`, `buildPreviewCssVars` |
| [exporters/](../src/core/exporters/) | 多格式代码生成、URL 状态压缩编解码与浏览器端 ZIP 工程打包 | `exportDtcgTokens`, `exportUniversalCss`, `exportTailwindV4Css`, `exportEcosystemAdapter`, `exportDesignSpecMarkdown`, `createStarterZipBytes`, `encodeConfigToHash`, `decodeConfigFromHash` |

---

## 3. `src/store/useFormeStore.ts`：Zustand 状态、历史栈与 URL 同步

[src/store/useFormeStore.ts](../src/store/useFormeStore.ts) 基于 Zustand 管理全局配置与工作台视图状态：

### 核心状态与操作

- **配置与 50 步撤销/重做栈**：
  - `config: FormeConfig`、`historyPast`、`historyFuture`（`MAX_HISTORY = 50`）。
  - 每次通过 `updateConfig`、`applyPreset`、`randomize`、`autoFixAccessibility`、`resetToPreset` 或 `importConfigJson` 修改配置时，会先经 `normalizeConfig` 标准化并比较序列化快照；仅当实际发生变化时才推入 `historyPast` 并清空 `historyFuture`。
- **视图状态 (`FormeViewState`)**：
  - `activeTab`（`'overview' | 'components' | 'templates' | 'tokens' | 'export'`）
  - `viewport`（`'fluid' | 'desktop' | 'tablet' | 'mobile'`）
  - `splitCompare`（控制明暗双屏对比）
  - `studioTheme`（工作台自身亮暗主题 `'light' | 'dark'`）
  - `inspectorMode`（`'quick' | 'expert'`）与 `activePillar`（7 大支柱切换）
  - `inspectorOpenMobile`、`commandOpen`、`aboutOpen`、`componentCategory`、`templateId`、`exportFormat`

### 本地优先持久化与 URL Hash 分享

- **`localStorage` 键**：
  - `forme.v2.config`：持久化用户的 `FormeConfig` JSON。
  - `forme.v2.studioTheme`：持久化工作台外壳主题。
- **URL Hash 压缩分享 ([src/core/exporters/urlState.ts](../src/core/exporters/urlState.ts))**：
  - `encodeConfigToHash` 先序列化 `FormeConfig`，通过 `fflate.deflateSync`（`level: 6`）压缩为字节流，再转为 URL 安全的 Base64URL 字符串，生成 `#forme=z:<payload>`。
  - `decodeConfigFromHash` 在页面初始化（`hydrateFromStorageOrUrl`）时优先于 `localStorage` 读取 `#forme=z:...`（同时向后兼容未压缩的 `#forme=<base64url>`），解析后执行 `normalizeConfig` 容错校验，确保旧版本或损坏链接不会导致白屏。
  - `diffConfigFromPreset` 可实时比对当前配置与基准预设之间的差异字段列表。

---

## 4. `src/preview/`：严格 `--fm-*` 边界与 Radix Portal 隔离

预览区域的设计遵循两条铁律：

1. **所有样式完全由 `--fm-*` 与 `data-*` 驱动**
   - 在 [src/styles/index.css](../src/styles/index.css) 中，预览画布根容器 `[data-forme-preview]` 消费 `buildPreviewCssVars(resolved, mode)` 注入的完整 `--fm-*` CSS 变量（画布/表面/文字/边框/品牌色/状态色/8 色图表/12 阶色板/字体/字号/圆角/阴影/间距/动效/图标尺寸）。
   - 六种表面材质范式（`[data-paradigm="bordered|elevated|flat|tinted|glass|brutalist"]`）与三种聚焦环（`[data-focus-ring="offset|glow|double"]`）均以 `[data-forme-preview]` 为作用域前缀。
   - 预览视图显式接收 `mode: 'light' | 'dark'` 参数，而非直接读取全局 `config.color.mode`，从而支持在 **Split Compare** 模式下同时并排渲染两套完全独立的亮色与暗色预览子树。
2. **Radix Portal 容器隔离**
   - 传统的 Radix `Dialog`、`Drawer`、`Select`、`Popover`、`Tooltip` 默认将浮层传送（Portal）到 `document.body` 末尾，导致浮层脱离 `[data-forme-preview]` 作用域并丢失 `--fm-*` 变量。
   - 因此预览层在 `[data-forme-preview]` 容器内部挂载局部 Portal 挂载点，并通过 React Context 向所有无头交互原语提供 `container` 引用；同时内部 Toast 视口也直接挂载在预览作用域内，保证弹层、下拉框与通知始终准确响应当前预览的亮暗模式、圆角与遮罩配置。

---

## 5. `src/workbench/`：`--studio-*` 工作台壳层隔离

为了防止“调整预览主题把工作台自己弄乱”（例如将预览切换到 Neo-Brutalism 零圆角 + 2px 粗框或 OLED 纯黑时，右侧配置面板按钮变得难以操作），工作台外壳（`src/workbench/`）在 CSS 层与预览区完全隔离：

- [src/styles/index.css](../src/styles/index.css) 定义了两套独立的工作台专属变量：`:root, [data-studio-theme="light"]` 与 `[data-studio-theme="dark"]`，全部采用 `--studio-*` 命名空间（`--studio-canvas`、`--studio-surface`、`--studio-surface-muted`、`--studio-elevated`、`--studio-hover`、`--studio-border`、`--studio-border-strong`、`--studio-fg`、`--studio-fg-muted`、`--studio-fg-subtle`、`--studio-accent`、`--studio-ring`、`--studio-shadow-*`）。
- 品牌图标组件 [src/components/FormeLogo.tsx](../src/components/FormeLogo.tsx) 与 `public/` 下的 SVG 资产共享同一套几何 squircle + OKLCH 菱形视觉语言，可按需传入 `accentColor` 动态着色。

---

## 6. 浏览器端 `fflate` 独立项目 ZIP 编译器

[src/core/exporters/starterZip.ts](../src/core/exporters/starterZip.ts) 实现了**零后端依赖的纯浏览器项目模板生成器**：

1. `buildStarterProjectFiles(config, resolved)` 在内存中构建完整的虚拟文件系统（`Record<string, string>`），生成可直接安装运行的 **Vite + React 19 + TypeScript + Tailwind CSS v4** 项目：
   - **工程配置**：`package.json`、`vite.config.ts`、`tsconfig.json`、`index.html`、`public/favicon.svg`（嵌入当前品牌主色与暗色背景的动态 SVG）
   - **设计令牌与生态适配器**：
     - `src/styles/tokens.css`（全量自定义前缀通用 CSS 变量）
     - 当前选中生态的原生配置文件（例如 `src/theme/antdTheme.ts`、`src/styles/globals.css` + `components.json`、`uno.config.ts` 等）
     - `tokens/tokens.dtcg.json`（W3C DTCG v2025.10 标准 JSON）
   - **规范与 AI 协作文档**：`docs/DESIGN_SYSTEM.md`、`AGENTS.md`、`forme.config.json`（可随时重新导入 Forme 工作台）、`README.md`
   - **示例组件与入口**：`src/components/DesignPrimitives.tsx`（基于当前令牌的 `Card`、`Button`、`Input`、`Badge` 原语）、`src/App.tsx`（含明暗切换演示）与 `src/main.tsx`（自动引入 `tokens.css` 及对应 CSS 适配文件）
2. `createStarterZipBytes(config, resolved)` 使用 `fflate.strToU8` 与 `fflate.zipSync(..., { level: 6 })` 在浏览器内存中直接压缩为 `Uint8Array`，触发前端 Blob 下载，全程不经过任何远端服务器。
