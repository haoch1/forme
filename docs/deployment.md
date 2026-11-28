# 部署与容器化指南

Forme v2 是一个**纯前端静态应用**（基于 Vite + React 19 构建），无需数据库或后端 API 服务。构建产物为标准静态资源目录 `dist/`，可通过 Docker 多阶段构建配合 Nginx 容器安全运行，或直接托管于任何静态文件服务器与 CDN。

---

## 架构概览

```text
用户浏览器 (HTTPS)
   │
   ▼
宿主机 Nginx 反向代理 (:80 -> :443, example.com)
   │  proxy_pass http://127.0.0.1:4183
   ▼
Docker 容器 (nginx:1.30.6-alpine, read_only: true)
   ├── 监听容器端口 :8080
   ├── GET /healthz      ──▶ 200 "ok\n"
   ├── GET /assets/*     ──▶ 长期强缓存 (immutable)
   ├── GET /index.html   ──▶ 协商缓存 (no-cache)
   └── GET /*            ──▶ SPA 回退至 /index.html
```

相关配置文件位于仓库的以下路径：

- [Dockerfile](../Dockerfile) — 多阶段构建与容器健康检查定义
- [deploy/compose.yaml](../deploy/compose.yaml) — Docker Compose 生产编排（含只读文件系统与权限加固）
- [deploy/container-nginx.conf](../deploy/container-nginx.conf) — 容器内 Nginx 运行时配置
- [deploy/host-nginx.conf](../deploy/host-nginx.conf) — 宿主机反向代理示例配置（以 `example.com` 为占位域名）
- [.github/workflows/docker.yml](../.github/workflows/docker.yml) — GitHub Actions 自动构建并推送至 GHCR 的流水线

---

## 本地构建与预览

生产部署前，建议在本地先验证完整质量门禁与静态产物。环境要求 **Node.js 24+** 与 **pnpm 11.25.0**（已在 `package.json` 的 `packageManager` 字段声明）：

```bash
# 安装依赖（严格锁定版本）
pnpm install --frozen-lockfile

# 运行完整检查：类型检查、ESLint、单元测试、生产构建
pnpm typecheck && pnpm lint && pnpm test && pnpm build

# 本地预览 dist/ 构建产物（默认监听 http://127.0.0.1:4173）
pnpm preview
```

> [!NOTE]
> 在 Windows PowerShell 环境下，若系统策略禁止直接执行 `.ps1` 脚本垫片，请使用 `corepack.cmd pnpm` 替代裸 `pnpm` 命令。

`vite.config.ts` 中配置了 `@` 路径别名（指向 `./src`）以及基于 `rolldownOptions.output.manualChunks` 的分包策略，将 `recharts`、`lucide-react` 与 `radix-ui` 拆分为独立 chunk，以提升浏览器缓存命中率。

---

## Docker 多阶段构建

[Dockerfile](../Dockerfile) 采用两阶段构建，将构建工具链与运行时镜像完全隔离：

1. **构建阶段 (`builder`)**
   - 基础镜像：`node:24.21.0-bookworm-slim`
   - 全局安装 `pnpm@11.25.0`
   - 复制 `package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml` 与 `.npmrc` 后执行 `pnpm install --frozen-lockfile`（利用构建缓存层）
   - 复制项目源码（`.dockerignore` 排除 `node_modules`、`dist`、`.git`、`.github`）
   - 在镜像构建期执行完整校验与编译：
     ```sh
     pnpm typecheck && pnpm lint && pnpm test && pnpm build
     ```
2. **运行阶段 (`nginx:1.30.6-alpine`)**
   - 移除默认站点配置，复制 [deploy/container-nginx.conf](../deploy/container-nginx.conf) 到 `/etc/nginx/conf.d/default.conf`
   - 仅从 `builder` 阶段复制 `/app/dist` 到 `/usr/share/nginx/html`
   - 暴露非特权端口 `8080`
   - 配置内置健康检查：每 `30s` 请求一次 `http://127.0.0.1:8080/healthz`（超时 `3s`，启动宽限 `5s`，重试 `3` 次）

### 手动本地构建镜像

```bash
docker build -t forme:local .
docker run --rm -p 127.0.0.1:4183:8080 forme:local
```

启动后可访问：

- 应用首页：`http://127.0.0.1:4183/`
- 健康检查：`http://127.0.0.1:4183/healthz`（返回 `ok`）

---

## 容器内 Nginx 运行策略

[deploy/container-nginx.conf](../deploy/container-nginx.conf) 针对单页应用（SPA）与静态资源缓存做了精细配置：

