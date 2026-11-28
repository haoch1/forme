<div align="center">
  <img src="public/logo-wordmark.svg" alt="Forme" height="44" />
  <br />
  <br />
  <p>
    <strong>Forme v2 是面向中文开发者的通用前端设计系统与架构选配工作台</strong>
  </p>
  <p>
    彻底打破对单一组件库（如 shadcn/ui）的锁定，以 <strong>OKLCH 感知色彩引擎</strong> + <strong>W3C DTCG v2025.10 令牌标准</strong> + <strong>中文排版专项能力</strong> 为底座，向主流设计系统与工程栈提供统一配置、实时预览与多生态代码导出。
  </p>

  <p>
    <a href="#核心能力亮点">核心能力</a> ·
    <a href="#支持生态矩阵">生态矩阵</a> ·
    <a href="#快速开始">快速开始</a> ·
    <a href="#docker-与-ghcr-部署">Docker 部署</a> ·
    <a href="#文档导航">技术文档</a>
  </p>
</div>

---

![Forme v2 工作台总览](.github/images/workbench.png)

---

## 核心能力亮点

| 维度 | 核心能力与工程特性 |
| :--- | :--- |
| **12 套跨流派设计范式预设** | 内置 `Swiss Linear`（极简精密）、`Enterprise Pro`（企业标准）、`Tactile Soft`（柔光拟态）、`Editorial Craft`（人文编辑）、`Data Command`（高密工作台）、`Modern SaaS`（协作中台）、`Neo-Brutalism`（新粗野先锋）、`Frosted Glass`（毛玻璃视界）、`Midnight Dev`（暗夜终端）、`Emerald FinTech`（翡翠金融）、`Zen CJK`（雅致暖纸）、`Vibrant Studio`（活力消费），一键切换设计基因。 |
| **OKLCH + WCAG 2.1 / APCA 双引擎审计** | 采用感知均匀的 OKLCH 色彩数学与保明度保色相二分色域映射；针对 Light / Dark 双模式实时审计 **30 项关键配色对**（WCAG 2.1 + APCA SAPC `Lc`），支持**一键保色相自动修复**至 AA / AAA 级标准。 |
| **7 大配置支柱与双模式检查器** | 全面覆盖 **预设与生态**、**色彩体系**（5 种暗色策略、7 种中性色倾向、5 种和声、5 套 8 色图表）、**中英排版**（3 轨字体栈、`tabular-nums`、中文光学间距）、**表面材质**（6 种范式）、**空间布局**（5 种壳层）、**图标与动效**（5 大图标库）、**组件与表单规范**；支持「精简 / 专业」双模式切换与 50 步撤销重做。 |
| **5 大工作台视图与明暗双屏对比** | 提供 **总览 Bento**、**40+ 交互组件全集**、**5 套真实应用样板**、**令牌与对比度实验室**、**多生态导出中心**；支持响应式视口切换（自适应 / 桌面 / 平板 / 移动）及 **Light / Dark 同屏对比（Split Compare）**，工作台外壳（`--studio-*`）与预览沙箱（`--fm-*`）严格隔离。 |
| **多生态代码 + AI 规范 + 项目模板一键导出** | 支持导出 **11 种主流组件库 / 样式框架适配代码**、**通用 CSS 变量**、**Tailwind CSS v4**、**W3C DTCG v2025.10 JSON**、**中文设计规范与 AI 协作准则 (`DESIGN_SYSTEM.md`)**，以及纯浏览器端即时打包的 **可运行独立项目模板 ZIP**。 |

---

## 支持生态矩阵

Forme v2 将统一的语义令牌树无损映射为 **13 种开箱即用的工程目标**（涵盖通用 CSS、Tailwind v4 与 11 种主流组件库 / 样式框架）：

