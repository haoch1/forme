import { useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { DropdownMenu, Tooltip } from 'radix-ui';
import {
  Check,
  ChevronDown,
  Columns2,
  Copy,
  Download,
  Info,
  Maximize2,
  Monitor,
  Moon,
  Redo2,
  Shuffle,
  SlidersHorizontal,
  Smartphone,
  Sun,
  SunMoon,
  Tablet,
  Terminal,
  Undo2,
} from 'lucide-react';
import {
  PRESETS,
  exportDesignSpecMarkdown,
  getPresetById,
  oklchToSrgbHex,
  type ContrastAuditReport,
  type FormeConfig,
  type ResolvedDesignSystem,
} from '@/core';
import { FormeLogo } from '@/components/FormeLogo';
import { useFormeStore, type ViewportMode } from '@/store/useFormeStore';
import {
  SPLIT_COMPARE_TABS,
  VIEWPORT_OPTIONS,
  WORKBENCH_TABS,
  copyTextToClipboard,
  downloadStarterZip,
} from './utils';

export interface WorkbenchHeaderProps {
  config: FormeConfig;
  resolved: ResolvedDesignSystem;
  audit: ContrastAuditReport;
}

const VIEWPORT_ICONS: Record<ViewportMode, typeof Maximize2> = {
  fluid: Maximize2,
  desktop: Monitor,
  tablet: Tablet,
  mobile: Smartphone,
};

function HeaderTooltip({
  label,
  shortcut,
  children,
}: {
  label: string;
  shortcut?: string;
  children: ReactNode;
}) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="bottom"
          sideOffset={6}
          className="z-[70] flex items-center gap-1.5 rounded-md border border-[var(--studio-border-strong)] bg-[var(--studio-elevated)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--studio-fg)] shadow-[var(--studio-shadow-md)] studio-pop-in select-none"
        >
          <span>{label}</span>
          {shortcut && (
            <kbd className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-1 py-px font-mono text-[10px] text-[var(--studio-fg-muted)]">
              {shortcut}
            </kbd>
          )}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function WorkbenchHeader({
  config,
  resolved,
  audit,
}: WorkbenchHeaderProps) {
  const activeTab = useFormeStore((s) => s.activeTab);
  const viewport = useFormeStore((s) => s.viewport);
  const splitCompare = useFormeStore((s) => s.splitCompare);
  const studioTheme = useFormeStore((s) => s.studioTheme);
  const historyPast = useFormeStore((s) => s.historyPast);
  const historyFuture = useFormeStore((s) => s.historyFuture);

  const applyPreset = useFormeStore((s) => s.applyPreset);
  const updateConfig = useFormeStore((s) => s.updateConfig);
  const undo = useFormeStore((s) => s.undo);
  const redo = useFormeStore((s) => s.redo);
  const randomize = useFormeStore((s) => s.randomize);
  const setViewState = useFormeStore((s) => s.setViewState);

  const [specCopied, setSpecCopied] = useState(false);

  const activePreset = getPresetById(config.meta.presetId);
  const accentColor = resolved[config.color.mode].scales.primary.steps[9];
  const splitSupported = SPLIT_COMPARE_TABS.has(activeTab);

  const handleCopySpec = async () => {
    const markdown = exportDesignSpecMarkdown(config, resolved, audit);
    const ok = await copyTextToClipboard(markdown);
    if (ok) {
      setSpecCopied(true);
      window.setTimeout(() => setSpecCopied(false), 1800);
    }
  };

  const handleDownloadZip = () => {
    downloadStarterZip(config, resolved);
  };

  return (
    <Tooltip.Provider delayDuration={250}>
      <header className="shrink-0 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-fg)] text-[13px] select-none">
        <div className="flex min-h-[50px] xl:h-[50px] min-w-0 flex-wrap xl:flex-nowrap items-center justify-between gap-2 px-3 py-1.5 xl:py-0">
          {/* Zone 1 (Left): Mobile Drawer Trigger + Brand + / + Ghost Preset Switcher */}
          <div className="flex items-center gap-1.5 min-w-0 shrink-0">
            <button
              type="button"
              aria-label="打开配置面板"
              onClick={() => setViewState({ inspectorOpenMobile: true })}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--studio-fg-muted)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] lg:hidden cursor-pointer"
            >
              <SlidersHorizontal size={15} />
            </button>

            <div className="flex items-center gap-2 shrink-0">
              <FormeLogo size="sm" accentColor={accentColor} />
              <span className="text-[14px] font-semibold tracking-tight text-[var(--studio-fg)]">
                Forme
              </span>
            </div>

            <span
              aria-hidden="true"
              className="text-[var(--studio-fg-subtle)]/60 font-light select-none px-0.5"
            >
              /
            </span>

            {/* Ghost Preset Quick Switcher */}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  aria-label="快速切换设计系统预设"
                  className="inline-flex h-7 max-w-[144px] 2xl:max-w-[180px] items-center gap-1.5 rounded-md border border-transparent px-2 text-[12px] font-medium text-[var(--studio-fg)] transition-colors hover:border-[var(--studio-border)] hover:bg-[var(--studio-hover)] data-[state=open]:border-[var(--studio-border-strong)] data-[state=open]:bg-[var(--studio-hover)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]"
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/15 dark:ring-white/20"
                    style={{ backgroundColor: accentColor }}
                  />
                  <span className="truncate">{activePreset?.name ?? '自定义预设'}</span>
                  <ChevronDown size={13} className="shrink-0 text-[var(--studio-fg-subtle)]" />
                </button>
              </DropdownMenu.Trigger>

              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="start"
                  sideOffset={6}
                  className="z-[70] w-80 max-h-[70vh] overflow-y-auto rounded-lg border border-[var(--studio-border-strong)] bg-[var(--studio-elevated)] p-1.5 text-[var(--studio-fg)] shadow-[var(--studio-shadow-lg)] studio-pop-in"
                >
                  <div className="px-2 py-1 text-[11px] font-medium text-[var(--studio-fg-subtle)]">
                    快速切换设计系统预设 (12 套)
                  </div>
                  {PRESETS.map((preset) => {
                    const selected = preset.id === config.meta.presetId;
                    const swatchHex = oklchToSrgbHex(preset.config.color.primary);
                    return (
                      <DropdownMenu.Item
                        key={preset.id}
                        onSelect={() => applyPreset(preset.id)}
                        className={clsx(
                          'flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-[12.5px] outline-none cursor-pointer',
                          selected
                            ? 'bg-[var(--studio-accent-soft)] text-[var(--studio-accent-soft-fg)]'
                            : 'hover:bg-[var(--studio-hover)] focus:bg-[var(--studio-hover)]',
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="flex items-center -space-x-1 shrink-0">
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-white/80 shadow-xs"
                              style={{ backgroundColor: swatchHex }}
                            />
                            <span
                              className={clsx(
                                'h-3.5 w-3.5 rounded-full border border-black/15 dark:border-white/20',
                                preset.config.color.mode === 'dark'
                                  ? 'bg-zinc-900'
                                  : 'bg-zinc-100',
                              )}
                            />
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-medium truncate">{preset.name}</span>
                              <span className="text-[10.5px] opacity-70 truncate">
                                {preset.englishName}
                              </span>
                            </div>
                            <p className="text-[10.5px] text-[var(--studio-fg-subtle)] truncate max-w-[210px]">
                              {preset.lineage}
                            </p>
                          </div>
                        </div>
                        {selected && <Check size={14} className="shrink-0" />}
                      </DropdownMenu.Item>
                    );
                  })}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>

          {/* Zone 2 (Center): 5 Workspace Tabs */}
          <nav
            role="tablist"
            aria-label="工作台视图切换"
            className="order-3 xl:order-2 flex w-full xl:w-auto min-w-0 items-center justify-start xl:justify-center gap-0.5 overflow-x-auto rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-0.5"
          >
            {WORKBENCH_TABS.map((tab) => {
              const active = tab.id === activeTab;
              return (
                <HeaderTooltip key={tab.id} label={tab.description}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setViewState({ activeTab: tab.id })}
                    className={clsx(
                      'h-7 shrink-0 whitespace-nowrap rounded-[6px] px-2.5 text-[12px] font-medium transition-colors cursor-pointer',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]',
                      active
                        ? 'bg-[var(--studio-surface)] text-[var(--studio-fg)] shadow-[var(--studio-shadow-sm)]'
                        : 'text-[var(--studio-fg-muted)] hover:text-[var(--studio-fg)] hover:bg-[var(--studio-hover)]/60',
                    )}
                  >
                    {tab.label}
                  </button>
                </HeaderTooltip>
              );
            })}
          </nav>

          {/* Zone 3 (Right): Viewport + Split | History + Randomize | Modes | Cmd/About | CTAs */}
          <div className="order-2 xl:order-3 flex items-center gap-1 shrink-0">
            {/* Compact Viewport Segmented Group */}
            <div
              role="group"
              aria-label="预览视口宽度"
              className="hidden md:flex items-center rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-0.5 shrink-0"
            >
              {VIEWPORT_OPTIONS.map((vp) => {
                const Icon = VIEWPORT_ICONS[vp.id];
                const active = viewport === vp.id;
                return (
                  <HeaderTooltip key={vp.id} label={`${vp.label} (${vp.widthLabel})`}>
                    <button
                      type="button"
                      aria-label={`${vp.label}视口 ${vp.widthLabel}`}
                      aria-pressed={active}
                      onClick={() => setViewState({ viewport: vp.id })}
                      className={clsx(
                        'inline-flex h-6.5 items-center gap-1 rounded-[5px] px-1.5 2xl:px-2 text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]',
                        active
                          ? 'bg-[var(--studio-surface)] text-[var(--studio-fg)] shadow-[var(--studio-shadow-sm)]'
                          : 'text-[var(--studio-fg-muted)] hover:text-[var(--studio-fg)]',
                      )}
                    >
                      <Icon size={13} />
                      <span className="hidden 2xl:inline">{vp.label}</span>
                    </button>
                  </HeaderTooltip>
                );
              })}
            </div>

            {/* Split Compare Toggle */}
            <HeaderTooltip
              label={
                splitSupported
                  ? '明暗双屏对比（同屏对比 Light & Dark）'
                  : '仅在总览画布、组件全集、令牌审计可用'
              }
            >
              <span className="inline-flex">
                <button
                  type="button"
                  disabled={!splitSupported}
                  aria-label="明暗双屏对比"
                  aria-pressed={splitCompare && splitSupported}
                  onClick={() => setViewState({ splitCompare: !splitCompare })}
                  className={clsx(
                    'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-1.5 2xl:px-2 text-[12px] font-medium transition-colors whitespace-nowrap',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]',
                    !splitSupported
                      ? 'text-[var(--studio-fg-subtle)] opacity-40 cursor-not-allowed'
                      : splitCompare
                        ? 'bg-[var(--studio-accent-soft)] text-[var(--studio-accent-soft-fg)] ring-1 ring-[var(--studio-border-strong)] cursor-pointer'
                        : 'text-[var(--studio-fg-muted)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] cursor-pointer',
                  )}
                >
                  <Columns2 size={14} />
                  <span className="hidden 2xl:inline">双屏对比</span>
                </button>
              </span>
            </HeaderTooltip>

            <span
              aria-hidden="true"
              className="hidden md:block h-4 w-px bg-[var(--studio-border)] mx-0.5 shrink-0"
            />

            {/* Ghost Undo / Redo / Randomize */}
            <div className="flex items-center gap-0.5 shrink-0">
              <HeaderTooltip label="撤销上一步" shortcut="⌘Z">
                <span className="inline-flex">
                  <button
                    type="button"
                    disabled={historyPast.length === 0}
                    aria-label="撤销 (Ctrl+Z)"
                    onClick={undo}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--studio-fg-muted)] transition-colors hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]"
                  >
                    <Undo2 size={14} />
                  </button>
                </span>
              </HeaderTooltip>

              <HeaderTooltip label="重做变更" shortcut="⌘⇧Z">
                <span className="inline-flex">
                  <button
                    type="button"
                    disabled={historyFuture.length === 0}
                    aria-label="重做 (Ctrl+Shift+Z)"
                    onClick={redo}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--studio-fg-muted)] transition-colors hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]"
                  >
                    <Redo2 size={14} />
                  </button>
                </span>
              </HeaderTooltip>

              <HeaderTooltip label="灵感随机生成和谐配色与材质">
                <button
                  type="button"
                  aria-label="灵感随机生成和谐配色与材质"
                  onClick={randomize}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--studio-fg-muted)] transition-colors hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]"
                >
                  <Shuffle size={14} />
                </button>
              </HeaderTooltip>
            </div>

            <span
              aria-hidden="true"
              className="h-4 w-px bg-[var(--studio-border)] mx-0.5 shrink-0"
            />

            {/* Ghost Preview Mode + Studio Shell Theme Toggles */}
            <div className="flex items-center gap-0.5 shrink-0">
              <HeaderTooltip
                label={`切换预览画布明暗（当前：${config.color.mode === 'light' ? '亮色' : '暗色'}）`}
              >
                <button
                  type="button"
                  aria-label={`切换预览画布明暗（当前为${config.color.mode === 'light' ? '亮色' : '暗色'}）`}
                  onClick={() =>
                    updateConfig({
                      color: { mode: config.color.mode === 'light' ? 'dark' : 'light' },
                    })
                  }
                  className="inline-flex h-7 items-center gap-1 rounded-md px-1.5 2xl:px-2 text-[11.5px] font-medium text-[var(--studio-fg-muted)] transition-colors hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]"
                >
                  {config.color.mode === 'light' ? (
                    <Sun size={14} className="text-amber-500" />
                  ) : (
                    <Moon size={14} className="text-zinc-300" />
                  )}
                  <span className="hidden 2xl:inline">
                    预览:{config.color.mode === 'light' ? '亮' : '暗'}
                  </span>
                </button>
              </HeaderTooltip>

              <HeaderTooltip
                label={`切换工作台外壳明暗（当前：${studioTheme === 'light' ? '浅色' : '深色'}）`}
              >
                <button
                  type="button"
                  aria-label={`切换工作台外壳明暗（当前为${studioTheme === 'light' ? '浅色' : '深色'}）`}
                  onClick={() =>
                    setViewState({
                      studioTheme: studioTheme === 'light' ? 'dark' : 'light',
                    })
                  }
                  className="inline-flex h-7 items-center gap-1 rounded-md px-1.5 2xl:px-2 text-[11.5px] font-medium text-[var(--studio-fg-muted)] transition-colors hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]"
                >
                  <SunMoon size={14} />
                  <span className="hidden 2xl:inline">
                    外壳:{studioTheme === 'light' ? '浅' : '深'}
                  </span>
                </button>
              </HeaderTooltip>
            </div>

            <span
              aria-hidden="true"
              className="hidden sm:block h-4 w-px bg-[var(--studio-border)] mx-0.5 shrink-0"
            />

            {/* Ghost ⌘K + About Info */}
            <div className="flex items-center gap-0.5 shrink-0">
              <HeaderTooltip label="打开快速命令面板" shortcut="⌘K">
                <button
                  type="button"
                  aria-label="打开命令面板 (Ctrl/Cmd + K)"
                  onClick={() => setViewState({ commandOpen: true })}
                  className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11.5px] font-medium text-[var(--studio-fg-muted)] transition-colors hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]"
                >
                  <Terminal size={13} />
                  <kbd className="hidden md:inline font-mono text-[10.5px]">⌘K</kbd>
                </button>
              </HeaderTooltip>

              <HeaderTooltip label="关于 Forme v2 与快捷键速查">
                <button
                  type="button"
                  aria-label="关于 Forme"
                  onClick={() => setViewState({ aboutOpen: true })}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--studio-fg-muted)] transition-colors hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]"
                >
                  <Info size={14} />
                </button>
              </HeaderTooltip>
            </div>

            {/* Secondary & Primary CTAs */}
            <div className="flex items-center gap-1.5 pl-0.5 shrink-0">
              <button
                type="button"
                onClick={() => void handleCopySpec()}
                className={clsx(
                  'inline-flex h-7.5 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]',
                  specCopied
                    ? 'border-[var(--studio-success-border)] bg-[var(--studio-success-bg)] text-[var(--studio-success-fg)]'
                    : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface)] text-[var(--studio-fg)] hover:bg-[var(--studio-hover)]',
                )}
              >
                {specCopied ? (
                  <>
                    <Check size={13} />
                    <span>已复制规范</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} />
                    <span>复制规范</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadZip}
                className="inline-flex h-7.5 shrink-0 items-center gap-1.5 rounded-md bg-[var(--studio-accent)] px-2.5 2xl:px-3 text-[12px] font-medium text-[var(--studio-accent-fg)] shadow-[var(--studio-shadow-sm)] transition-colors hover:bg-[var(--studio-accent-hover)] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]"
              >
                <Download size={13} />
                <span>下载模板</span>
              </button>
            </div>
          </div>
        </div>
      </header>
    </Tooltip.Provider>
  );
}
