# 设计令牌、OKLCH 色彩引擎与中文排版规范

Forme v2 的核心设计引擎位于 [src/core/](../src/core/)，采用纯 TypeScript 实现，不依赖任何浏览器 DOM 或前端框架运行时。它将用户的 7 大支柱配置编译为**亮暗双模式 12 阶色彩梯度**、**语义令牌**、**排版与字号阶梯**、**空间与圆角几何**，并可导出为 **W3C Design Tokens Format Module v2025.10** 标准 JSON。

---

## 1. 为什么选择 OKLCH 感知色彩空间？

传统的 sRGB Hex 或 HSL 色彩空间在感知上高度不均匀：同样是 `L = 50%` 的黄色与深蓝色，人眼感知的明度差异巨大，导致直接按 HSL 步进生成的按钮、悬浮态与文字极易出现对比度失衡或色相偏移（例如蓝色变暗时发紫）。

Forme 在 [src/core/color/oklch.ts](../src/core/color/oklch.ts) 中内置了完整的 **sRGB ↔ Linear sRGB ↔ Oklab ↔ OKLCH** 数学转换链路：

- **`l`（Perceptual Lightness，感知明度，`[0, 1]`）**：与人眼明度感知高度一致，便于稳定控制正文、边框与实心按钮的可读性阈值。
- **`c`（Chroma，彩度/饱和度，通常 `[0, 0.36]`）**：独立于明度调节色彩鲜艳度。
- **`h`（Hue，色相角，`[0, 360)`）**：旋转色相时不会导致亮度突变，使得同类色、互补色与三色和声衍生极其稳健。

### 保明度与保色相的二分法色域映射

并非所有高彩度 OKLCH 坐标都能落在标准 sRGB 显示器色域内。`oklchToSrgbHex` 函数在转换时：

1. 先通过 `oklchToOklab` 与 `oklabToLinearRgb` 判断目标颜色是否直接处于线性 sRGB `[0, 1]` 色域内（允许 `1e-6` 浮点容差）。
2. 若超出 sRGB 色域，则**严格锁定感知明度 `L` 与色相 `H` 不变**，对彩度 `C` 执行 22 次二分查找收缩（`[0, targetChroma]`），直至找到最接近原色饱和度的 sRGB 合法边界色。

这种方式确保了在调节色相或生成暗色阶梯时，不会发生明度跳变或色相漂移。

---

## 2. 12 阶 UI 色板语义与跨生态缩放

受 Radix Colors、Arco Design 与 Tailwind 工程实践启发，`generateScale(seed, mode, opts?)` 会为品牌主色、衍生辅色及四大功能色生成符合现代 UI 语义的 **12 阶色板**（`1..12`）：

| 阶梯区间 | 语义定位 | 典型用途 |
| :--- | :--- | :--- |
| **1 – 2** | 画布与微弱底色 | 页面底层背景（`canvas`）、斑马纹或极浅卡片底色 |
| **3 – 5** | 交互式柔和填充 | 柔和徽章背景（`soft`）、Tag、导航选中态及 Hover/Active |
| **6 – 8** | 边框与分割线 | 轻分割线（`6`）、默认组件边框（`7`）、强交互边框与聚焦环（`8`） |
| **9 – 10** | 品牌实心主色与悬浮态 | 核心 CTA 按钮实心背景（`9`，锚定种子色）及其 Hover 状态（`10`） |
| **11 – 12** | 可读文字色 | 柔和底色上的低对比高亮文字（`11`）、高对比正文与标题（`12`） |

> [!TIP]
> 在亮色模式下，Step `11` 会约束明度上限（不超过 `0.46`），确保即使是亮黄、青绿等高明度色相，在浅色表面上作为文字依然具备良好的 AA 级可读性；在暗色模式下，Step `11` 明度提升至 `[0.75, 0.84]`，避免荧光刺眼。

### 跨生态色阶映射函数

