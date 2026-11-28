import { useMemo, useState, type CSSProperties } from 'react';
import {
  Check,
  Copy,
  Download,
  FileArchive,
  FileCode2,
  FolderOpen,
  Terminal,
} from 'lucide-react';
import {
  ADAPTER_TARGETS,
  buildStarterProjectFiles,
  createStarterZipBytes,
  exportDesignSpecMarkdown,
  exportDtcgTokens,
  exportEcosystemAdapter,
  type AdapterTargetId,
} from '@/core';
import { useFormeStore } from '@/store/useFormeStore';
import type { PreviewViewProps } from '../types';
import {
  FmBadge,
  FmButton,
  FmCard,
  FmCardDescription,
  FmCardHeader,
  FmCardTitle,
  copyTextToClipboard,
  getFocusRingClass,
  getNumericClass,
  usePreviewToast,
} from '../primitives';
import { highlightCodeLines, type SyntaxTokenKind } from './exportSyntax';

interface FormatGroup {
  groupLabel: string;
  items: Array<{ id: string; label: string; badge?: string }>;
}

const FORMAT_GROUPS: FormatGroup[] = [
  {
    groupLabel: '核心标准 (Standards)',
    items: [
      { id: 'spec-md', label: 'DESIGN_SYSTEM.md', badge: 'AI 规范' },
      { id: 'dtcg-json', label: 'W3C DTCG JSON', badge: '2025.10' },
      { id: 'universal', label: 'Universal CSS', badge: '零依赖' },
      { id: 'tailwind-v4', label: 'Tailwind CSS v4', badge: '@theme' },
    ],
  },
  {
    groupLabel: '组件库与框架适配 (11 Adapters)',
    items: ADAPTER_TARGETS.filter(
      (t) => t.id !== 'universal' && t.id !== 'tailwind-v4',
    ).map((t) => ({ id: t.id, label: t.label })),
  },
  {
    groupLabel: '配置与工程模板 (Project)',
    items: [
      { id: 'config-json', label: 'forme.config.json', badge: '配置备份' },
      { id: 'starter-manifest', label: 'Starter Project Manifest', badge: 'ZIP 清单' },
    ],
  },
];

