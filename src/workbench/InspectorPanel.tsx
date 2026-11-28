import { useMemo, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { Dialog } from 'radix-ui';
import {
  Check,
  Component,
  FileJson,
  LayoutGrid,
  Layers,
  Link2,
  Palette,
  RotateCcw,
  Search,
  Type,
  Upload,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import {
  encodeConfigToHash,
  type ContrastAuditReport,
  type FormeConfig,
  type ResolvedDesignSystem,
} from '@/core';
import { useFormeStore, type InspectorPillar } from '@/store/useFormeStore';
import { copyTextToClipboard } from './utils';
import {
  PILLAR_LIST,
  SEARCHABLE_SETTINGS,
  matchSearchQuery,
  type SearchableSetting,
} from './pillars/catalog';
import { QuickPanel } from './pillars/QuickPanel';
import { PresetsPillar } from './pillars/PresetsPillar';
import { ColorPillar } from './pillars/ColorPillar';
import { TypographyPillar } from './pillars/TypographyPillar';
import { SurfacePillar } from './pillars/SurfacePillar';
import { LayoutPillar } from './pillars/LayoutPillar';
import { IconMotionPillar } from './pillars/IconMotionPillar';
import { ComponentsPillar } from './pillars/ComponentsPillar';

export interface InspectorPanelProps {
  config: FormeConfig;
  resolved: ResolvedDesignSystem;
  audit: ContrastAuditReport;
  onCloseMobile?: () => void;
}

const PILLAR_ICONS: Record<InspectorPillar, typeof Wand2> = {
  presets: Wand2,
  color: Palette,
  typography: Type,
  surface: Layers,
  layout: LayoutGrid,
  iconMotion: Zap,
  components: Component,
};

export function InspectorPanel({
  config,
  resolved,
  audit,
  onCloseMobile,
}: InspectorPanelProps) {
  const inspectorMode = useFormeStore((s) => s.inspectorMode);
  const activePillar = useFormeStore((s) => s.activePillar);
  const updateConfig = useFormeStore((s) => s.updateConfig);
  const applyPreset = useFormeStore((s) => s.applyPreset);
  const randomize = useFormeStore((s) => s.randomize);
  const resetToPreset = useFormeStore((s) => s.resetToPreset);
  const importConfigJson = useFormeStore((s) => s.importConfigJson);
  const setViewState = useFormeStore((s) => s.setViewState);

  const [searchQuery, setSearchQuery] = useState('');
  const [highlightSettingId, setHighlightSettingId] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [resetFlash, setResetFlash] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return [];
    return SEARCHABLE_SETTINGS.filter((item) => matchSearchQuery(item, q));
  }, [searchQuery]);

  const matchCountByPillar = useMemo(() => {
    const map = new Map<InspectorPillar, number>();
    for (const item of searchMatches) {
      map.set(item.pillar, (map.get(item.pillar) ?? 0) + 1);
    }
    return map;
  }, [searchMatches]);

  const activePillarMeta =
    PILLAR_LIST.find((p) => p.id === activePillar) ?? PILLAR_LIST[0];

  const handleSearchChange = (nextQuery: string) => {
    setSearchQuery(nextQuery);
    const trimmed = nextQuery.trim();
    if (!trimmed) {
      setHighlightSettingId(null);
      return;
    }
    const matches = SEARCHABLE_SETTINGS.filter((item) =>
      matchSearchQuery(item, trimmed),
    );
    if (matches.length > 0) {
      const first = matches[0];
      const hasCurrentPillarMatch = matches.some((m) => m.pillar === activePillar);
      setHighlightSettingId(first.id);
      if (inspectorMode === 'expert' && !hasCurrentPillarMatch) {
        setViewState({ activePillar: first.pillar });
      }
    } else {
      setHighlightSettingId(null);
    }
  };

  const jumpToSetting = (item: SearchableSetting) => {
    setViewState({ inspectorMode: 'expert', activePillar: item.pillar });
    setHighlightSettingId(item.id);
  };

  const handleCopyShareLink = async () => {
    const hash = encodeConfigToHash(config);
    window.history.replaceState(null, '', hash);
    const ok = await copyTextToClipboard(window.location.href);
    if (ok) {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 1800);
    }
  };

  const handleResetPreset = () => {
    resetToPreset();
    setResetFlash(true);
    window.setTimeout(() => setResetFlash(false), 1500);
  };

  const handleImportSubmit = () => {
    const res = importConfigJson(importText);
    if (!res.ok) {
      setImportError(res.error ?? '导入失败，请检查 JSON 格式。');
      return;
    }
    setImportError(null);
    setImportOpen(false);
    setImportText('');
  };

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setImportText(text);
      setImportError(null);
    };
    reader.readAsText(file);
  };

  const wcagHealthy = audit.failedCount === 0;

  return (
    <aside
      aria-label="设计系统属性检视器"
      className="flex h-full w-full flex-col bg-[var(--studio-surface)] text-[var(--studio-fg)] text-[13px]"
    >
      {/* Top Search + Mode Toggle */}
      <div className="shrink-0 space-y-2.5 border-b border-[var(--studio-border)] p-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              size={14}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--studio-fg-subtle)]"
            />
            <input
              type="text"
              aria-label="搜索设计令牌或配置项"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="搜索配置项（如：圆角、OKLCH、字体、表格...）"
              className="h-8 w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] pl-8 pr-7 text-[12.5px] text-[var(--studio-fg)] placeholder:text-[var(--studio-fg-subtle)] focus:border-[var(--studio-accent)] focus:bg-[var(--studio-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--studio-ring)]"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="清空搜索"
                onClick={() => handleSearchChange('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--studio-fg-subtle)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] cursor-pointer"
              >
                <X size={12} />
              </button>
            )}
          </div>
          {onCloseMobile && (
            <button
              type="button"
              aria-label="关闭配置抽屉"
              onClick={onCloseMobile}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--studio-border)] text-[var(--studio-fg-muted)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] cursor-pointer"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Search Matches Quick Jump */}
        {searchQuery.trim() && (
          <div className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-2">
            {searchMatches.length === 0 ? (
              <p className="text-[11.5px] text-[var(--studio-fg-subtle)]">
                未找到匹配 “{searchQuery.trim()}” 的配置项。
              </p>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[var(--studio-fg-subtle)]">
                  <span>找到 {searchMatches.length} 项配置</span>
                  <span>点击直达高亮</span>
                </div>
                <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                  {searchMatches.slice(0, 12).map((item) => {
                    const pillarLabel =
                      PILLAR_LIST.find((p) => p.id === item.pillar)?.shortLabel ?? '';
                    const isCurrent =
                      inspectorMode === 'expert' && highlightSettingId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => jumpToSetting(item)}
                        className={clsx(
                          'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] border transition-colors cursor-pointer',
                          isCurrent
                            ? 'border-[var(--studio-accent)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent-soft-fg)] font-medium'
                            : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-fg)] hover:border-[var(--studio-border-strong)]',
                        )}
                      >
                        <span className="text-[10px] text-[var(--studio-fg-subtle)]">
                          {pillarLabel}
                        </span>
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quick / Expert Segmented Mode Switcher */}
        <div
          role="tablist"
          aria-label="检视器模式"
          className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={inspectorMode === 'quick'}
            onClick={() => setViewState({ inspectorMode: 'quick' })}
            className={clsx(
              'h-7 rounded-[6px] text-[12px] font-medium transition-colors cursor-pointer',
              inspectorMode === 'quick'
                ? 'bg-[var(--studio-surface)] text-[var(--studio-fg)] shadow-[var(--studio-shadow-sm)]'
                : 'text-[var(--studio-fg-muted)] hover:text-[var(--studio-fg)]',
            )}
          >
            精简模式 (Quick)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={inspectorMode === 'expert'}
            onClick={() => setViewState({ inspectorMode: 'expert' })}
            className={clsx(
              'h-7 rounded-[6px] text-[12px] font-medium transition-colors cursor-pointer',
              inspectorMode === 'expert'
                ? 'bg-[var(--studio-surface)] text-[var(--studio-fg)] shadow-[var(--studio-shadow-sm)]'
                : 'text-[var(--studio-fg-muted)] hover:text-[var(--studio-fg)]',
            )}
          >
            专业 7 支柱 (Expert)
          </button>
        </div>
      </div>

      {/* Inspector Body: Quick Single Pane OR Expert 56px Vertical Rail + Pane */}
      {inspectorMode === 'quick' ? (
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5">
          <QuickPanel
            config={config}
            updateConfig={updateConfig}
            applyPreset={applyPreset}
            onRandomize={randomize}
            onEcosystemSelect={(ecosystem) => setViewState({ exportFormat: ecosystem })}
            onSwitchToExpert={() => setViewState({ inspectorMode: 'expert' })}
          />
        </div>
      ) : (
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Sleek 56px Left Vertical Icon Rail */}
          <nav
            role="tablist"
            aria-label="七大设计系统支柱"
            aria-orientation="vertical"
            className="flex w-[56px] shrink-0 flex-col gap-1 overflow-y-auto border-r border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-1 py-2"
          >
            {PILLAR_LIST.map((pillar) => {
              const active = pillar.id === activePillar;
              const Icon = PILLAR_ICONS[pillar.id];
              const matchCount = matchCountByPillar.get(pillar.id) ?? 0;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  title={`${pillar.label} (${pillar.englishLabel})`}
                  onClick={() => setViewState({ activePillar: pillar.id })}
                  className={clsx(
                    'relative flex flex-col items-center justify-center gap-1 rounded-md border py-2 px-1 text-center transition-colors cursor-pointer',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]',
                    active
                      ? 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-fg)] shadow-[var(--studio-shadow-sm)]'
                      : 'border-transparent text-[var(--studio-fg-muted)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)]',
                  )}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-[2.5px] rounded-r-full bg-[var(--studio-accent)]"
                    />
                  )}
                  <Icon size={15} strokeWidth={active ? 2 : 1.75} className="shrink-0" />
                  <span className="text-[10.5px] leading-none font-medium tracking-tight">
                    {pillar.shortLabel}
                  </span>
                  {matchCount > 0 && (
                    <span
                      aria-label={`${matchCount} 项匹配`}
                      className="absolute top-1 right-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[var(--studio-accent)] px-1 text-[9px] font-semibold leading-none text-[var(--studio-accent-fg)] tabular-nums"
                    >
                      {matchCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Scrollable Pillar Content */}
          <div className="flex flex-1 min-w-0 flex-col overflow-hidden">
            <div className="shrink-0 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-[var(--studio-fg)]">
                  {activePillarMeta.label}
                </span>
                <span className="text-[10.5px] font-mono text-[var(--studio-fg-subtle)] truncate">
                  {activePillarMeta.englishLabel}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] leading-snug text-[var(--studio-fg-subtle)]">
                {activePillarMeta.description}
              </p>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-3">
              {activePillar === 'presets' && (
                <PresetsPillar
                  config={config}
                  updateConfig={updateConfig}
                  applyPreset={applyPreset}
                  onEcosystemSelect={(ecosystem) =>
                    setViewState({ exportFormat: ecosystem })
                  }
                  highlightSettingId={highlightSettingId}
                />
              )}
              {activePillar === 'color' && (
                <ColorPillar
                  config={config}
                  resolved={resolved}
                  updateConfig={updateConfig}
                  highlightSettingId={highlightSettingId}
                />
              )}
              {activePillar === 'typography' && (
                <TypographyPillar
                  config={config}
                  updateConfig={updateConfig}
                  highlightSettingId={highlightSettingId}
                />
              )}
              {activePillar === 'surface' && (
                <SurfacePillar
                  config={config}
                  updateConfig={updateConfig}
                  highlightSettingId={highlightSettingId}
                />
              )}
              {activePillar === 'layout' && (
                <LayoutPillar
                  config={config}
                  updateConfig={updateConfig}
                  highlightSettingId={highlightSettingId}
                />
              )}
              {activePillar === 'iconMotion' && (
                <IconMotionPillar
                  config={config}
                  updateConfig={updateConfig}
                  highlightSettingId={highlightSettingId}
                />
              )}
              {activePillar === 'components' && (
                <ComponentsPillar
                  config={config}
                  updateConfig={updateConfig}
                  highlightSettingId={highlightSettingId}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quiet Sticky Inspector Footer */}
      <div className="shrink-0 space-y-2 border-t border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setViewState({ activeTab: 'tokens' });
              onCloseMobile?.();
            }}
            title="点击前往「令牌审计」查看双模式 WCAG 2.1 + APCA 明细"
            className="inline-flex items-center gap-1.5 rounded px-1 py-0.5 text-[11.5px] font-medium text-[var(--studio-fg)] transition-colors hover:bg-[var(--studio-hover)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]"
          >
            <span
              aria-hidden="true"
              className={clsx(
                'h-1.5 w-1.5 shrink-0 rounded-full',
                wcagHealthy ? 'bg-emerald-500' : 'bg-amber-500',
              )}
            />
            <span className="tabular-nums">
              WCAG {audit.score} · {audit.target}
            </span>
            <span className="text-[var(--studio-fg-subtle)] tabular-nums">
              ({audit.passedCount}/{audit.totalCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setViewState({ activeTab: 'tokens' });
              onCloseMobile?.();
            }}
            className="text-[11px] text-[var(--studio-fg-subtle)] hover:text-[var(--studio-fg)] transition-colors cursor-pointer"
          >
            对比度审计 →
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setImportError(null);
              setImportOpen(true);
            }}
            className="inline-flex h-7 items-center justify-center gap-1.5 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2 text-[11.5px] font-medium text-[var(--studio-fg-muted)] transition-colors hover:border-[var(--studio-border-strong)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]"
          >
            <FileJson size={12.5} className="shrink-0" />
            <span className="whitespace-nowrap">导入</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyShareLink()}
            className={clsx(
              'inline-flex h-7 items-center justify-center gap-1.5 rounded-md border px-2 text-[11.5px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]',
              shareCopied
                ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-fg)]'
                : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-fg-muted)] hover:border-[var(--studio-border-strong)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)]',
            )}
          >
            {shareCopied ? (
              <>
                <Check size={12.5} className="shrink-0" />
                <span className="whitespace-nowrap">已复制</span>
              </>
            ) : (
              <>
                <Link2 size={12.5} className="shrink-0" />
                <span className="whitespace-nowrap">分享</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleResetPreset}
            className="inline-flex h-7 items-center justify-center gap-1.5 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2 text-[11.5px] font-medium text-[var(--studio-fg-muted)] transition-colors hover:border-[var(--studio-border-strong)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]"
          >
            <RotateCcw size={12.5} className="shrink-0" />
            <span className="whitespace-nowrap">
              {resetFlash ? '已重置' : '重置'}
            </span>
          </button>
        </div>
      </div>

      {/* Import JSON Modal */}
      <Dialog.Root open={importOpen} onOpenChange={setImportOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] studio-fade-in" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,540px)] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-elevated)] p-5 text-[var(--studio-fg)] text-[13px] shadow-[var(--studio-shadow-lg)] studio-pop-in focus:outline-none">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-[15px] font-semibold">
                  导入 Forme 配置 JSON
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-[12px] text-[var(--studio-fg-muted)]">
                  粘贴 Starter 包内的 <code className="font-mono">forme.config.json</code>{' '}
                  或任意局部配置 JSON，系统会自动校验并合并归一化。
                </Dialog.Description>
              </div>
              <Dialog.Close className="rounded-md p-1 text-[var(--studio-fg-subtle)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] cursor-pointer">
                <X size={16} />
              </Dialog.Close>
            </div>

            <div className="mt-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2.5 text-[12px] font-medium hover:bg-[var(--studio-hover)] cursor-pointer"
                >
                  <Upload size={13} />
                  <span>从本地文件读取 (.json)</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => {
                    handleFileUpload(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    setImportText(JSON.stringify(config, null, 2));
                    setImportError(null);
                  }}
                  className="text-[11.5px] font-medium text-[var(--studio-fg)] hover:underline cursor-pointer"
                >
                  填入当前配置作为参考
                </button>
              </div>

              <textarea
                aria-label="Forme 配置 JSON 内容"
                value={importText}
                onChange={(e) => {
                  setImportText(e.target.value);
                  setImportError(null);
                }}
                rows={10}
                placeholder='{"schemaVersion": 2, "meta": { "projectName": "My App" }, ...}'
                className="w-full rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-3 font-mono text-[12px] leading-relaxed text-[var(--studio-fg)] placeholder:text-[var(--studio-fg-subtle)] focus:border-[var(--studio-accent)] focus:bg-[var(--studio-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--studio-ring)]"
              />

              {importError && (
                <p className="rounded-md border border-[var(--studio-danger-border)] bg-[var(--studio-danger-bg)] px-2.5 py-1.5 text-[12px] text-[var(--studio-danger-fg)]">
                  {importError}
                </p>
              )}
            </div>

            <div className="mt-4 flex items-center justify-end gap-2">
              <Dialog.Close className="h-8 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] px-3 text-[12.5px] font-medium hover:bg-[var(--studio-hover)] cursor-pointer">
                取消
              </Dialog.Close>
              <button
                type="button"
                disabled={!importText.trim()}
                onClick={handleImportSubmit}
                className="h-8 rounded-md bg-[var(--studio-accent)] px-3.5 text-[12.5px] font-medium text-[var(--studio-accent-fg)] hover:bg-[var(--studio-accent-hover)] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                应用配置
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </aside>
  );
}