为适配不同组件库的色阶习惯，`src/core/color/oklch.ts` 提供了两个无损结构映射函数：

- **`scale12To10(scale)`**：将 12 阶映射为 **1..10 阶**（Step 6 为主色基准），服务于 Ant Design、Arco Design、Mantine（10 元组 `MantineColorsTuple`）与 TDesign。
- **`scale12ToTailwind(scale)`**：将亮色 12 阶映射为 **50 · 100 · 200 · 300 · 400 · 500 · 600 · 700 · 800 · 900 · 950**（`500` 锚定主色，`800`/`900` 通过 `mixHexColors` 在 Oklab 空间插值过渡），服务于 Tailwind CSS v4 与 UnoCSS。

---

## 3. 中性色倾向、和声规则与 5 种暗色策略

### 7 种中性色倾向 (`NeutralTint`)

`generateNeutralScale` 支持 7 种灰阶底色倾向，通过控制极低彩度（`0` 到 `0.022`）决定界面的冷暖气质：

- `pure`：纯正无色相中性灰（`C = 0`）
- `slate`：现代冷岩灰（`H = 248°, C = 0.014`）
- `zinc`：极克制中性锌灰（`H = 260°, C = 0.006`）
- `stone`：人文暖石纸张灰（`H = 72°, C = 0.010`）
- `mauve`：微紫罗兰温润灰（`H = 305°, C = 0.012`）
- `brand-subtle` / `brand-rich`：自动继承品牌主色相 `brandHue`，分别注入 `0.010` 与 `0.022` 彩度，让界面灰阶与品牌融为一体。

### 5 种暗色策略 (`DarkStrategy`)

Forme 将暗色模式作为一等公民独立建模，而不是简单反相色板。`generateNeutralScale` 与 `resolveModePalette` 支持 5 种暗色策略：

| 策略 ID | 核心特征 | OKLCH 画布参数（Step 1） | 适用场景 |
| :--- | :--- | :--- | :--- |
| **`slate`** | 经典冷灰暗色 | `L = 0.142`, `C >= 0.014`, `H = 248°`（若为 `pure` 则 `C = 0.008`） | 通用 SaaS、企业控制台 |
| **`tinted`** | 品牌色微染暗底 | `L = 0.136`, `C >= 0.022`, `H = brandHue` | AI 产品、协同工具、品牌工作台 |
| **`oled`** | 极黑高省电底板 | 画布 `#000000`（`L = 0`），Step 2 起步 `L = 0.105` | OLED 移动设备、极客夜间模式 |
| **`warm`** | 暖炭纸感暗色 | `L = 0.145`, `C >= 0.013`, `H = 58°` | 阅读应用、夜间长文编辑 |
| **`midnight`** | 深邃午夜蓝 | `L = 0.122`, `C >= 0.028`, `H = 258°` | 开发者工具、终端与监控大屏 |

### 色彩和声与数据可视化色板

- **辅色和声 (`deriveSecondarySeed`)**：支持 `monochrome`（同色系明暗差）、`analogous`（`+32°` 邻近色）、`complementary`（`+180°` 互补色）、`split-complementary`（`+150°` 分裂互补）与 `triadic`（`+120°` 三元色）。
- **功能色风格 (`generateSemanticScales`)**：生成 `success`、`warning`、`danger`、`info` 4 组 12 阶色板，支持 `standard`、`vivid`、`soft` 与 `high-contrast` 四档对比预设。
- **8 色图表色板 (`generateChartPalette`)**：提供 `brand-derived`（围绕品牌主色旋转分布）、`enterprise`、`okabe-ito`（色盲友好经典科研色板）、`editorial` 与 `telemetry` 五种序列，分别针对亮色与暗色表面优化明度。

---

## 4. WCAG 2.1 + APCA SAPC 双引擎无障碍审计与自动修复