| 生态 / 框架 | 导出文件 | 核心适配机制 | 适用前端栈 |
| :--- | :--- | :--- | :--- |
| **Universal CSS** | `src/styles/tokens.css` | 零依赖自定义属性（可配置 `--<prefix>-*`）、`prefers-reduced-motion`、中文排印与等宽数字类 | 框架无关 |
| **Tailwind CSS v4** | `src/styles/tailwind-theme.css` | `@import "tailwindcss"` + `@custom-variant dark` + `@theme inline` + 50–950 品牌色阶 | 框架无关 |
| **shadcn/ui** | `src/styles/globals.css` + `components.json` | 兼容 New York 风格、Tailwind v4 `@theme inline` 与自定义图标库配置 | React / Vue / Svelte / Solid |
| **Ant Design 5/6** | `src/theme/antdTheme.ts` | 强类型 `ThemeConfig`（`defaultAlgorithm` / `darkAlgorithm`、`SeedToken` 与组件级覆盖） | React |
| **Arco Design** | `src/theme/arco-tokens.css` | 12→10 阶映射生成 `--arcoblue-1..10`、`--color-bg-1..5` 与 `body[arco-theme="dark"]` | React / Vue |
| **Semi Design** | `src/theme/semi-tokens.css` | DSM 兼容 `--semi-color-*`、`--semi-border-radius-*` 与 `theme-mode="dark"` 变量 | React |
| **TDesign** | `src/theme/tdesign-tokens.css` | 1..10 阶 `--td-brand-color-*`、容器文字语义与圆角字号变量 | React / Vue |
| **Mantine v7/v8** | `src/theme/mantineTheme.ts` | 10 阶 `MantineColorsTuple`、`createTheme` 与 `CSSVariablesResolver` | React |
| **Naive UI** | `src/theme/naiveTheme.ts` | 强类型 `GlobalThemeOverrides` 亮暗双态主题，直连 `<n-config-provider>` | Vue 3 |
| **Element Plus** | `src/theme/element-plus.css` | 基于 Oklab 感知混合计算 `light-3/5/7/8/9` 与 `dark-2` 色阶，适配 `html.dark` | Vue 3 |
| **DaisyUI v5** | `src/theme/daisyui.css` | 基于 `@plugin "daisyui/theme"` 注册 `forme-light` / `forme-dark` 双主题与圆角边框契约 | 框架无关 |
| **UnoCSS** | `uno.config.ts` + `src/styles/tokens.css` | `presetWind4()` 动态语义色映射、50–950 品牌阶梯与 `fm-card` / `fm-btn-primary` 快捷类 | 框架无关 |
| **Headless (Radix / Base UI / Ark UI)** | `src/theme/headless-tokens.css` | 完整语义变量 + `[data-forme-surface]` / `[data-state]` / `[aria-selected]` 交互状态契约 | React / Vue / Svelte / Solid |

---

## 快速开始

### 环境要求

- **Node.js 24+**（推荐 `24.21.0` 及以上）
- **pnpm 11.25.0**（已在 `package.json` 的 `packageManager` 字段锁定）

> [!TIP]
> 在 Windows PowerShell 环境中若遇到执行策略限制导致裸 `pnpm` 报错，可使用 `corepack.cmd pnpm` 执行下列全部命令。

### 本地运行与开发

```bash
# 1. 克隆仓库
git clone https://github.com/haoch1/forme.git
cd forme

# 2. 严格按锁文件安装依赖
pnpm install --frozen-lockfile

# 3. 启动本地开发服务器（http://127.0.0.1:5173）
pnpm dev

# 4. 构建生产静态产物并本地预览（http://127.0.0.1:4173）
pnpm build
pnpm preview
```

### 质量校验命令

项目在 `package.json` 中内置了完整的前端质量门禁脚本（同时也作为 Docker 镜像构建的前置检查）：

```bash
pnpm typecheck   # TypeScript 严格类型检查 (tsc -b)
pnpm lint        # ESLint 10 代码规范检查 (eslint .)
pnpm test        # Vitest 单元测试 (vitest run)
pnpm test:watch  # Vitest 监听模式 (vitest)
pnpm build       # 类型检查 + Vite 生产构建
```

---

## Docker 与 GHCR 部署