- **非特权监听**：监听 `8080` 端口并关闭版本指纹（`server_tokens off;`）。
- **Gzip 压缩**：开启等级 `5` 的 Gzip（最小压缩阈值 `1024` 字节），覆盖 `text/plain`、`text/css`、`application/javascript`、`application/json`、`image/svg+xml`、`application/manifest+json` 与 `font/woff2`。
- **安全响应头**：全站注入 `X-Content-Type-Options: nosniff`、`X-Frame-Options: SAMEORIGIN`、`Referrer-Policy: strict-origin-when-cross-origin` 与 `Permissions-Policy: camera=(), microphone=(), geolocation=()`。
- **分层缓存策略**：
  - `/assets/*`：Vite 生成的内容哈希文件，响应 `Cache-Control: public, max-age=31536000, immutable`，文件不存在时直接返回 `404`（避免误回退到 HTML）。
  - `/index.html`：响应 `Cache-Control: no-cache`，确保发版后浏览器第一时间感知新资源引用。
  - `/` 与其他路由：`try_files $uri $uri/ /index.html;`，保障前端路由刷新不出现 404。
- **探活端点**：`/healthz` 关闭访问日志并直接返回 `200 "ok\n"`。

---

## Docker Compose 生产编排（GHCR）

[deploy/compose.yaml](../deploy/compose.yaml) 面向使用预构建 GHCR 镜像的服务器环境，内置多项容器安全加固：

```yaml
name: forme

services:
  forme:
    image: ${FORME_IMAGE:?Set FORME_IMAGE to a published GHCR digest}
    ports:
      - "127.0.0.1:4183:8080"
    restart: unless-stopped
    read_only: true
    tmpfs:
      - /var/cache/nginx:uid=101,gid=101
      - /var/run
      - /tmp
    security_opt:
      - no-new-privileges:true
```

关键设计说明：

| 配置项 | 说明 |
| :--- | :--- |
| `FORME_IMAGE` | 强制要求显式传入已发布的 GHCR 镜像引用（推荐锁定 `@sha256:...` 摘要以确保部署可复现）。 |
| `127.0.0.1:4183:8080` | 仅绑定宿主机本地回环地址，防止绕过反代直接暴露容器端口。 |
| `read_only: true` | 容器根文件系统只读挂载，配合 `tmpfs` 为 Nginx 缓存、PID 文件和临时目录提供内存可写空间（`/var/cache/nginx` 指定 `uid=101,gid=101` 匹配 Alpine Nginx 用户）。 |
| `no-new-privileges:true` | 禁止容器内进程通过 setuid 等机制提权。 |

启动或更新服务示例：

```bash
export FORME_IMAGE="ghcr.io/<owner>/forme@sha256:<digest>"
docker compose -f deploy/compose.yaml pull
docker compose -f deploy/compose.yaml up -d
```

---

## 宿主机反向代理示例

参考 [deploy/host-nginx.conf](../deploy/host-nginx.conf)（配置中以 `example.com` 作为占位域名）：

- **HTTP 自动跳转 HTTPS**：监听 `80` 端口（IPv4/IPv6），返回 `301 https://$host$request_uri`。
- **HTTPS 终止与反代**：监听 `443 ssl http2`，配置证书路径（例如 Let's Encrypt 目录 `/etc/letsencrypt/live/example.com/`），并将流量转发至 `http://127.0.0.1:4183`。
- **转发头透传**：设置 `proxy_http_version 1.1` 及 `Host`、`X-Real-IP`、`X-Forwarded-For`、`X-Forwarded-Proto`、`Upgrade`、`Connection` 请求头。

部署前请将配置中的 `example.com` 与证书路径替换为你的实际域名与 TLS 证书文件，并执行 `nginx -t && systemctl reload nginx` 验证生效。

---

## GitHub Actions 自动镜像发布

[.github/workflows/docker.yml](../.github/workflows/docker.yml) 定义了容器镜像的自动化构建与推送流水线：

- **触发条件**：向 `main` 分支推送提交（`push`），或手动触发（`workflow_dispatch`）。
- **权限声明**：`contents: read` 与 `packages: write`。
- **推送目标**：登录 `ghcr.io`（使用 `github.actor` 与 `secrets.GITHUB_TOKEN`），自动推送两个标签：
  - `ghcr.io/${{ github.repository }}:latest`
  - `ghcr.io/${{ github.repository }}:sha-${{ github.sha }}`
- **构建缓存与 OCI 元数据**：启用 `cache-from: type=gha` 与 `cache-to: type=gha,mode=max` 加速重复构建，并写入标准的 `org.opencontainers.image.*` 镜像标签。

---

## 静态站点直出部署

如果你不需要容器化运行，也可以直接将 `pnpm build` 生成的 `dist/` 目录上传至任意静态托管平台（如 Cloudflare Pages、Netlify、Vercel、GitHub Pages 或自建对象存储 + CDN）：

1. 构建命令：`pnpm install --frozen-lockfile && pnpm build`
2. 输出目录：`dist`
3. 路由与缓存建议：将 `/assets/*` 设为长期不可变缓存，`/index.html` 设为 `no-cache` 并开启单页应用回退规则。
