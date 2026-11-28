import { unzipSync, strFromU8 } from 'fflate';
import { describe, expect, it } from 'vitest';
import {
  ADAPTER_TARGETS,
  PRESETS,
  buildPreviewCssVars,
  createStarterZipBytes,
  exportDesignSpecMarkdown,
  exportDtcgTokens,
  exportEcosystemAdapter,
  exportTailwindV4Css,
  exportUniversalCss,
  getDefaultConfig,
  mergeConfig,
  resolveDesignSystem,
  sanitizeTokenPrefix,
} from '@/core';

describe('Presets, Token Resolver & Exporters', () => {
  it('resolves all 12 curated presets and generates scoped --fm-* preview variables', () => {
    expect(PRESETS).toHaveLength(12);
    for (const preset of PRESETS) {
      const resolved = resolveDesignSystem(preset.config);
      const vars = buildPreviewCssVars(resolved, preset.config.color.mode);
      expect(vars['--fm-canvas']).toMatch(/^#[0-9a-f]{6}$/);
      expect(vars['--fm-primary']).toMatch(/^#[0-9a-f]{6}$/);
      expect(vars['--fm-chart-8']).toMatch(/^#[0-9a-f]{6}$/);
      expect(vars['--fm-primary-12']).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('exports valid W3C DTCG v2025.10 JSON tokens', () => {
    const config = getDefaultConfig();
    const resolved = resolveDesignSystem(config);
    const json = exportDtcgTokens(config, resolved);
    const parsed = JSON.parse(json) as {
      $schema: string;
      color: { light: { primary: { $type: string; $value: { colorSpace: string; hex: string } } } };
      scale: { light: { primary: Record<string, { $type: string }> } };
      motion: { easing: { default: { $type: string; $value: number[] } } };
    };

    expect(parsed.$schema).toContain('2025.10');
    expect(parsed.color.light.primary.$type).toBe('color');
    expect(parsed.color.light.primary.$value.colorSpace).toBe('oklch');
    expect(parsed.color.light.primary.$value.hex).toMatch(/^#[0-9a-f]{6}$/);
    expect(parsed.scale.light.primary['9'].$type).toBe('color');
    expect(parsed.motion.easing.default.$type).toBe('cubicBezier');
    expect(parsed.motion.easing.default.$value).toHaveLength(4);
  });

  it('honors sanitized custom tokenPrefix and reduced motion in Universal CSS', () => {
    expect(sanitizeTokenPrefix('  Acme UI !! ')).toBe('acme-ui');
    expect(sanitizeTokenPrefix('123--')).toBe('fm');

    const config = mergeConfig(getDefaultConfig(), {
      engineering: {
        tokenPrefix: 'Acme App',
        respectReducedMotion: true,
      },
    });
    const resolved = resolveDesignSystem(config);
    const css = exportUniversalCss(config, resolved);

    expect(css).toContain('--acme-app-primary:');
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('.acme-app-tabular');
  });

  it('generates Tailwind CSS v4 stylesheet with @theme inline and dark variant', () => {
    const config = getDefaultConfig();
    const resolved = resolveDesignSystem(config);
    const tw = exportTailwindV4Css(config, resolved);

    expect(tw).toContain('@import "tailwindcss";');
    expect(tw).toContain('@custom-variant dark');
    expect(tw).toContain('@theme inline');
    expect(tw).toContain('--color-brand-500:');
  });

  it('generates production-ready code for all 13 ecosystem adapters without NaN or undefined', () => {
    const config = getDefaultConfig();
    const resolved = resolveDesignSystem(config);

    expect(ADAPTER_TARGETS).toHaveLength(13);
    for (const target of ADAPTER_TARGETS) {
      const result = exportEcosystemAdapter(target.id, config, resolved);
      expect(result.filename.length).toBeGreaterThan(3);
      expect(result.code.length).toBeGreaterThan(100);
      expect(result.code).not.toContain('undefined');
      expect(result.code).not.toContain('NaN');
    }
  });

  it('exports comprehensive Chinese DESIGN_SYSTEM.md specification', () => {
    const config = getDefaultConfig();
    const resolved = resolveDesignSystem(config);
    const md = exportDesignSpecMarkdown(config, resolved);

    expect(md).toContain('# Linear Precision');
    expect(md).toContain('WCAG 2.1 + APCA');
    expect(md).toContain('AI 编程助手协作指令');
    expect(md).not.toContain('${prefix}');
  });

  it('builds a valid runnable Vite + React 19 starter ZIP via fflate', () => {
    const config = mergeConfig(getDefaultConfig(), {
      meta: {
        projectName: 'Acme Console',
        ecosystem: 'antd',
      },
    });
    const resolved = resolveDesignSystem(config);
    const zipBytes = createStarterZipBytes(config, resolved);

    expect(zipBytes).toBeInstanceOf(Uint8Array);
    expect(zipBytes.byteLength).toBeGreaterThan(2000);

    const unzipped = unzipSync(zipBytes);
    const fileList = Object.keys(unzipped);

    const requiredFiles = [
      'package.json',
      'vite.config.ts',
      'tsconfig.json',
      'index.html',
      'public/favicon.svg',
      'src/styles/tokens.css',
      'src/theme/antdTheme.ts',
      'tokens/tokens.dtcg.json',
      'docs/DESIGN_SYSTEM.md',
      'AGENTS.md',
      'forme.config.json',
      'README.md',
      'src/components/DesignPrimitives.tsx',
      'src/App.tsx',
      'src/main.tsx',
    ];

    for (const path of requiredFiles) {
      expect(fileList).toContain(path);
    }

    const pkg = JSON.parse(strFromU8(unzipped['package.json'])) as {
      name: string;
      dependencies: Record<string, string>;
    };
    expect(pkg.name).toBe('acme-console');
    expect(pkg.dependencies.react).toBeDefined();

    const importedCfg = JSON.parse(strFromU8(unzipped['forme.config.json'])) as {
      schemaVersion: number;
      meta: { projectName: string };
    };
    expect(importedCfg.schemaVersion).toBe(2);
    expect(importedCfg.meta.projectName).toBe('Acme Console');
  });
});
