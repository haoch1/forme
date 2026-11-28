import { useMemo, useState } from 'react';
import { clsx } from 'clsx';
import { Moon, Sun } from 'lucide-react';
import {
  ECOSYSTEM_META,
  buildPreviewCssVars,
  diffConfigFromPreset,
  getPresetById,
  type FormeConfig,
  type ResolvedDesignSystem,
} from '@/core';
import {
  ComponentsView,
  ExportHubView,
  OverviewView,
  PreviewPortalContext,
  PreviewToastProvider,
  TemplatesView,
  TokensAuditView,
} from '@/preview';
import { useFormeStore, type WorkbenchTab } from '@/store/useFormeStore';
import { SPLIT_COMPARE_TABS, VIEWPORT_OPTIONS } from './utils';

export interface PreviewStageProps {
  config: FormeConfig;
  resolved: ResolvedDesignSystem;
}

function ActivePreviewContent({
  tab,
  config,
  resolved,
  mode,
}: {
  tab: WorkbenchTab;
  config: FormeConfig;
  resolved: ResolvedDesignSystem;
  mode: 'light' | 'dark';
}) {
  switch (tab) {
    case 'overview':
      return <OverviewView config={config} resolved={resolved} mode={mode} />;
    case 'components':
      return <ComponentsView config={config} resolved={resolved} mode={mode} />;
    case 'templates':
      return <TemplatesView config={config} resolved={resolved} mode={mode} />;
    case 'tokens':
      return <TokensAuditView config={config} resolved={resolved} mode={mode} />;
    case 'export':
      return <ExportHubView config={config} resolved={resolved} mode={mode} />;
  }
}

interface PreviewViewportFrameProps {
  config: FormeConfig;
  resolved: ResolvedDesignSystem;
  mode: 'light' | 'dark';
  activeTab: WorkbenchTab;
  widthPx: number | null;
  widthLabel: string;
  presetName: string;
  ecosystemName: string;
  diffCount: number;
  splitActive: boolean;
  primaryHex: string;
  onToggleMode?: () => void;
}

function PreviewViewportFrame({
  config,
  resolved,
  mode,
  activeTab,
  widthPx,
  widthLabel,
  presetName,
  ecosystemName,
  diffCount,
  splitActive,
  primaryHex,
  onToggleMode,
}: PreviewViewportFrameProps) {
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null);
  const cssVars = useMemo(() => buildPreviewCssVars(resolved, mode), [resolved, mode]);

  const isFluid = widthPx === null;

  return (
    <section
      aria-label={`${mode === 'light' ? '亮色' : '暗色'}预览视口`}
      className={clsx(
        'flex flex-col overflow-hidden rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] shadow-[var(--studio-shadow-md)]',
        isFluid ? 'w-full min-w-0' : 'shrink-0',
      )}
      style={widthPx !== null ? { width: `${widthPx}px` } : undefined}
    >
      {/* Authentic Studio Artboard Chrome Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-1.5 text-[11.5px] text-[var(--studio-fg-muted)]">
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/15 dark:ring-white/20"
            style={{ backgroundColor: primaryHex }}
          />
          <span className="font-medium text-[var(--studio-fg)] truncate">
            {presetName}
          </span>
          {onToggleMode ? (
            <button
              type="button"
              onClick={onToggleMode}
              title="点击快速切换预览明暗模式"
              aria-label={`快速切换预览明暗模式（当前：${mode === 'light' ? 'Light 亮色' : 'Dark 暗色'}）`}
              className={clsx(
                'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10.5px] font-medium border transition-colors cursor-pointer',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]',
                mode === 'dark'
                  ? 'border-zinc-700 bg-zinc-900 text-zinc-100 hover:bg-zinc-800'
                  : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-fg)] hover:bg-[var(--studio-hover)]',
              )}
            >
              {mode === 'light' ? <Sun size={11} /> : <Moon size={11} />}
              <span>{mode === 'light' ? 'Light 亮色' : 'Dark 暗色'}</span>
            </button>
          ) : (
            <span
              className={clsx(
                'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10.5px] font-medium border',
                mode === 'dark'
                  ? 'border-zinc-700 bg-zinc-900 text-zinc-100'
                  : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-fg)]',
              )}
            >
              {mode === 'light' ? <Sun size={11} /> : <Moon size={11} />}
              <span>{mode === 'light' ? 'Light 亮色' : 'Dark 暗色'}</span>
            </span>
          )}
          <span className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-1.5 py-0.5 text-[10.5px] text-[var(--studio-fg-muted)]">
            {ecosystemName}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={clsx(
              'rounded px-1.5 py-0.5 text-[10.5px] tabular-nums',
              diffCount > 0
                ? 'border border-[var(--studio-border)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent-soft-fg)] font-medium'
                : 'text-[var(--studio-fg-subtle)]',
            )}
          >
            {diffCount > 0 ? `已调优 ${diffCount} 项` : '与预设一致'}
          </span>
          <span className="font-mono text-[10.5px] text-[var(--studio-fg-subtle)] tabular-nums">
            {splitActive && isFluid ? '50% 分栏' : widthLabel}
          </span>
        </div>
      </div>

      {/* Live Scoped Design System Preview Area */}
      <div
        data-forme-preview=""
        data-paradigm={config.surface.paradigm}
        data-mode={mode}
        data-focus-ring={config.surface.focusRing}
        data-tabular={config.typography.tabularNums ? 'true' : 'false'}
        className={clsx(
          'relative min-h-[640px] w-full flex-1 overflow-x-clip',
          config.typography.cjkOpticalSpacing && 'fm-cjk-text',
        )}
        style={cssVars as React.CSSProperties}
      >
        <PreviewPortalContext.Provider value={portalEl}>
          <PreviewToastProvider config={config}>
            <ActivePreviewContent
              tab={activeTab}
              config={config}
              resolved={resolved}
              mode={mode}
            />
            <div ref={setPortalEl} className="relative z-50" />
          </PreviewToastProvider>
        </PreviewPortalContext.Provider>
      </div>
    </section>
  );
}

