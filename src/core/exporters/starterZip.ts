/**
 * Browser-side runnable Vite + React 19 + TypeScript + Tailwind v4 starter project
 * generator using fflate.zipSync.
 */

import { strToU8, zipSync } from 'fflate';
import { ECOSYSTEM_META, sanitizeTokenPrefix, type FormeConfig } from '../schema/config';
import type { ResolvedDesignSystem } from '../tokens/resolver';
import { exportEcosystemAdapter } from './adapters';
import { exportUniversalCss } from './css';
import { exportDtcgTokens } from './dtcg';
import { exportDesignSpecMarkdown } from './specMarkdown';

function slugifyProjectName(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'forme-starter';
}

function buildDynamicFaviconSvg(primaryHex: string, darkBgHex: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
  <rect x="4" y="4" width="56" height="56" rx="16" fill="${darkBgHex}" />
  <path d="M17 17.5C17 16.67 17.67 16 18.5 16H45.5C46.33 16 47 16.67 47 17.5V22.5C47 23.33 46.33 24 45.5 24H26V29.5H36C36.83 29.5 37.5 30.17 37.5 31V35C37.5 35.83 36.83 36.5 36 36.5H26V46.5C26 47.33 25.33 48 24.5 48H18.5C17.67 48 17 47.33 17 46.5V17.5Z" fill="#F8FAFC" />
  <path d="M41 36.5L47.5 43L41 49.5L34.5 43L41 36.5Z" fill="${primaryHex}" />
</svg>
`;
}

/** Build the complete virtual filesystem of a runnable starter project. */
export function buildStarterProjectFiles(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): Record<string, string> {
  const p = sanitizeTokenPrefix(config.engineering.tokenPrefix);
  const pkgName = slugifyProjectName(config.meta.projectName);
  const eco = ECOSYSTEM_META[config.meta.ecosystem];
  const adapter = exportEcosystemAdapter(config.meta.ecosystem, config, resolved);
  const universalCss = exportUniversalCss(config, resolved);
  const dtcgJson = exportDtcgTokens(config, resolved);
  const specMd = exportDesignSpecMarkdown(config, resolved);

  const packageJson = JSON.stringify(
    {
      name: pkgName,
      version: '0.1.0',
      private: true,
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'tsc -b && vite build',
        preview: 'vite preview',
        typecheck: 'tsc --noEmit',
      },
      dependencies: {
        clsx: '^2.1.1',
        'lucide-react': '^1.0.0',
        react: '^19.1.0',
        'react-dom': '^19.1.0',
      },
      devDependencies: {
        '@tailwindcss/vite': '^4.1.0',
        '@types/react': '^19.1.0',
        '@types/react-dom': '^19.1.0',
        '@vitejs/plugin-react': '^4.4.0',
        tailwindcss: '^4.1.0',
        typescript: '^5.8.0',
        vite: '^6.3.0',
      },
    },
    null,
    2,
  );

  const viteConfigTs = `import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
`;

  const tsconfigJson = JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2022',
        lib: ['ES2022', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        skipLibCheck: true,
        moduleResolution: 'bundler',
        allowImportingTsExtensions: true,
        isolatedModules: true,
        noEmit: true,
        jsx: 'react-jsx',
        strict: true,
      },
      include: ['src'],
    },
    null,
    2,
  );

  const indexHtml = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${config.meta.projectName} — Forme Design System</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;

  const primitivesTsx = `import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes } from 'react';
import { clsx } from 'clsx';

export function Card({
  className,
  style,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx(className)}
      style={{
        backgroundColor: 'var(--${p}-surface)',
        color: 'var(--${p}-fg)',
        border: 'var(--${p}-border-width) solid var(--${p}-border)',
        borderRadius: 'var(--${p}-radius-card)',
        boxShadow: 'var(--${p}-shadow-sm)',
        padding: 'var(--${p}-card-padding)',
        ...style,
      }}
      {...props}
    />
  );
}