色彩对比度引擎拆分为 [src/core/color/wcag.ts](../src/core/color/wcag.ts)（纯对比度数学计算，避免与解析器循环依赖）和 [src/core/color/contrast.ts](../src/core/color/contrast.ts)（双模式审计与自动修复）。

### 双标准度量指标

1. **WCAG 2.1 相对亮度比 (`getWcagContrast`)**
   - 计算公式：$(L_{\text{lighter}} + 0.05) / (L_{\text{darker}} + 0.05)$，取值范围 `[1, 21]`。
   - 评级标准 (`getWcagRating`)：`AAA`（`>= 7`）、`AA`（`>= 4.5`）、`AA-Large`（`>= 3`）、`Fail`（`< 3`）。
   - 组件边框与非文本 UI 遵循 WCAG 1.4.11 准则（最低 `3.0:1`）。
2. **APCA SAPC 0.0.98G-4g (`getApcaContrast`)**
   - 基于极性感知亮度的现代对比度算法，返回带正负号的 `Lc` 值：
     - **正值 `Lc`**：浅底深字（Black on White, BoW）。
     - **负值 `Lc`**：深底浅字（White on Black, WoB）。
   - APCA 对暗色模式下的眩光和字重更敏感，能够弥补传统 WCAG 2.1 在深色按钮文字判断上的盲区。

### 30 项双模式全量审计 (`auditThemeContrast`)

Forme 不仅审计当前激活的模式，而是同时在 **Light** 与 **Dark** 两种模式下各检查 **15 组关键配色对**（共 **30 项检查**）：

- 文本与表面：`canvas-text`（画布主文本）、`muted-text`（次级说明文本）、`card-text`（卡片正文）
- 品牌与辅色：`brand-solid`（主色实心按钮文字）、`brand-soft`（主色柔和徽章）、`secondary-solid`（辅色按钮）
- 四大状态：`success`、`warning`、`danger`、`info` 各自的 `soft`（柔和标签）与 `solid`（实心按钮）共计 8 项
- 非文本边界：`input-border`（输入框强边框与卡片表面对比度，要求 `>= 3.0:1`）

审计结果返回每个检查对的 `wcagRatio`、`wcagRating`、`apcaLc`、`passed` 状态，以及总评分 `score`（`0..100`）。

### 最小化保色相自动修复 (`autoFixContrast`)

当审计发现不达标项（目标可设为 `AA` 或 `AAA`）时，点击一键自动修复会依次执行：

1. **边框增强**：若 `input-border` 未达 `3:1`，将 `borderContrast` 从 `subtle` 提档至 `standard` 或 `strong`。
2. **画布文本增强**：若目标为 `AAA` 或画布/卡片文本未达标，将 `surfaceContrast` 提升至 `high`。
3. **语义色增强**：若任意状态色未达标，将 `semanticStyle` 切换至 `high-contrast`。
4. **保色相 OKLCH 搜索**：保持品牌 `h`（色相角）绝对不变，围绕原始 `(l, c)` 以 `0.01` 为步长双向搜索最小偏移量，直至亮暗双模式全部通过目标门槛。

---

## 5. 中英混排排版与 `tabular-nums` 规范

针对中文开发者日常面临的中英混排断行混乱、行高过紧以及数字列表跳动问题，Forme 在 [src/core/schema/config.ts](../src/core/schema/config.ts) 与 [src/core/tokens/resolver.ts](../src/core/tokens/resolver.ts) 中内置专项排版控制：

### 三轨字体栈解耦

系统字体栈由 **西文字体 (`latinFont`) + 中文字体 (`cjkFont`)** 组合拼接，等宽栈由 **等宽字体 (`monoFont`) + 中文字体 (`cjkFont`)** 拼接：

