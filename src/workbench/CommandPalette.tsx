import { useEffect, useMemo, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { Dialog } from 'radix-ui';
import {
  ArrowRight,
  Code2,
  Columns2,
  Copy,
  Download,
  Info,
  Laptop,
  Moon,
  RotateCcw,
  Search,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  ADAPTER_TARGETS,
  PRESETS,
  exportDesignSpecMarkdown,
  oklchToSrgbHex,
  type ContrastAuditReport,
  type FormeConfig,
  type ResolvedDesignSystem,
} from '@/core';
import { useFormeStore } from '@/store/useFormeStore';
import {
  WORKBENCH_TABS,
  copyTextToClipboard,
  downloadStarterZip,
} from './utils';

export interface CommandPaletteProps {
  config: FormeConfig;
  resolved: ResolvedDesignSystem;
  audit: ContrastAuditReport;
}

interface CommandItem {
  id: string;
  group: string;
  label: string;
  description: string;
  keywords: string;
  swatchColor?: string;
  icon: typeof Sparkles;
  run: () => void;
}

export function CommandPalette({
  config,
  resolved,
  audit,
}: CommandPaletteProps) {
  const commandOpen = useFormeStore((s) => s.commandOpen);
  const setViewState = useFormeStore((s) => s.setViewState);

  return (
    <Dialog.Root
      open={commandOpen}
      onOpenChange={(open) => setViewState({ commandOpen: open })}
    >
      {commandOpen && (
        <CommandPaletteContent
          config={config}
          resolved={resolved}
          audit={audit}
        />
      )}
    </Dialog.Root>
  );
}

function CommandPaletteContent({
  config,
  resolved,
  audit,
}: CommandPaletteProps) {
  const studioTheme = useFormeStore((s) => s.studioTheme);
  const splitCompare = useFormeStore((s) => s.splitCompare);

  const setViewState = useFormeStore((s) => s.setViewState);
  const applyPreset = useFormeStore((s) => s.applyPreset);
  const updateConfig = useFormeStore((s) => s.updateConfig);
  const autoFixAccessibility = useFormeStore((s) => s.autoFixAccessibility);
  const randomize = useFormeStore((s) => s.randomize);
  const resetToPreset = useFormeStore((s) => s.resetToPreset);

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const commands = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [
      // Quick Actions
      {
        id: 'action-toggle-preview-mode',
        group: '常用操作',
        label: `切换预览画布为${config.color.mode === 'light' ? '暗色 (Dark)' : '亮色 (Light)'}`,
        description: '仅切换右侧预览画布明暗模式',
        keywords: 'mode dark light 预览 亮色 暗色 切换',
        icon: config.color.mode === 'light' ? Moon : Sun,
        run: () =>
          updateConfig({
            color: { mode: config.color.mode === 'light' ? 'dark' : 'light' },
          }),
      },
      {
        id: 'action-toggle-split',
        group: '常用操作',
        label: splitCompare ? '关闭明暗双屏对比' : '开启明暗双屏对比',
        description: '在总览、组件、令牌审计视图同屏对比 Light & Dark',
        keywords: 'split compare 双屏 对比',
        icon: Columns2,
        run: () => setViewState({ splitCompare: !splitCompare }),
      },
      {
        id: 'action-toggle-studio-theme',
        group: '常用操作',
        label: `切换工作台外壳为${studioTheme === 'light' ? '深色' : '浅色'}`,
        description: '切换外围 Studio 壳层主题，不影响预览系统',
        keywords: 'studio theme 工作台 外壳 深色 浅色',
        icon: Laptop,
        run: () =>
          setViewState({
            studioTheme: studioTheme === 'light' ? 'dark' : 'light',
          }),
      },
      {
        id: 'action-autofix-a11y',
        group: '常用操作',
        label: '自动修复无障碍对比度 (Auto-Fix WCAG)',
        description: `当前合规评分 ${audit.score} 分，微调色相保真亮度以通过 ${config.engineering.wcagTarget}`,
        keywords: 'wcag apca a11y fix 无障碍 对比度 自动修复',
        icon: ShieldCheck,
        run: () => autoFixAccessibility(),
      },
      {
        id: 'action-copy-spec',
        group: '常用操作',
        label: '复制 DESIGN_SYSTEM.md 规范',
        description: '复制含 AI Coding Brief 的完整中文设计系统规范',
        keywords: 'copy markdown spec 复制 规范 ai brief',
        icon: Copy,
        run: () => {
          void copyTextToClipboard(exportDesignSpecMarkdown(config, resolved, audit));
        },
      },
      {
        id: 'action-download-zip',
        group: '常用操作',
        label: '下载独立可运行 Starter 工程包 (.zip)',
        description: '打包 tokens.css、DTCG JSON、生态适配器与 Vite + React 示例',
        keywords: 'download zip starter 下载 模板 工程包',
        icon: Download,
        run: () => {
          downloadStarterZip(config, resolved);
        },
      },
      {
        id: 'action-randomize',
        group: '常用操作',
        label: '灵感随机配色与材质',
        description: '保留当前项目名与技术栈，随机生成和谐设计组合',
        keywords: 'randomize shuffle 随机 灵感',
        icon: Shuffle,
        run: () => randomize(),
      },
      {
        id: 'action-reset-preset',
        group: '常用操作',
        label: '重置为当前预设默认配置',
        description: '还原所有针对基底预设的手动调整',
        keywords: 'reset 预设 重置',
        icon: RotateCcw,
        run: () => resetToPreset(),
      },
      {
        id: 'action-open-about',
        group: '常用操作',
        label: '关于 Forme v2 与快捷键速查',
        description: '查看设计哲学、标准支持、生态列表与开源致谢',
        keywords: 'about help 关于 快捷键 开源',
        icon: Info,
        run: () => setViewState({ aboutOpen: true }),
      },
    ];

    // 5 Workspace Views
    for (const tab of WORKBENCH_TABS) {
      items.push({
        id: `view-${tab.id}`,
        group: '工作区视图',
        label: `前往「${tab.label}」`,
        description: `${tab.englishLabel} — ${tab.description}`,
        keywords: `view tab 视图 ${tab.label} ${tab.englishLabel}`,
        icon: ArrowRight,
        run: () => setViewState({ activeTab: tab.id }),
      });
    }

    // 12 Presets
    for (const preset of PRESETS) {
      items.push({
        id: `preset-${preset.id}`,
        group: '切换预设 (12 套)',
        label: `${preset.name} (${preset.englishName})`,
        description: `${preset.lineage} — ${preset.tagline}`,
        keywords: `preset 预设 ${preset.name} ${preset.englishName} ${preset.tags.join(' ')} ${preset.lineage}`,
        swatchColor: oklchToSrgbHex(preset.config.color.primary),
        icon: Sparkles,
        run: () => applyPreset(preset.id),
      });
    }

    // 13 Ecosystem Exporters
    for (const target of ADAPTER_TARGETS) {
      items.push({
        id: `export-${target.id}`,
        group: '导出代码适配器',
        label: `导出 ${target.label}`,
        description: `切换至「多生态导出」并选中 ${target.shortLabel} 适配器`,
        keywords: `export adapter 导出 ${target.id} ${target.label} ${target.shortLabel}`,
        icon: Code2,
        run: () =>
          setViewState({
            exportFormat: target.id,
            activeTab: 'export',
          }),
      });
    }

    return items;
  }, [
    audit,
    applyPreset,
    autoFixAccessibility,
    config,
    randomize,
    resetToPreset,
    resolved,
    setViewState,
    splitCompare,
    studioTheme,
    updateConfig,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    const tokens = q.split(/\s+/).filter(Boolean);
    return commands.filter((item) => {
      const hay = `${item.group} ${item.label} ${item.description} ${item.keywords}`.toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
  }, [commands, query]);

  const clampedIndex =
    filtered.length === 0 ? 0 : Math.min(selectedIndex, filtered.length - 1);

  useEffect(() => {
    const activeNode = listRef.current?.querySelector<HTMLElement>(
      `[data-command-index="${clampedIndex}"]`,
    );
    activeNode?.scrollIntoView({ block: 'nearest' });
  }, [clampedIndex]);

  const executeItem = (item: CommandItem) => {
    setViewState({ commandOpen: false });
    item.run();
  };

  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] studio-fade-in" />
      <Dialog.Content
        aria-label="Forme 命令面板"
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (filtered.length > 0) {
              setSelectedIndex((clampedIndex + 1) % filtered.length);
            }
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (filtered.length > 0) {
              setSelectedIndex(
                (clampedIndex - 1 + filtered.length) % filtered.length,
              );
            }
          } else if (e.key === 'Enter') {
            const target = filtered[clampedIndex];
            if (target) {
              e.preventDefault();
              executeItem(target);
            }
          }
        }}
        className="fixed left-1/2 top-[12%] z-50 w-[min(94vw,620px)] -translate-x-1/2 overflow-hidden rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-elevated)] text-[var(--studio-fg)] text-[13px] shadow-[var(--studio-shadow-lg)] studio-pop-in focus:outline-none"
      >
        <Dialog.Title className="sr-only">Forme 快速命令面板</Dialog.Title>
        <Dialog.Description className="sr-only">
          搜索并快速切换预设、视图、导出适配器或执行无障碍修复。
        </Dialog.Description>

        {/* Search Header */}
        <div className="flex items-center gap-2.5 border-b border-[var(--studio-border)] px-3.5 py-2.5">
          <Search size={16} className="shrink-0 text-[var(--studio-fg-subtle)]" />
          <input
            type="text"
            autoFocus
            aria-label="输入命令、预设名或目标生态"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="输入命令、预设（如：翡翠金融）、视图或生态（如：Ant Design / Naive）..."
            className="h-7 flex-1 bg-transparent text-[13.5px] text-[var(--studio-fg)] placeholder:text-[var(--studio-fg-subtle)] focus:outline-none"
          />
          <Dialog.Close className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-1.5 py-0.5 font-mono text-[10.5px] text-[var(--studio-fg-subtle)] hover:text-[var(--studio-fg)] cursor-pointer">
            ESC
          </Dialog.Close>
        </div>

        {/* Results List */}
        <div
          ref={listRef}
          role="listbox"
          className="max-h-[min(60vh,420px)] overflow-y-auto p-2 space-y-1"
        >
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center text-[var(--studio-fg-subtle)]">
              <X size={20} className="mb-1.5 opacity-60" />
              <p className="text-[12.5px]">未匹配到相关命令 “{query}”</p>
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === clampedIndex;
              const Icon = item.icon;
              const prevGroup = idx > 0 ? filtered[idx - 1].group : null;
              const showGroupHeader = item.group !== prevGroup;

              return (
                <div key={item.id}>
                  {showGroupHeader && (
                    <div className="px-2.5 pt-2 pb-1 text-[10.5px] font-semibold tracking-wide text-[var(--studio-fg-subtle)]">
                      {item.group}
                    </div>
                  )}
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    data-command-index={idx}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => executeItem(item)}
                    className={clsx(
                      'flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer',
                      active
                        ? 'bg-[var(--studio-accent-soft)] text-[var(--studio-accent-soft-fg)]'
                        : 'text-[var(--studio-fg)] hover:bg-[var(--studio-hover)]',
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {item.swatchColor ? (
                        <span
                          className="h-4 w-4 shrink-0 rounded-full border border-black/15 dark:border-white/15"
                          style={{ backgroundColor: item.swatchColor }}
                        />
                      ) : (
                        <Icon
                          size={15}
                          className={clsx(
                            'shrink-0',
                            active
                              ? 'text-[var(--studio-fg)]'
                              : 'text-[var(--studio-fg-muted)]',
                          )}
                        />
                      )}
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-medium truncate">
                          {item.label}
                        </div>
                        <div
                          className={clsx(
                            'text-[11px] truncate',
                            active
                              ? 'text-[var(--studio-fg-muted)]'
                              : 'text-[var(--studio-fg-subtle)]',
                          )}
                        >
                          {item.description}
                        </div>
                      </div>
                    </div>
                    {active && (
                      <kbd className="shrink-0 rounded border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--studio-fg)]">
                        ↵
                      </kbd>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex items-center justify-between border-t border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-3.5 py-2 text-[11px] text-[var(--studio-fg-subtle)]">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="font-mono">↑ ↓</kbd> 选择
            </span>
            <span>
              <kbd className="font-mono">Enter</kbd> 执行
            </span>
            <span>
              <kbd className="font-mono">Esc</kbd> 关闭
            </span>
          </div>
          <span className="tabular-nums">共 {filtered.length} 项操作</span>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  );
}