export function Button({
  variant = '${config.components.buttonVariant === 'outline' ? 'outline' : config.components.buttonVariant === 'soft' ? 'soft' : 'solid'}',
  className,
  style,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'solid' | 'soft' | 'outline';
}) {
  const palette =
    variant === 'solid'
      ? {
          backgroundColor: 'var(--${p}-primary)',
          color: 'var(--${p}-primary-fg)',
          border: 'var(--${p}-border-width) solid var(--${p}-primary)',
        }
      : variant === 'soft'
        ? {
            backgroundColor: 'var(--${p}-primary-soft)',
            color: 'var(--${p}-primary-soft-fg)',
            border: 'var(--${p}-border-width) solid transparent',
          }
        : {
            backgroundColor: 'transparent',
            color: 'var(--${p}-fg)',
            border: 'var(--${p}-border-width) solid var(--${p}-border-strong)',
          };

  return (
    <button
      className={clsx('${p}-focus inline-flex items-center justify-center gap-2 px-4 font-medium cursor-pointer', className)}
      style={{
        height: 'var(--${p}-control-md)',
        borderRadius: 'var(--${p}-radius-control)',
        fontSize: 'var(--${p}-text-sm)',
        transition: 'all var(--${p}-duration-fast) var(--${p}-ease)',
        ...palette,
        ...style,
      }}
      {...props}
    />
  );
}

export function Input({
  className,
  style,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={clsx('${p}-focus w-full px-3 outline-none', className)}
      style={{
        height: 'var(--${p}-control-md)',
        backgroundColor: 'var(--${p}-surface)',
        color: 'var(--${p}-fg)',
        border: 'var(--${p}-border-width) solid var(--${p}-border-strong)',
        borderRadius: 'var(--${p}-radius-control)',
        fontSize: 'var(--${p}-text-sm)',
        ...style,
      }}
      {...props}
    />
  );
}

export function Badge({
  tone = 'primary',
  className,
  style,
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  tone?: 'primary' | 'success' | 'warning' | 'danger';
}) {
  const colors =
    tone === 'success'
      ? { bg: 'var(--${p}-success-soft)', fg: 'var(--${p}-success-soft-fg)' }
      : tone === 'warning'
        ? { bg: 'var(--${p}-warning-soft)', fg: 'var(--${p}-warning-soft-fg)' }
        : tone === 'danger'
          ? { bg: 'var(--${p}-danger-soft)', fg: 'var(--${p}-danger-soft-fg)' }
          : { bg: 'var(--${p}-primary-soft)', fg: 'var(--${p}-primary-soft-fg)' };

  return (
    <span
      className={clsx('inline-flex items-center px-2.5 py-0.5 text-xs font-medium', className)}
      style={{
        backgroundColor: colors.bg,
        color: colors.fg,
        borderRadius: 'var(--${p}-radius-badge)',
        ...style,
      }}
      {...props}
    />
  );
}
`;

  const appTsx = `import { useState } from 'react';
import { Badge, Button, Card, Input } from './components/DesignPrimitives';

export default function App() {
  const [dark, setDark] = useState(${config.color.mode === 'dark'});
  const [query, setQuery] = useState('');

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--${p}-canvas)',
        color: 'var(--${p}-fg)',
        fontFamily: 'var(--${p}-font-sans)',
        padding: 'var(--${p}-page-padding)',
      }}
    >
      <div style={{ maxWidth: 920, margin: '0 auto', display: 'grid', gap: 20 }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: 'var(--${p}-text-2xl)', fontWeight: 'var(--${p}-heading-weight)' }}>
              ${config.meta.projectName}
            </h1>
            <p style={{ color: 'var(--${p}-fg-muted)', fontSize: 'var(--${p}-text-sm)' }}>
              预设基底：${config.meta.presetId} · 目标生态：${eco.name}
            </p>
          </div>
          <Button variant="outline" onClick={toggleTheme}>
            {dark ? '切换亮色模式' : '切换暗色模式'}
          </Button>
        </header>

        <Card>
          <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
            <Badge>Brand Primary</Badge>
            <Badge tone="success">WCAG ${config.engineering.wcagTarget}</Badge>
            <Badge tone="warning">Paradigm: ${config.surface.paradigm}</Badge>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 220 }}>
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="输入搜索条件，验证输入框与聚焦环令牌..."
              />
            </div>
            <Button>立即执行</Button>
            <Button variant="soft">次要操作</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
