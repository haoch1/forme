import { createStarterZipBytes, type FormeConfig, type ResolvedDesignSystem } from '@/core';
import type { WorkbenchTab, ViewportMode } from '@/store/useFormeStore';

export interface WorkbenchTabMeta {
  id: WorkbenchTab;
  label: string;
  englishLabel: string;
  description: string;
}

export const WORKBENCH_TABS: readonly WorkbenchTabMeta[] = [
  {
    id: 'overview',
    label: '总览画布',
    englishLabel: 'Overview',
    description: '实时呈现排版、材质、色板与典型交互概览',
  },
  {
    id: 'components',
    label: '组件全集',
    englishLabel: 'Components',
    description: '交互式验证表单、按钮、表格、弹窗与反馈规范',
  },
  {
    id: 'templates',
    label: '应用样板',
    englishLabel: 'Templates',
    description: 'SaaS 控制台、AI 协同、内容阅读与数据大屏样板',
  },
  {
    id: 'tokens',
    label: '令牌审计',
    englishLabel: 'Tokens Audit',
    description: '检查 12 阶 OKLCH 色板与 WCAG 2.1 / APCA 对比度',
  },
  {
    id: 'export',
    label: '多生态导出',
    englishLabel: 'Export Hub',
    description: '导出 W3C DTCG、Tailwind v4 与 13 种框架主题适配器',
  },
];

export interface ViewportOptionMeta {
  id: ViewportMode;
  label: string;
  widthLabel: string;
  widthPx: number | null;
}

export const VIEWPORT_OPTIONS: readonly ViewportOptionMeta[] = [
  { id: 'fluid', label: '自适应', widthLabel: '100%', widthPx: null },
  { id: 'desktop', label: '桌面', widthLabel: '1280px', widthPx: 1280 },
  { id: 'tablet', label: '平板', widthLabel: '768px', widthPx: 768 },
  { id: 'mobile', label: '手机', widthLabel: '390px', widthPx: 390 },
];

export const SPLIT_COMPARE_TABS = new Set<WorkbenchTab>([
  'overview',
  'components',
  'tokens',
]);

export function slugifyProjectName(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'forme';
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below.
    }
  }

  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', 'true');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  let ok: boolean;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

export function downloadStarterZip(
  config: FormeConfig,
  resolved: ResolvedDesignSystem,
): string {
  const bytes = createStarterZipBytes(config, resolved);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: 'application/zip' });
  const slug = slugifyProjectName(config.meta.projectName);
  const filename = `${slug}-forme-starter.zip`;

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
