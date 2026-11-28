# 多生态适配器指南

Forme v2 的核心理念是**“单一语义源，多生态原生输出”**。在工作台内调整的所有色彩、暗黑模式策略、排版阶梯、圆角几何、边框强度与动效参数，首先由 `resolveDesignSystem` 编译为标准化的中间语义模型 `ResolvedDesignSystem`，再由 [src/core/exporters/adapters.ts](../src/core/exporters/adapters.ts)（联合 [css.ts](../src/core/exporters/css.ts) 与 [tailwind.ts](../src/core/exporters/tailwind.ts)）无损翻译为 **13 种主流组件库与样式工程方案**的惯用代码。

---

## 适配目标总览 (`ADAPTER_TARGETS`)

| 目标 ID | 生态名称 | 导出产物 | 格式 | 适用框架 |
| :--- | :--- | :--- | :--- | :--- |
| `universal` | Universal CSS Variables | `src/styles/tokens.css` | CSS | 框架无关 |
| `tailwind-v4` | Tailwind CSS v4 | `src/styles/tailwind-theme.css` | CSS | 框架无关 |
| `shadcn` | shadcn/ui | `src/styles/globals.css` + `components.json` | CSS + JSON | React / Vue / Svelte / Solid |
| `antd` | Ant Design 5/6 | `src/theme/antdTheme.ts` | TypeScript | React |
| `arco` | Arco Design | `src/theme/arco-tokens.css` | CSS | React / Vue |
| `semi` | Semi Design | `src/theme/semi-tokens.css` | CSS | React |
| `tdesign` | TDesign | `src/theme/tdesign-tokens.css` | CSS | React / Vue |
| `mantine` | Mantine v7/v8 | `src/theme/mantineTheme.ts` | TypeScript | React |
| `naive` | Naive UI | `src/theme/naiveTheme.ts` | TypeScript | Vue 3 |
| `element-plus` | Element Plus | `src/theme/element-plus.css` | CSS | Vue 3 |
| `daisyui` | DaisyUI v5 | `src/theme/daisyui.css` | CSS | 框架无关 |
| `unocss` | UnoCSS | `uno.config.ts` + `src/styles/tokens.css` | TS + CSS | 框架无关 |
| `headless` | Headless Primitives | `src/theme/headless-tokens.css` | CSS | Radix / Base UI / Ark UI |

---

## 1. 通用 CSS 变量 (`universal`)

- **导出文件**：`src/styles/tokens.css`
- **安装依赖**：零运行时依赖，直接在应用入口导入即可。
- **映射机制**：
  - 所有自定义属性前缀受 `engineering.tokenPrefix` 控制（经 `sanitizeTokenPrefix` 清洗，默认 `fm`）。
  - 在 `:root` 中输出排版、圆角、控件高度、动效时长、图标规格及亮色模式全量语义变量；在 `[data-theme="dark"], .dark` 中切换为暗色模式语义变量与 12 阶色板（`--<prefix>-primary-1..12`、`--<prefix>-neutral-1..12`）及 8 色图表变量。
  - 若开启 `respectReducedMotion`，自动附带 `@media (prefers-reduced-motion: reduce)` 将 `--<prefix>-duration-*` 归零。
  - 自动生成聚焦环规则（`.<prefix>-focus:focus-visible` / `[data-forme-focus]:focus-visible`）、数字对齐类（`.<prefix>-tabular`）与中文排版优化类（`.<prefix>-cjk-text`）。

---

## 2. Tailwind CSS v4 (`tailwind-v4`)

- **导出文件**：`src/styles/tailwind-theme.css`
- **安装命令**：`pnpm add -D tailwindcss@^4 @tailwindcss/vite`
- **映射机制**：
  - 基于 Tailwind v4 原生 CSS 优先架构：开头声明 `@import "tailwindcss";` 与 `@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));`。
  - 在 `:root` 与 `[data-theme="dark"], .dark` 中写入动态明暗色值变量。
  - 通过 `@theme inline { ... }` 将语义颜色（`--color-background`、`--color-primary`、`--color-success` 等）、由 `scale12ToTailwind` 转换生成的 `--color-brand-50..950`、字体栈（`--font-sans`、`--font-mono`）、圆角（`--radius-sm/md/lg/xl`）和阴影（`--shadow-sm/md/lg`）直接注册为 Tailwind 实用工具类（例如 `bg-primary`、`text-muted-foreground`、`rounded-lg`、`bg-brand-500`）。

---

## 3. shadcn/ui (`shadcn`)