`;

  const mainTsxImports = [
    "import { StrictMode } from 'react';",
    "import { createRoot } from 'react-dom/client';",
    "import './styles/tokens.css';",
  ];
  if (
    adapter.language === 'css' &&
    adapter.filename !== 'src/styles/tokens.css' &&
    adapter.filename.startsWith('src/')
  ) {
    mainTsxImports.push(`import './${adapter.filename.slice(4)}';`);
  }
  mainTsxImports.push("import App from './App.tsx';");
  if (config.color.mode === 'dark') {
    mainTsxImports.push("document.documentElement.setAttribute('data-theme', 'dark');");
  }
  mainTsxImports.push(
    '',
    "createRoot(document.getElementById('root')!).render(",
    '  <StrictMode>',
    '    <App />',
    '  </StrictMode>,',
    ');',
    '',
  );

  const agentsMd = `# AGENTS.md — ${config.meta.projectName}

本项目采用 **Forme v2** 编译的统一设计系统令牌（预设 \`${config.meta.presetId}\`，目标生态 \`${eco.name}\`）。

## AI 编程助手强制约定

1. 阅读 [DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) 与 [tokens.dtcg.json](tokens/tokens.dtcg.json) 获取完整色彩、排版、圆角与表单规则。
2. 所有样式与组件必须通过 \`var(--${p}-*)\` 或 \`${adapter.filename}\` 中的主题令牌引用色彩与尺寸，禁止硬编码 Hex 颜色或魔法数字。
3. 保持 \`[data-theme="dark"]\` 明暗双模式一致性，所有数据与表格金额强制开启 \`tabular-nums\`（\`.${p}-tabular\`）。
`;

  const readmeMd = `# ${config.meta.projectName}

由 **Forme v2** 导出的独立设计系统工程模板（生态：**${eco.name}** · 预设：**${config.meta.presetId}**）。

## 快速启动

\`\`\`bash
pnpm install
pnpm dev
\`\`\`

## 内置产物清单

- \`src/styles/tokens.css\` — 通用 CSS 自定义属性（\`--${p}-*\`）
- \`${adapter.filename}\` — ${eco.name} 专用主题配置
- \`tokens/tokens.dtcg.json\` — W3C DTCG v2025.10 标准设计令牌
- \`docs/DESIGN_SYSTEM.md\` — 完整中文设计系统规范与 AI 协作准则
- \`AGENTS.md\` — 面向 AI 编程助手的工程约束文件
- \`forme.config.json\` — 可重新导入 Forme 工作台的完整配置文件
`;

  const files: Record<string, string> = {
    'package.json': packageJson,
    'vite.config.ts': viteConfigTs,
    'tsconfig.json': tsconfigJson,
    'index.html': indexHtml,
    'public/favicon.svg': buildDynamicFaviconSvg(
      resolved.light.semantic.primary,
      resolved.dark.semantic.canvas,
    ),
    'src/styles/tokens.css': universalCss,
    'tokens/tokens.dtcg.json': dtcgJson,
    'docs/DESIGN_SYSTEM.md': specMd,
    'AGENTS.md': agentsMd,
    'forme.config.json': JSON.stringify(config, null, 2),
    'README.md': readmeMd,
    'src/components/DesignPrimitives.tsx': primitivesTsx,
    'src/App.tsx': appTsx,
    'src/main.tsx': mainTsxImports.join('\n'),
  };

  if (adapter.filename !== 'src/styles/tokens.css') {
    files[adapter.filename] = adapter.code;
  }
  if (
    adapter.secondaryFilename &&
    adapter.secondaryCode &&
    !(adapter.secondaryFilename in files)
  ) {
    files[adapter.secondaryFilename] = adapter.secondaryCode;
  }

  return files;
}

/** Package all starter project files into a compressed ZIP archive (Uint8Array). */
export function createStarterZipBytes(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): Uint8Array {
  const files = buildStarterProjectFiles(config, resolved);
  const zippable: Record<string, Uint8Array> = {};
  for (const [path, content] of Object.entries(files)) {
    zippable[path] = strToU8(content);
  }
  return zipSync(zippable, { level: 6 });
}