export function PreviewStage({ config, resolved }: PreviewStageProps) {
  const activeTab = useFormeStore((s) => s.activeTab);
  const viewport = useFormeStore((s) => s.viewport);
  const splitCompare = useFormeStore((s) => s.splitCompare);
  const updateConfig = useFormeStore((s) => s.updateConfig);

  const splitActive = splitCompare && SPLIT_COMPARE_TABS.has(activeTab);
  const vpMeta =
    VIEWPORT_OPTIONS.find((item) => item.id === viewport) ?? VIEWPORT_OPTIONS[0];

  const activePreset = getPresetById(config.meta.presetId);
  const presetName = activePreset?.name ?? config.meta.presetId;
  const ecosystemName = ECOSYSTEM_META[config.meta.ecosystem].shortName;
  const diffCount = useMemo(() => diffConfigFromPreset(config).length, [config]);

  const modesToRender: readonly ('light' | 'dark')[] = splitActive
    ? ['light', 'dark']
    : [config.color.mode];

  const isFluid = vpMeta.widthPx === null;

  return (
    <main className="flex-1 min-w-0 h-full overflow-auto bg-[var(--studio-canvas)] studio-dot-grid p-3 sm:p-4 lg:p-5">
      <div
        className={clsx(
          'mx-auto',
          splitActive
            ? isFluid
              ? 'grid grid-cols-1 xl:grid-cols-2 gap-4 w-full items-start'
              : 'flex gap-5 items-start w-max'
            : isFluid
              ? 'w-full'
              : 'flex justify-center w-max min-w-full',
        )}
      >
        {modesToRender.map((mode) => (
          <PreviewViewportFrame
            key={mode}
            config={config}
            resolved={resolved}
            mode={mode}
            activeTab={activeTab}
            widthPx={vpMeta.widthPx}
            widthLabel={vpMeta.widthLabel}
            presetName={presetName}
            ecosystemName={ecosystemName}
            diffCount={diffCount}
            splitActive={splitActive}
            primaryHex={resolved[mode].scales.primary.steps[9]}
            onToggleMode={
              !splitActive
                ? () =>
                    updateConfig({
                      color: { mode: config.color.mode === 'light' ? 'dark' : 'light' },
                    })
                : undefined
            }
          />
        ))}
      </div>
    </main>
  );
}