- **导出文件**：`src/styles/globals.css` + `components.json`
- **安装命令**：`pnpm add radix-ui lucide-react clsx tailwind-merge`
- **映射机制**：
  - 完整对齐 shadcn/ui New York 风格与 Tailwind v4 `@theme inline` 双模式变量体系：输出 `--background`、`--foreground`、`--card`、`--popover`、`--primary`、`--secondary`、`--muted`、`--accent`、`--destructive`、`--border`、`--input`、`--ring` 以及 `--chart-1..5`。
  - 同步生成配套 `components.json`，自动填入当前选定的图标库（`iconLibrary`）与文件路径别名（`@/components`、`@/lib/utils`）。

---

## 4. Ant Design 5/6 (`antd`)

- **导出文件**：`src/theme/antdTheme.ts`
- **安装命令**：`pnpm add antd`
- **映射机制**：
  - 生成强类型 `ThemeConfig`，分别导出 `antdLightTheme`（`theme.defaultAlgorithm`）、`antdDarkTheme`（`theme.darkAlgorithm`）与辅助函数 `getAntdTheme(mode)`。
  - **Token 映射**：将 `primary`、四大功能色、画布/容器/浮层背景、文本色、`borderRadius` / `borderRadiusLG` / `borderRadiusSM`、`controlHeight`（`sm`/`md`/`lg`）、`lineWidth`、`wireframe`（当表面范式为 `bordered` 时为 `true`）、`motion`（根据 `motionProfile !== 'none'` 自动开关）及阴影全部映射为 AntD `SeedToken`。
  - **组件级微调**：包含 `Button`、`Card`（同步 `paddingLG`）与 `Table`（同步表头背景与边框色）的 `components` 覆盖配置。
  - **接入方式**：`<ConfigProvider theme={getAntdTheme(mode)}>{children}</ConfigProvider>`。

---

## 5. Arco Design (`arco`)

- **导出文件**：`src/theme/arco-tokens.css`
- **安装命令**：`pnpm add @arco-design/web-react`
- **映射机制**：
  - 调用 `scale12To10` 将 Forme 12 阶主色板映射为 Arco 的 `--arcoblue-1..10` 与 `--primary-1..10`（亮暗模式分别独立生成）。
  - 对接 `--color-bg-1..5`（`canvas -> surface -> subtle -> elevated`）、`--color-text-1..3`、`--color-border-1..3` 与 `--border-radius-small/medium/large`。
  - 暗色模式选择器同时兼容 `body[arco-theme="dark"]` 与 `[data-theme="dark"]`。

---

## 6. Semi Design (`semi`)

- **导出文件**：`src/theme/semi-tokens.css`
- **安装命令**：`pnpm add @douyinfe/semi-ui`
- **映射机制**：
  - 对接 Semi Design DSM 主题令牌规范：覆盖 `--semi-color-primary` / `-hover` / `-active` / `-light-default` / `-light-hover`、`--semi-color-secondary`、四大状态色、5 级背景（`--semi-color-bg-0..4`）、4 级文字（`--semi-color-text-0..3`）、边框与圆角（`--semi-border-radius-extra-small/small/medium/large`）。
  - 暗色选择器同时适配 `body[theme-mode="dark"]` 与 `[data-theme="dark"]`。

---

## 7. TDesign (`tdesign`)

- **导出文件**：`src/theme/tdesign-tokens.css`
- **安装命令**：`pnpm add tdesign-react`（Vue 3 项目可使用 `tdesign-vue-next`）
- **映射机制**：
  - 通过 `scale12To10` 生成 `--td-brand-color-1..10`，并映射到 `--td-brand-color` / `-hover` / `-active` / `-light`、`--td-success/warning/error-color`、`--td-bg-color-page/container/secondarycontainer/component`、`--td-text-color-primary/secondary/placeholder` 以及 `--td-component-border` / `--td-border-level-1-color`。
  - 圆角与字号同步映射 `--td-radius-small/default/medium/large` 与 `--td-font-size-body-medium`，支持 `:root[theme-mode="dark"]` 与 `[data-theme="dark"]`。

---

## 8. Mantine v7/v8 (`mantine`)

- **导出文件**：`src/theme/mantineTheme.ts`
- **安装命令**：`pnpm add @mantine/core @mantine/hooks`
- **映射机制**：
  - 利用 `scale12To10` 生成 10 阶色板元组 `brand: MantineColorsTuple`，通过 `createTheme` 导出 `mantineTheme`（`primaryColor: 'brand'`、`primaryShade: { light: 5, dark: 5 }`、`defaultRadius`、字体与标题配置）。
  - 同时导出 `mantineCssVariablesResolver: CSSVariablesResolver`，将亮暗模式下的画布、正文与次级文本精准注入 `--mantine-color-body`、`--mantine-color-text`、`--mantine-color-dimmed` 与 `--mantine-radius-default`。

---

## 9. Naive UI (`naive`)