- **内置西文可变字体**（通过 `@fontsource-variable/*` 离线打包，开箱即用）：`Inter`、`Geist`、`Plus Jakarta Sans`、`IBM Plex Sans`、`Newsreader`（衬线）以及 `System UI`。
- **中文字体栈**：`苹方 / PingFang SC`、`思源黑体 / Noto Sans SC`、`Source Han Sans`、`宋体 / 思源宋体`、`系统默认中文`。
- **等宽字体栈**：`JetBrains Mono`、`Geist Mono`、`Fira Code`、`UI Monospace`。

### 模块化字号阶梯 (`buildTypographyRamp`)

支持基准字号 `baseSize`（`13 | 14 | 15 | 16` px）与比例因子 `typeScale`（`1.125 | 1.2 | 1.25 | 1.333`），自动生成 `xs`、`sm`、`base`、`lg`、`xl`、`2xl`、`3xl`、`4xl` 八档字号、行高与字距（`tight: -0.025em` / `normal: -0.005em` / `wide: 0.02em`）。

### 中文光学排版与等宽数字类

在 [src/styles/index.css](../src/styles/index.css) 与导出的通用 CSS（[src/core/exporters/css.ts](../src/core/exporters/css.ts)）中提供两个开箱即用的工具类：

- **`.fm-tabular`（或自定义前缀 `.${prefix}-tabular`）**：
  ```css
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum" 1;
  ```
  强制所有 KPI 指标、金额、时间戳与表格列数字采用等宽字形，消除滚动与动态刷新时的横向抖动。
- **`.fm-cjk-text`（或 `.${prefix}-cjk-text`）**：
  ```css
  line-height: var(--fm-leading-body, 1.65);
  line-break: strict;
  overflow-wrap: break-word;
  text-autospace: normal;
  ```
  配合 `1.5 | 1.65 | 1.75` 三档中文阅读行高，保证标点避头尾严格合规并改善中西文混排视觉呼吸感。

---

## 6. W3C DTCG v2025.10 令牌导出格式

[src/core/exporters/dtcg.ts](../src/core/exporters/dtcg.ts) 中的 `exportDtcgTokens` 严格遵循 **W3C Design Tokens Format Module v2025.10** 规范（`$schema: "https://www.designtokens.org/schemas/2025.10/tokens.json"`），便于与 Style Dictionary、Tokens Studio、Figma Variables 或团队内部 CI 管线对接。

导出的 JSON 包含以下顶层分组：

- `color.light` / `color.dark`：全部语义色（`canvas`、`surface`、`subtle`、`elevated`、`fg`、`fgMuted`、`fgSubtle`、`border`、`borderStrong`、`primary*`、`secondary*`、`focusRing` 与四大状态组）。每个颜色令牌均采用结构化 OKLCH 对象并附带精确 sRGB Hex：
  ```json
  {
    "$type": "color",
    "$value": {
      "colorSpace": "oklch",
      "components": [0.52, 0.21, 266],
      "alpha": 1,
      "hex": "#4a51eb"
    },
    "$description": "Primary brand solid accent"
  }
  ```
- `scale.light` / `scale.dark`：`primary`、`secondary`、`neutral` 的完整 `1..12` 阶梯颜色令牌。
- `chart.light` / `chart.dark`：`1..8` 数据可视化色板。
- `typography`：`fontFamily`（`$type: "fontFamily"` 数组）、`fontWeight.heading`（`$type: "fontWeight"`）与 `fontSize.xs..4xl`（`$type: "dimension"`, `px`）。
- `dimension`：`radius`（`control`、`card`、`badge`、`pill`）、`spacing`（`unit`、`pagePadding`、`cardPadding`、`sectionGap`）、`controlHeight`（`sm`、`md`、`lg`）、`borderWidth` 与 `iconSize`。
- `shadow.light` / `shadow.dark`：`sm`、`md`、`lg`（`$type: "shadow"`）。
- `motion`：`duration.fast/base/slow`（`$type: "duration"`, `ms`）与 `easing.default`（`$type: "cubicBezier"` 4 元数组）。
