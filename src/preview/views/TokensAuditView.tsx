import { useState } from 'react';
import { Check, Play, ShieldAlert, ShieldCheck, Wand2 } from 'lucide-react';
import {
  auditThemeContrast,
  formatOklch,
  pickAccessibleTextColor,
  sanitizeTokenPrefix,
  type ColorMode,
  type ScaleResult,
  type ScaleStep,
  type TypographyStepKey,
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
  getModePalette,
  getNumericClass,
  usePreviewToast,
} from '../primitives';

const STEPS: readonly ScaleStep[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const RAMP_KEYS: readonly TypographyStepKey[] = [
  'xs',
  'sm',
  'base',
  'lg',
  'xl',
  '2xl',
  '3xl',
  '4xl',
];
const SPACE_MULTIPLIERS = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16] as const;

type CopyFormat = 'hex' | 'oklch' | 'css';

export function TokensAuditView({ config, resolved, mode }: PreviewViewProps) {
  const { toast } = usePreviewToast();
  const palette = getModePalette(resolved, mode);
  const numCls = getNumericClass(config);
  const prefix = sanitizeTokenPrefix(config.engineering.tokenPrefix);

  const [copyFmt, setCopyFmt] = useState<CopyFormat>('hex');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [auditScope, setAuditScope] = useState<'active' | 'all'>('active');
  const [scaleScope, setScaleScope] = useState<'both' | 'light' | 'dark'>('both');
  const [motionToggle, setMotionToggle] = useState(false);

  const audit = auditThemeContrast(resolved, config.engineering.wcagTarget);
  const visiblePairs =
    auditScope === 'all'
      ? audit.pairs
      : mode === 'dark'
        ? audit.darkPairs
        : audit.lightPairs;

  const ringRadius = 42;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (audit.score / 100) * ringCirc;

  const [x1, y1, x2, y2] = resolved.motion.cubicBezier;

  const handleCopySwatch = async (
    key: string,
    hex: string,
    oklchVal: string,
    cssVar: string,
  ) => {
    const val =
      copyFmt === 'hex' ? hex : copyFmt === 'oklch' ? oklchVal : `var(${cssVar})`;
    await copyTextToClipboard(val);
    setCopiedKey(key);
    toast({ variant: 'success', title: '已复制颜色令牌', description: val });
    window.setTimeout(() => setCopiedKey(null), 1300);
  };

  const renderScaleSet = (targetMode: ColorMode) => {
    const targetPalette = targetMode === 'dark' ? resolved.dark : resolved.light;
    const rows: Array<{ id: string; label: string; scale: ScaleResult }> = [
      { id: 'neutral', label: 'Neutral 中性', scale: targetPalette.scales.neutral },
      { id: 'primary', label: 'Primary 主色', scale: targetPalette.scales.primary },
      { id: 'secondary', label: 'Secondary 辅色', scale: targetPalette.scales.secondary },
      { id: 'success', label: 'Success 成功', scale: targetPalette.scales.success },
      { id: 'warning', label: 'Warning 警告', scale: targetPalette.scales.warning },
      { id: 'danger', label: 'Danger 危险', scale: targetPalette.scales.danger },
      { id: 'info', label: 'Info 信息', scale: targetPalette.scales.info },
    ];

    return (
      <div key={targetMode} className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-semibold" style={{ fontSize: 'var(--fm-text-xs)' }}>
            {targetMode === 'light' ? '亮色 12 阶 OKLCH 色板 (Light)' : '暗色 12 阶 OKLCH 色板 (Dark)'}
          </span>
          {targetMode === mode && (
            <FmBadge tone="primary" variant="soft">
              当前视口模式
            </FmBadge>
          )}
        </div>

        <div className="space-y-2">
          {rows.map((row) => (
            <div
              key={`${targetMode}-${row.id}`}
              className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[120px_1fr]"
            >
              <span
                className="truncate font-medium"
                style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
              >
                {row.label}
              </span>
              <div className="grid grid-cols-6 gap-1 sm:grid-cols-12">
                {STEPS.map((step) => {
                  const hex = row.scale.steps[step];
                  const ok = formatOklch(row.scale.oklch[step]);
                  const cssVar = `--${prefix}-${row.id}-${step}`;
                  const k = `${targetMode}-${row.id}-${step}`;
                  const isCopied = copiedKey === k;
                  const inkColor = pickAccessibleTextColor(hex);
                  return (
                    <button
                      key={step}
                      type="button"
                      title={`${row.label} ${step}: ${hex} | ${ok} | var(${cssVar})`}
                      onClick={() => void handleCopySwatch(k, hex, ok, cssVar)}
                      className="group relative flex h-8 cursor-pointer items-center justify-center transition-transform hover:scale-105"
                      style={{
                        backgroundColor: hex,
                        borderRadius: 'var(--fm-radius-badge)',
                        border: '1px solid var(--fm-border)',
                      }}
                    >
                      {isCopied ? (
                        <Check
                          size={13}
                          style={{
                            color: inkColor,
                          }}
                        />
                      ) : (
                        <span
                          className={`text-[10px] font-medium opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 ${numCls}`}
                          style={{
                            color: inkColor,
                          }}
                        >
                          {step}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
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
      {/* WCAG 2.1 & APCA Contrast Auditor */}
      <FmCard config={config}>
        <FmCardHeader>
          <div>
            <FmCardTitle>WCAG 2.1 + APCA 无障碍对比度审计台</FmCardTitle>
            <FmCardDescription>
              目标基线：WCAG {config.engineering.wcagTarget} · 同时校验亮色与暗色共{' '}
              {audit.totalCount} 组核心前景/背景与边界对比
            </FmCardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex p-0.5"
              style={{
                backgroundColor: 'var(--fm-subtle)',
                borderRadius: 'var(--fm-radius-control)',
              }}
            >
              {(
                [
                  ['active', `当前模式 (${mode === 'dark' ? '暗' : '亮'})`],
                  ['all', `全部 ${audit.totalCount} 项`],
                ] as const
              ).map(([sc, label]) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => setAuditScope(sc)}
                  className="cursor-pointer px-2.5 py-1 text-xs font-medium"
                  style={{
                    backgroundColor:
                      auditScope === sc ? 'var(--fm-surface)' : 'transparent',
                    color: auditScope === sc ? 'var(--fm-fg)' : 'var(--fm-fg-muted)',
                    borderRadius: 'calc(var(--fm-radius-control) - 2px)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <FmButton
              config={config}
              size="sm"
              onClick={() => {
                useFormeStore.getState().autoFixAccessibility();
                toast({
                  variant: 'success',
                  title: '已执行一键对比度修复',
                  description: `已保留品牌色相并调整明度/表面对比以适配 ${config.engineering.wcagTarget}`,
                });
              }}
              leftIcon={<Wand2 size={14} />}
            >
              一键修复对比度 (Auto-Fix)
            </FmButton>
          </div>
        </FmCardHeader>

        <div className="grid grid-cols-1 gap-5 @3xl:grid-cols-[230px_1fr]">
          {/* Score Ring Summary */}
          <div
            className="flex flex-col items-center justify-center p-4 text-center"
            style={{
              backgroundColor: 'var(--fm-subtle)',
              borderRadius: 'var(--fm-radius-control)',
              border: '1px solid var(--fm-border)',
            }}
          >
            <svg width="108" height="108" viewBox="0 0 108 108">
              <circle
                cx="54"
                cy="54"
                r={ringRadius}
                fill="none"
                stroke="var(--fm-border)"
                strokeWidth="8"
              />
              <circle
                cx="54"
                cy="54"
                r={ringRadius}
                fill="none"
                stroke={
                  audit.failedCount === 0 ? 'var(--fm-success)' : 'var(--fm-warning)'
                }
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
                transform="rotate(-90 54 54)"
              />
              <text
                x="54"
                y="53"
                textAnchor="middle"
                fill="var(--fm-fg)"
                fontSize="22"
                fontWeight="700"
              >
                {audit.score}
              </text>
              <text
                x="54"
                y="70"
                textAnchor="middle"
                fill="var(--fm-fg-muted)"
                fontSize="11"
              >
                综合评分
              </text>
            </svg>

            <div className="mt-2 flex items-center gap-1.5">
              <FmBadge
                tone={audit.failedCount === 0 ? 'success' : 'warning'}
                variant="soft"
              >
                {audit.failedCount === 0 ? (
                  <ShieldCheck size={12} />
                ) : (
                  <ShieldAlert size={12} />
                )}
                <span>WCAG {config.engineering.wcagTarget}</span>
              </FmBadge>
              <FmBadge tone="neutral" variant="outline" className={numCls}>
                {audit.passedCount}/{audit.totalCount} 通过
              </FmBadge>
            </div>
            <p
              className="mt-2 mb-0"
              style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}
            >
              {audit.failedCount === 0
                ? '亮暗双模式全部通过合规检查'
                : `尚有 ${audit.failedCount} 项低于目标对比度，可点击右上角一键修复`}
            </p>
          </div>

          {/* Pair Breakdown Grid */}
          <div
            className="grid gap-2.5"
            style={{
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
            }}
          >
            {visiblePairs.map((pair) => (
              <div
                key={`${pair.mode}-${pair.id}`}
                className="flex min-w-0 flex-col justify-between gap-2 p-3"
                style={{
                  backgroundColor: 'var(--fm-surface)',
                  border: `1px solid ${pair.passed ? 'var(--fm-border)' : 'var(--fm-danger-border)'}`,
                  borderRadius: 'var(--fm-radius-control)',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div
                      className="truncate font-medium"
                      style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg)' }}
                    >
                      {pair.label}
                    </div>
                    <div style={{ fontSize: '10.5px', color: 'var(--fm-fg-subtle)' }}>
                      {pair.mode === 'light' ? '亮色 Light' : '暗色 Dark'} · 要求 ≥{' '}
                      {pair.requiredRatio}:1
                    </div>
                  </div>
                  <FmBadge
                    tone={pair.passed ? 'success' : 'danger'}
                    className="shrink-0 whitespace-nowrap"
                  >
                    {pair.passed ? '通过' : '未达标'}
                  </FmBadge>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    className="inline-flex h-7 shrink-0 items-center gap-1.5 px-2 font-medium whitespace-nowrap"
                    style={{
                      backgroundColor: pair.bg,
                      color: pair.fg,
                      border: '1px solid var(--fm-border-strong)',
                      borderRadius: 'var(--fm-radius-badge)',
                      fontSize: '11px',
                    }}
                  >
                    <span>Aa 中</span>
                  </div>

                  <div className={`text-right ${numCls}`} style={{ fontSize: '11px' }}>
                    <div className="font-semibold whitespace-nowrap" style={{ color: 'var(--fm-fg)' }}>
                      {pair.wcagRatio.toFixed(2)}:1 ({pair.wcagRating})
                    </div>
                    <div className="whitespace-nowrap" style={{ color: 'var(--fm-fg-muted)' }}>
                      APCA Lc {pair.apcaLc.toFixed(1)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </FmCard>

      {/* 12-Step OKLCH Color Scale Matrix + 8-Color Chart Palette */}
      <FmCard config={config}>
        <FmCardHeader>
          <div>
            <FmCardTitle>12 阶 OKLCH 感知色板与图表序列</FmCardTitle>
            <FmCardDescription>
              点击任意色块即可复制对应格式的色彩令牌值
            </FmCardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex p-0.5"
              style={{
                backgroundColor: 'var(--fm-subtle)',
                borderRadius: 'var(--fm-radius-control)',
              }}
            >
              {(
                [
                  ['both', '亮+暗双态'],
                  ['light', '仅亮色'],
                  ['dark', '仅暗色'],
                ] as const
              ).map(([sc, label]) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => setScaleScope(sc)}
                  className="cursor-pointer px-2 py-1 text-xs font-medium"
                  style={{
                    backgroundColor:
                      scaleScope === sc ? 'var(--fm-surface)' : 'transparent',
                    color: scaleScope === sc ? 'var(--fm-fg)' : 'var(--fm-fg-muted)',
                    borderRadius: 'calc(var(--fm-radius-control) - 2px)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div
              className="inline-flex p-0.5"
              style={{
                backgroundColor: 'var(--fm-subtle)',
                borderRadius: 'var(--fm-radius-control)',
              }}
            >
              {(
                [
                  ['hex', 'HEX'],
                  ['oklch', 'OKLCH'],
                  ['css', 'CSS Var'],
                ] as const
              ).map(([fmt, label]) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setCopyFmt(fmt)}
                  className="cursor-pointer px-2 py-1 text-xs font-medium"
                  style={{
                    backgroundColor:
                      copyFmt === fmt ? 'var(--fm-primary)' : 'transparent',
                    color:
                      copyFmt === fmt ? 'var(--fm-primary-fg)' : 'var(--fm-fg-muted)',
                    borderRadius: 'calc(var(--fm-radius-control) - 2px)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </FmCardHeader>

        <div className="space-y-6">
          {(scaleScope === 'both'
            ? mode === 'dark'
              ? (['dark', 'light'] as const)
              : (['light', 'dark'] as const)
            : [scaleScope]
          ).map((targetMode) => renderScaleSet(targetMode))}

          {/* 8-Color Chart Palette */}
          <div
            className="space-y-2 pt-3"
            style={{ borderTop: '1px solid var(--fm-border)' }}
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold" style={{ fontSize: 'var(--fm-text-xs)' }}>
                8 色数据可视化序列 ({config.color.chartPalette} · {mode})
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {palette.semantic.chart.map((hex, idx) => {
                const chartKey = `chart-${idx}`;
                const isChartCopied = copiedKey === chartKey;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      void handleCopySwatch(
                        chartKey,
                        hex,
                        hex,
                        `--${prefix}-chart-${idx + 1}`,
                      )
                    }
                    className="flex cursor-pointer flex-col items-center gap-1 p-1.5 transition-transform hover:scale-105"
                    style={{
                      backgroundColor: 'var(--fm-subtle)',
                      border: '1px solid var(--fm-border)',
                      borderRadius: 'var(--fm-radius-control)',
                    }}
                  >
                    <span
                      className="flex h-6 w-full items-center justify-center"
                      style={{
                        backgroundColor: hex,
                        borderRadius: 'var(--fm-radius-badge)',
                      }}
                    >
                      {isChartCopied && (
                        <Check
                          size={12}
                          style={{ color: pickAccessibleTextColor(hex) }}
                        />
                      )}
                    </span>
                    <span
                      className={`font-mono ${numCls}`}
                      style={{ fontSize: '10px', color: 'var(--fm-fg-muted)' }}
                    >
                      {hex}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </FmCard>

      {/* Typography Scale Visualizer */}
      <FmCard config={config}>
        <FmCardHeader>
          <div>
            <FmCardTitle>排版字阶可视标尺 (Typography Ramp)</FmCardTitle>
            <FmCardDescription>
              基准 {resolved.typography.baseSize}px · 缩放比 {resolved.typography.scale} ·
              正文行高 {resolved.typography.bodyLineHeight}
            </FmCardDescription>
          </div>
        </FmCardHeader>

        <div className="space-y-2.5">
          {RAMP_KEYS.map((key) => {
            const spec = resolved.typography.ramp[key];
            const rem = (spec.fontSize / 16).toFixed(3).replace(/\.?0+$/, '');
            return (
              <div
                key={key}
                className="flex flex-col justify-between gap-2 pb-2 sm:flex-row sm:items-baseline"
                style={{ borderBottom: '1px dashed var(--fm-border)' }}
              >
                <div className="flex min-w-0 flex-1 items-baseline gap-3">
                  <span
                    className={`w-12 shrink-0 font-mono font-semibold ${numCls}`}
                    style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-primary)' }}
                  >
                    {key}
                  </span>
                  <span
                    className="truncate"
                    style={{
                      fontSize: `${spec.fontSize}px`,
                      lineHeight: spec.lineHeight,
                      letterSpacing: spec.letterSpacing,
                      fontWeight:
                        key === 'xs' || key === 'sm' || key === 'base'
                          ? 400
                          : resolved.typography.headingWeight,
                      color: 'var(--fm-fg)',
                    }}
                  >
                    Forme 中文混排字阶 1234.56
                  </span>
                </div>
                <div
                  className={`shrink-0 font-mono ${numCls}`}
                  style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}
                >
                  {spec.fontSize}px / {rem}rem · lh {spec.lineHeight} · ls {spec.letterSpacing}
                </div>
              </div>
            );
          })}
        </div>
      </FmCard>

      {/* Geometry, Elevation & Interactive Motion Curve Replay Lab */}
      <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-12">
        <FmCard config={config} className="min-w-0 @3xl:col-span-6">
          <FmCardHeader>
            <div>
              <FmCardTitle>空间栅格、圆角与阴影层次</FmCardTitle>
              <FmCardDescription>
                基数 {resolved.spacing.unit}px · 密度系数 {resolved.spacing.densityMultiplier}×
              </FmCardDescription>
            </div>
          </FmCardHeader>

          <div className="space-y-4">
            {/* Spacing ruler */}
            <div className="space-y-1.5">
              {SPACE_MULTIPLIERS.map((m) => {
                const px = resolved.spacing.scale[m];
                return (
                  <div key={m} className="flex items-center gap-2.5 text-xs">
                    <span
                      className={`w-14 shrink-0 font-mono ${numCls}`}
                      style={{ color: 'var(--fm-fg-muted)' }}
                    >
                      s-{m} ({px}px)
                    </span>
                    <div
                      className="h-2.5 transition-all"
                      style={{
                        width: `${Math.max(2, px * 2)}px`,
                        maxWidth: '100%',
                        backgroundColor: 'var(--fm-primary)',
                        borderRadius: 'var(--fm-radius-badge)',
                      }}
                    />
                  </div>
                );
              })}
            </div>

            {/* Radius chips */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(
                [
                  ['控件圆角', resolved.radii.control],
                  ['卡片圆角', resolved.radii.card],
                  ['徽章圆角', resolved.radii.badge],
                  ['胶囊圆角', resolved.radii.pill],
                ] as const
              ).map(([label, val]) => (
                <div
                  key={label}
                  className="flex flex-col items-center justify-center p-2.5 text-center"
                  style={{
                    backgroundColor: 'var(--fm-subtle)',
                    border: '1px solid var(--fm-border)',
                    borderRadius: `${Math.min(24, val)}px`,
                  }}
                >
                  <span style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}>
                    {label}
                  </span>
                  <span className={`font-mono font-semibold ${numCls}`} style={{ fontSize: '12px' }}>
                    {val >= 9999 ? '9999px' : `${val}px`}
                  </span>
                </div>
              ))}
            </div>

            {/* Shadow Cards */}
            <div className="grid grid-cols-3 gap-2.5 pt-1">
              {(['sm', 'md', 'lg'] as const).map((lvl) => (
                <div
                  key={lvl}
                  className="flex h-16 items-center justify-center font-mono text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--fm-surface)',
                    border: '1px solid var(--fm-border)',
                    borderRadius: 'var(--fm-radius-control)',
                    boxShadow: palette.shadows[lvl],
                  }}
                >
                  shadow-{lvl}
                </div>
              ))}
            </div>
          </div>
        </FmCard>

        {/* Interactive Motion Curve Replay Lab */}
        <FmCard config={config} className="min-w-0 @3xl:col-span-6">
          <FmCardHeader>
            <div>
              <FmCardTitle>动效曲线与微交互实验室 (Motion Lab)</FmCardTitle>
              <FmCardDescription>
                配置：{config.iconMotion.motionProfile} · fast {resolved.motion.fastMs}ms /
                base {resolved.motion.baseMs}ms / slow {resolved.motion.slowMs}ms
              </FmCardDescription>
            </div>
            <FmButton
              config={config}
              size="sm"
              onClick={() => setMotionToggle((t) => !t)}
              leftIcon={<Play size={13} />}
            >
              重放动效 (Replay)
            </FmButton>
          </FmCardHeader>

          <div className="grid grid-cols-1 gap-4 @md:grid-cols-[160px_1fr]">
            {/* SVG Cubic Bezier Plot */}
            <div
              className="flex flex-col items-center justify-center p-3"
              style={{
                backgroundColor: 'var(--fm-subtle)',
                border: '1px solid var(--fm-border)',
                borderRadius: 'var(--fm-radius-control)',
              }}
            >
              <svg width="120" height="120" viewBox="0 0 100 100" className="overflow-visible">
                <rect
                  x="10"
                  y="10"
                  width="80"
                  height="80"
                  fill="none"
                  stroke="var(--fm-border)"
                  strokeDasharray="3 3"
                />
                <line
                  x1="10"
                  y1="90"
                  x2={10 + x1 * 80}
                  y2={90 - y1 * 80}
                  stroke="var(--fm-fg-subtle)"
                  strokeWidth="1"
                />
                <line
                  x1="90"
                  y1="10"
                  x2={10 + x2 * 80}
                  y2={90 - y2 * 80}
                  stroke="var(--fm-fg-subtle)"
                  strokeWidth="1"
                />
                <path
                  d={`M 10 90 C ${10 + x1 * 80} ${90 - y1 * 80}, ${10 + x2 * 80} ${90 - y2 * 80}, 90 10`}
                  fill="none"
                  stroke="var(--fm-primary)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx={10 + x1 * 80} cy={90 - y1 * 80} r="3.5" fill="var(--fm-secondary)" />
                <circle cx={10 + x2 * 80} cy={90 - y2 * 80} r="3.5" fill="var(--fm-secondary)" />
              </svg>
              <div
                className={`mt-1 text-center font-mono ${numCls}`}
                style={{ fontSize: '10.5px', color: 'var(--fm-fg-muted)' }}
              >
                [{resolved.motion.cubicBezier.join(', ')}]
              </div>
            </div>

            {/* Interactive Motion Track */}
            <div className="flex min-w-0 flex-col justify-between gap-3">
              <div
                className="relative flex h-16 items-center overflow-hidden px-3"
                style={{
                  backgroundColor: 'var(--fm-subtle)',
                  border: '1px solid var(--fm-border)',
                  borderRadius: 'var(--fm-radius-control)',
                }}
              >
                <div
                  className="flex h-10 w-24 items-center justify-center font-medium"
                  style={{
                    backgroundColor: 'var(--fm-primary)',
                    color: 'var(--fm-primary-fg)',
                    borderRadius: 'var(--fm-radius-control)',
                    boxShadow: 'var(--fm-shadow-md)',
                    fontSize: 'var(--fm-text-xs)',
                    transform: motionToggle
                      ? 'translateX(120px) scale(1)'
                      : 'translateX(0px) scale(0.96)',
                    transitionProperty: 'transform',
                    transitionDuration: `${resolved.motion.baseMs}ms`,
                    transitionTimingFunction: resolved.motion.springEasing,
                  }}
                >
                  {motionToggle ? '终态' : '初态'}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <FmBadge tone="neutral" variant="outline" className={numCls}>
                  点击微缩 activeScale: {resolved.motion.activeScale}
                </FmBadge>
                <FmBadge tone="neutral" variant="outline" className={numCls}>
                  悬浮上移 hoverLift: {resolved.motion.hoverLift}
                </FmBadge>
              </div>
            </div>
          </div>
        </FmCard>
      </div>
    </div>
  );
}