- **导出文件**：`src/theme/naiveTheme.ts`
- **安装命令**：`pnpm add naive-ui`
- **映射机制**：
  - 为 Vue 3 `<n-config-provider :theme-overrides="getNaiveThemeOverrides(mode)">` 导出强类型 `GlobalThemeOverrides`（包含 `naiveLightOverrides` 与 `naiveDarkOverrides`）。
  - 覆盖 `common` 全局键（品牌态、4 语义色、背景色组、`textColor1..3`、`borderColor`、`borderRadius`、`fontFamily`、`fontFamilyMono`、`fontSize`、`heightSmall/Medium/Large`）及 `Card` 组件定制项（圆角与内边距）。

---

## 10. Element Plus (`element-plus`)

- **导出文件**：`src/theme/element-plus.css`
- **安装命令**：`pnpm add element-plus`
- **映射机制**：
  - Element Plus 依赖主色与表面/文字色按比例混合的梯度变量。Forme 不采用普通 RGB 线性插值，而是调用 `mixHexColors` 在 **Oklab 感知色彩空间**中精确计算 `--el-color-primary-light-3`、`light-5`、`light-7`、`light-8`、`light-9` 与 `--el-color-primary-dark-2`，避免浅色混合发灰或偏色。
  - 同时映射 `--el-bg-color*`、`--el-text-color-*`、`--el-border-color*`、`--el-fill-color-light` 与圆角/字体变量，暗色模式兼容 `html.dark` 与 `[data-theme="dark"]`。

---

## 11. DaisyUI v5 (`daisyui`)

- **导出文件**：`src/theme/daisyui.css`
- **安装命令**：`pnpm add -D daisyui@latest tailwindcss@^4`
- **映射机制**：
  - 采用 DaisyUI v5 的纯 CSS 插件声明语法（`@import "tailwindcss"; @plugin "daisyui";`），通过 `@plugin "daisyui/theme"` 注册 `forme-light` 与 `forme-dark` 双主题（根据 `config.color.mode` 自动设定 `default: true/false`）。
  - 完整映射 `--color-base-100/200/300`、`--color-base-content`、`--color-primary/secondary/accent/neutral` 及其 `-content`、四大状态色，以及 `--radius-selector`、`--radius-field`、`--radius-box` 与 `--border`。

---

## 12. UnoCSS (`unocss`)

- **导出文件**：`uno.config.ts` + `src/styles/tokens.css`
- **安装命令**：`pnpm add -D unocss`
- **映射机制**：
  - 在 `uno.config.ts` 中启用 `presetWind4()`，并将 `theme.colors` 指向 `tokens.css` 中的 `--<prefix>-*` CSS 变量（实现自动暗色切换），同时内联 `scale12ToTailwind` 生成的 `primary.50..950` 静态色阶。
  - 映射 `fontFamily`、`borderRadius`（`control`/`card`/`badge`）并附带开箱即用的 `shortcuts`（`fm-card`、`fm-btn-primary`）。

---

## 13. Headless 原语 (`headless`)

- **导出文件**：`src/theme/headless-tokens.css`
- **安装命令**：`pnpm add radix-ui`（亦适用于 `@base-ui/react` 或 `@ark-ui/react`）
- **映射机制**：
  - 在完整包含 `exportUniversalCss` 语义变量的基础上，附加面向无头组件的状态属性与表面契约 CSS：
    ```css
    [data-forme-surface][data-paradigm="<paradigm>"] { /* 表面材质、边框与阴影契约 */ }
    [data-forme-control][data-state="checked"],
    [data-forme-control][data-state="active"],
    [data-forme-control][aria-selected="true"] { /* 激活态品牌色映射 */ }
    [data-forme-control][data-disabled],
    [data-forme-control]:disabled { opacity: 0.48; cursor: not-allowed; }
    ```
  - 让无头原语无需额外 CSS 框架即可直接获得与工作台一致的表面材质与交互反馈。

---

## 额外工程导出产物

除了上述 13 个生态代码适配器之外，工作台导出中心还支持：

1. **W3C DTCG JSON (`tokens/tokens.dtcg.json`)**：面向设计工具与构建管线的标准令牌文件（详见 [设计令牌规范](design-tokens.md)）。
2. **AI 协作规范 (`DESIGN_SYSTEM.md`)**：由 [src/core/exporters/specMarkdown.ts](../src/core/exporters/specMarkdown.ts) 自动生成，汇总 7 大支柱配置、30 项审计明细以及可直接放入 `AGENTS.md` / `.cursorrules` 的 5 条 AI 编码硬性约束。
3. **可运行独立项目模板 ZIP**：在浏览器端通过 `fflate` 即时打包的完整 Vite + React 19 + TypeScript + Tailwind v4 起步工程（详见 [架构说明](architecture.md)）。