const TOKEN_STYLE_MAP: Record<SyntaxTokenKind, CSSProperties> = {
  plain: { color: 'var(--fm-fg)' },
  comment: { color: 'var(--fm-fg-muted)', fontStyle: 'italic' },
  keyword: { color: 'var(--fm-primary-soft-fg)', fontWeight: 600 },
  key: { color: 'var(--fm-info-soft-fg)' },
  string: { color: 'var(--fm-success-soft-fg)' },
  number: { color: 'var(--fm-warning-soft-fg)' },
  punct: { color: 'var(--fm-fg-muted)' },
};

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function ExportHubView({ config, resolved }: PreviewViewProps) {
  const exportFormat = useFormeStore((s) => s.exportFormat);
  const setViewState = useFormeStore((s) => s.setViewState);
  const { toast } = usePreviewToast();
  const numCls = getNumericClass(config);

  const [showSecondary, setShowSecondary] = useState(false);
  const [selectedManifestFile, setSelectedManifestFile] = useState(
    'src/styles/tokens.css',
  );
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const allValidIds = useMemo(
    () => new Set(FORMAT_GROUPS.flatMap((g) => g.items.map((i) => i.id))),
    [],
  );

  const activeFormat = allValidIds.has(exportFormat)
    ? exportFormat
    : config.meta.ecosystem;

  const starterFiles = useMemo(
    () => buildStarterProjectFiles(config, resolved),
    [config, resolved],
  );

  const exportPayload = useMemo(() => {
    if (activeFormat === 'spec-md') {
      return {
        filename: 'DESIGN_SYSTEM.md',
        language: 'markdown',
        installCommand: '# 建议置于仓库根目录或 docs/DESIGN_SYSTEM.md 供团队与 AI 检索',
        description: '完整的中文设计系统架构说明书与 AI Coding Brief 约束清单。',
        code: exportDesignSpecMarkdown(config, resolved),
        secondaryFilename: undefined,
        secondaryCode: undefined,
      };
    }

    if (activeFormat === 'dtcg-json') {
      return {
        filename: 'tokens.dtcg.json',
        language: 'json',
        installCommand: '# W3C Design Tokens Format Module v2025.10 标准格式',
        description: '包含 OKLCH 色彩分量、语义令牌、字体阶梯、阴影与三次贝塞尔动效曲线。',
        code: exportDtcgTokens(config, resolved),
        secondaryFilename: undefined,
        secondaryCode: undefined,
      };
    }

    if (activeFormat === 'config-json') {
      return {
        filename: 'forme.config.json',
        language: 'json',
        installCommand: '# 可随时在工作台左下角「导入 JSON」还原当前 7 大支柱全部配置',
        description: 'Forme v2 完整配置快照（Schema Version 2）。',
        code: JSON.stringify(config, null, 2),
        secondaryFilename: undefined,
        secondaryCode: undefined,
      };
    }

    if (activeFormat === 'starter-manifest') {
      const fileKeys = Object.keys(starterFiles);
      const currentFile =
        selectedManifestFile in starterFiles ? selectedManifestFile : fileKeys[0];
      return {
        filename: currentFile,
        language: currentFile.endsWith('.json')
          ? 'json'
          : currentFile.endsWith('.css')
            ? 'css'
            : currentFile.endsWith('.md')
              ? 'markdown'
              : 'typescript',
        installCommand: 'pnpm install && pnpm dev',
        description: `完整可运行的 Vite + React 19 + Tailwind v4 工程模板（共 ${fileKeys.length} 个文件）。`,
        code: starterFiles[currentFile],
        secondaryFilename: undefined,
        secondaryCode: undefined,
      };
    }

    return exportEcosystemAdapter(activeFormat as AdapterTargetId, config, resolved);
  }, [activeFormat, config, resolved, starterFiles, selectedManifestFile]);

  const displayedFilename =
    showSecondary && exportPayload.secondaryFilename
      ? exportPayload.secondaryFilename
      : exportPayload.filename;
  const displayedCode =
    showSecondary && exportPayload.secondaryCode
      ? exportPayload.secondaryCode
      : exportPayload.code;

  const codeLines = useMemo(() => displayedCode.split('\n'), [displayedCode]);
  const highlightedLines = useMemo(
    () => highlightCodeLines(codeLines, exportPayload.language),
    [codeLines, exportPayload.language],
  );

  const manifestKeys = useMemo(() => Object.keys(starterFiles), [starterFiles]);

  const handleCopyCode = async () => {
    await copyTextToClipboard(displayedCode);
    setCopiedCode(true);
    toast({
      variant: 'success',
      title: `已复制 ${displayedFilename}`,
      description: `共 ${codeLines.length} 行代码`,
    });
    window.setTimeout(() => setCopiedCode(false), 1500);
  };

  const handleCopyCommand = async () => {
    await copyTextToClipboard(exportPayload.installCommand);
    setCopiedCmd(true);
    toast({ variant: 'success', title: '已复制命令' });
    window.setTimeout(() => setCopiedCmd(false), 1300);
  };

  const handleDownloadSingle = () => {
    const cleanName = displayedFilename.split('/').pop() || 'tokens.txt';
    const blob = new Blob([displayedCode], { type: 'text/plain;charset=utf-8' });
    downloadBlob(blob, cleanName);
    toast({ variant: 'success', title: `已下载 ${cleanName}` });
  };

  const handleDownloadZip = () => {
    const bytes = createStarterZipBytes(config, resolved);
    const zipSlug =
      config.meta.projectName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'forme-workspace';
    const blob = new Blob([new Uint8Array(bytes)], { type: 'application/zip' });
    downloadBlob(blob, `${zipSlug}-forme-starter.zip`);
    toast({
      variant: 'success',
      title: '完整工程模板已打包下载',
      description: `${zipSlug}-forme-starter.zip`,
    });
  };

  return (
    <div
      className="@container mx-auto flex w-full flex-col"
      style={{
        maxWidth: resolved.spacing.maxContentWidth,
        padding: 'var(--fm-page-padding)',
        gap: 'var(--fm-section-gap)',
      }}
    >
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-3 @3xl:flex-row @3xl:items-center">
        <div className="min-w-0 flex-1">
          <h2
            className="m-0"
            style={{
              fontSize: 'var(--fm-text-2xl)',
              fontWeight: 'var(--fm-heading-weight)',
              letterSpacing: 'var(--fm-heading-tracking)',
              color: 'var(--fm-fg)',
              lineHeight: 1.25,
            }}
          >
            多生态代码与标准导出中心 (Export Hub)
          </h2>
          <p
            className="mt-1 mb-0"
            style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
          >
            支持 11 大主流组件库 / CSS 框架、W3C DTCG v2025.10 JSON、AI 设计规范及完整工程模板 ZIP 打包。
          </p>
        </div>

        <FmButton
          config={config}
          className="shrink-0 self-start @3xl:self-auto"
          onClick={handleDownloadZip}
          leftIcon={<FileArchive size={15} />}
        >
          下载完整工程模板 (.zip)
        </FmButton>
      </div>

      {/* Main Split Area */}
      <div className="grid grid-cols-1 items-start gap-4 @3xl:grid-cols-[264px_1fr]">
        {/* Format Selector */}
        <FmCard config={config} className="min-w-0 space-y-4">
          {FORMAT_GROUPS.map((group) => (
            <div key={group.groupLabel} className="space-y-1.5">
              <div
                className="px-1 font-semibold"
                style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}
              >
                {group.groupLabel}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = activeFormat === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setShowSecondary(false);
                        setViewState({ exportFormat: item.id });
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-1.5 text-left transition-colors ${getFocusRingClass(config)}`}
                      style={{
                        fontSize: 'var(--fm-text-xs)',
                        borderRadius: 'var(--fm-radius-control)',
                        backgroundColor: active
                          ? 'var(--fm-primary-soft)'
                          : 'transparent',
                        color: active
                          ? 'var(--fm-primary-soft-fg)'
                          : 'var(--fm-fg)',
                        fontWeight: active ? 600 : 400,
                      }}
                    >
                      <span className="min-w-0 truncate">{item.label}</span>
                      {item.badge && (
                        <span
                          className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium leading-none"
                          style={{
                            backgroundColor: active
                              ? 'var(--fm-surface)'
                              : 'var(--fm-subtle)',
                            color: active
                              ? 'var(--fm-primary-soft-fg)'
                              : 'var(--fm-fg-muted)',
                            border: '1px solid var(--fm-border)',
                          }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </FmCard>

        {/* Code Viewer */}
        <FmCard config={config} className="min-w-0 overflow-hidden">
          <FmCardHeader
            className="flex-wrap items-center gap-3 pb-3"
            style={{ borderBottom: '1px solid var(--fm-border)' }}
          >
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <FmCardTitle className="flex min-w-0 max-w-full items-center gap-2">
                  <FileCode2
                    size={16}
                    className="shrink-0"
                    style={{ color: 'var(--fm-primary)' }}
                  />
                  <span
                    className="truncate font-mono"
                    title={displayedFilename}
                    style={{ fontSize: 'var(--fm-text-sm)' }}
                  >
                    {displayedFilename}
                  </span>
                </FmCardTitle>
                <FmBadge tone="neutral" variant="outline" className="shrink-0">
                  {exportPayload.language}
                </FmBadge>
                <FmBadge
                  tone="primary"
                  variant="soft"
                  className={`shrink-0 ${numCls}`}
                >
                  {codeLines.length} 行
                </FmBadge>
              </div>
              <FmCardDescription className="mt-1">
                {exportPayload.description}
              </FmCardDescription>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {exportPayload.secondaryFilename && (
                <FmButton
                  config={config}
                  size="sm"
                  variant="soft"
                  onClick={() => setShowSecondary((v) => !v)}
                >
                  {showSecondary
                    ? `查看 ${exportPayload.filename}`
                    : `查看 ${exportPayload.secondaryFilename}`}
                </FmButton>
              )}
              <FmButton
                config={config}
                size="sm"
                variant="outline"
                onClick={handleDownloadSingle}
                leftIcon={<Download size={13} />}
              >
                下载单文件
              </FmButton>
              <FmButton
                config={config}
                size="sm"
                onClick={() => void handleCopyCode()}
                leftIcon={copiedCode ? <Check size={13} /> : <Copy size={13} />}
              >
                {copiedCode ? '已复制' : '复制代码'}
              </FmButton>
            </div>
          </FmCardHeader>

          {/* Install Command Box */}
          <div
            className="mb-3 flex items-center justify-between gap-3 px-3 py-2"
            style={{
              backgroundColor: 'var(--fm-subtle)',
              border: '1px solid var(--fm-border)',
              borderRadius: 'var(--fm-radius-control)',
            }}
          >
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <Terminal
                size={13}
                className="shrink-0"
                style={{ color: 'var(--fm-primary)' }}
              />
              <code
                className="block min-w-0 flex-1 truncate select-all"
                title={exportPayload.installCommand}
                style={{
                  fontFamily: 'var(--fm-font-mono)',
                  fontSize: 'var(--fm-text-xs)',
                  color: 'var(--fm-fg)',
                }}
              >
                {exportPayload.installCommand}
              </code>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyCommand()}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium transition-colors ${getFocusRingClass(config)}`}
              style={{
                backgroundColor: 'var(--fm-surface)',
                color: 'var(--fm-fg)',
                border: '1px solid var(--fm-border-strong)',
                borderRadius: 'var(--fm-radius-badge)',
              }}
            >
              {copiedCmd ? (
                <Check size={11} style={{ color: 'var(--fm-success-soft-fg)' }} />
              ) : (
                <Copy size={11} />
              )}
              <span>{copiedCmd ? '已复制' : '复制命令'}</span>
            </button>
          </div>

          {/* Starter Manifest Virtual File Picker */}
          {activeFormat === 'starter-manifest' && (
            <div
              className="mb-3 p-3"
              style={{
                backgroundColor: 'var(--fm-subtle)',
                border: '1px solid var(--fm-border)',
                borderRadius: 'var(--fm-radius-control)',
              }}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <div
                  className="flex items-center gap-1.5 font-medium"
                  style={{ fontSize: '11.5px', color: 'var(--fm-fg)' }}
                >
                  <FolderOpen size={13} style={{ color: 'var(--fm-primary)' }} />
                  <span>ZIP 虚拟目录清单</span>
                </div>
                <span
                  className={`font-mono text-[11px] ${numCls}`}
                  style={{ color: 'var(--fm-fg-muted)' }}
                >
                  {manifestKeys.length} 个文件
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {manifestKeys.map((filePath) => {
                  const active = displayedFilename === filePath;
                  return (
                    <button
                      key={filePath}
                      type="button"
                      onClick={() => setSelectedManifestFile(filePath)}
                      className={`max-w-full cursor-pointer truncate px-2.5 py-1 font-mono text-[11px] leading-tight transition-colors ${getFocusRingClass(config)}`}
                      style={{
                        borderRadius: 'var(--fm-radius-badge)',
                        backgroundColor: active
                          ? 'var(--fm-primary)'
                          : 'var(--fm-surface)',
                        color: active ? 'var(--fm-primary-fg)' : 'var(--fm-fg)',
                        border: `1px solid ${active ? 'var(--fm-primary)' : 'var(--fm-border-strong)'}`,
                      }}
                    >
                      {filePath}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Line-Numbered Syntax-Highlighted Code Viewer */}
          <div
            className="max-h-[540px] w-full overflow-auto"
            style={{
              backgroundColor: 'var(--fm-canvas)',
              border: '1px solid var(--fm-border-strong)',
              borderRadius: 'var(--fm-radius-control)',
            }}
          >
            <table
              className="w-full min-w-full border-collapse"
              style={{
                fontFamily: 'var(--fm-font-mono)',
                fontSize: '12px',
                lineHeight: 1.65,
              }}
            >
              <tbody>
                {highlightedLines.map((lineTokens, idx) => (
                  <tr key={idx}>
                    <td
                      className={`sticky left-0 z-10 w-12 min-w-12 px-3 py-0.5 text-right select-none ${numCls}`}
                      style={{
                        backgroundColor: 'var(--fm-subtle)',
                        color: 'var(--fm-fg-muted)',
                        borderRight: '1px solid var(--fm-border-strong)',
                        userSelect: 'none',
                      }}
                    >
                      {idx + 1}
                    </td>
                    <td
                      className="px-3.5 py-0.5 whitespace-pre"
                      style={{ color: 'var(--fm-fg)' }}
                    >
                      {lineTokens.length === 0
                        ? ' '
                        : lineTokens.map((tok, tokIdx) => (
                            <span key={tokIdx} style={TOKEN_STYLE_MAP[tok.kind]}>
                              {tok.text}
                            </span>
                          ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </FmCard>
      </div>
    </div>
  );
}