Forme v2 提供多阶段构建的 [Dockerfile](Dockerfile)（基于 `node:24.21.0-bookworm-slim` 构建并运行全套校验，最终交付轻量 `nginx:1.30.6-alpine` 静态容器）以及开箱即用的生产编排 [deploy/compose.yaml](deploy/compose.yaml)：

- **GHCR 自动发布**：向 `main` 分支推送代码时，[.github/workflows/docker.yml](.github/workflows/docker.yml) 会自动构建并推送 `latest` 与 `sha-<commit>` 镜像标签。
- **Compose 安全运行**：[deploy/compose.yaml](deploy/compose.yaml) 默认要求通过环境变量 `FORME_IMAGE` 指定已发布的 GHCR 镜像摘要（digest），并将容器端口 `8080` 安全映射至宿主机本地回环地址 `127.0.0.1:4183:8080`，同时启用 `read_only: true`、`tmpfs` 临时目录与 `no-new-privileges:true`。
- **容器运行时特性**：内置 `/healthz` 健康探活端点（返回 `200 "ok\n"`）、`/assets/` 长期不可变缓存以及单页应用路由回退（`try_files $uri $uri/ /index.html;`）。

```bash
export FORME_IMAGE="ghcr.io/haoch1/forme@sha256:<published-digest>"
docker compose -f deploy/compose.yaml up -d
```

更多容器调优与宿主机 Nginx 反向代理（以 `example.com` 为例）配置，请参阅 [部署与容器化指南](docs/deployment.md)。

---

## 文档导航

- [设计令牌、OKLCH 色彩引擎与中文排版规范](docs/design-tokens.md) — 深入解析 OKLCH 数学转换与色域映射、12 阶 UI 色板、5 种暗色策略、WCAG 2.1 + APCA 双引擎审计、中英混排规范及 W3C DTCG v2025.10 格式。
- [多生态适配器指南](docs/ecosystem-adapters.md) — 逐一拆解通用 CSS、Tailwind v4 与 11 种组件库 / 样式框架的精确变量映射规则与接入方式。
- [Forme v2 系统架构说明](docs/architecture.md) — 了解 `src/core` 纯净引擎、`src/store` 状态与压缩 URL 同步、`src/preview` 与 `src/workbench` 样式/Portal 双重隔离及 `fflate` ZIP 打包原理。
- [部署与容器化指南](docs/deployment.md) — 多阶段 Docker 构建、Nginx 运行时策略、Compose 安全加固与 GHCR CI/CD 流水线。

---

## 本地优先与隐私声明

Forme v2 为**纯前端离线可运行应用**，不连接任何自有后端服务器或遥测服务。你在工作台内编辑的所有设计系统配置、历史记录与界面偏好均仅存储在本地浏览器 `localStorage`（`forme.v2.config`、`forme.v2.studioTheme`）以及你主动复制分享的 URL Hash（`#forme=z:...`）中，不会向外界上传任何数据。

---

## 致谢与开源灵感

Forme v2 的设计哲学、色彩算法与工程体系站在以下优秀标准与开源项目的肩膀之上：

- **[W3C Design Tokens Format Module (2025.10)](https://www.designtokens.org/)** — 跨工具设计令牌交换标准
- **[OKLCH](https://bottosson.github.io/posts/oklab/) & [APCA (SAPC)](https://github.com/Myndex/apca-w3)** — 感知均匀色彩空间与现代可读性对比度模型
- **[Radix Colors](https://www.radix-ui.com/colors)** — 12 阶语义色阶命名与明暗双态分布范式
- **[Ant Design](https://ant.design/)** · **[Arco Design](https://arco.design/)** · **[Semi Design](https://semi.design/)** · **[TDesign](https://tdesign.tencent.com/)** · **[Mantine](https://mantine.dev/)** — 企业级中文与国际化组件设计体系实践
- **[Tailwind CSS](https://tailwindcss.com/)** · **[tweakcn](https://tweakcn.com/)** — CSS 优先主题令牌工作流与实时可视化调参启发
