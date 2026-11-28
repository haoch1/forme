import { useMemo, useState } from 'react';
import { clsx } from 'clsx';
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
}: PreviewViewportFrameProps) {
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null);
  const cssVars = useMemo(() => buildPreviewCssVars(resolved, mode), [resolved, mode]);

  const isFluid = widthPx === null;

  return (
    <section
      aria-label={`${mode === 'light' ? '亮色' : '暗色'}预览视口`}
      className={clsx(
        'flex flex-col overflow-hidden rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] shadow-[var(--studio-shadow-md)]',
        isFluid ? 'w-full min-w-0' : 'shrink-0',
      )}
      style={widthPx !== null ? { width: `${widthPx}px` } : undefined}
    >
      {/* Informative Studio Device Chrome Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3 py-1.5 text-[11.5px] text-[var(--studio-fg-muted)]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex items-center gap-1 shrink-0" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-rose-400/75" />
            <span className="h-2 w-2 rounded-full bg-amber-400/75" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/75" />
          </span>
          <span className="font-medium text-[var(--studio-fg)] truncate">
            {presetName}
          </span>
          <span
            className={clsx(
              'rounded px-1.5 py-0.5 text-[10.5px] font-medium border',
              mode === 'dark'
                ? 'border-slate-700 bg-slate-900 text-slate-200'
                : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-fg)]',
            )}
          >
            {mode === 'light' ? 'Light 亮色' : 'Dark 暗色'}
          </span>
          <span className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-1.5 py-0.5 text-[10.5px]">
            {ecosystemName}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={clsx(
              'rounded px-1.5 py-0.5 text-[10.5px] tabular-nums',
              diffCount > 0
                ? 'bg-[var(--studio-accent-soft)] text-[var(--studio-accent-soft-fg)] font-medium'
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
    <main className="flex-1 min-w-0 h-full overflow-auto bg-[var(--studio-canvas)] p-3 sm:p-4 lg:p-5">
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
          />
        ))}
      </div>
    </main>
  );
}
