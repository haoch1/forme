import { useId, useState } from 'react';
import { DropdownMenu } from 'radix-ui';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  Command,
  Copy,
  Download,
  Layers,
  PanelRightOpen,
  Plus,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import {
  CJK_FONTS,
  ECOSYSTEM_META,
  LATIN_FONTS,
  MONO_FONTS,
  SURFACE_PARADIGMS,
  auditThemeContrast,
  formatOklch,
  getPresetById,
  sanitizeTokenPrefix,
} from '@/core';
import type { PreviewViewProps } from '../types';
import {
  FmBadge,
  FmButton,
  FmCard,
  FmCardDescription,
  FmCardHeader,
  FmCardTitle,
  FmDialog,
  FmDrawer,
  FmField,
  FmIcon,
  FmInput,
  FmSelect,
  FmSkeleton,
  FmSwitch,
  copyTextToClipboard,
  getCjkClass,
  getModePalette,
  getNumericClass,
  usePreviewPortal,
  usePreviewToast,
} from '../primitives';

const KPI_SPARKLINES = [
  {
    id: 'users',
    label: '月度活跃工作区',
    value: '128,450',
    delta: '+18.4%',
    tone: 'success' as const,
    data: [42, 48, 45, 56, 61, 69, 78, 84],
  },
  {
    id: 'latency',
    label: '令牌编译 P95 耗时',
    value: '14.2 ms',
    delta: '-22.1%',
    tone: 'info' as const,
    data: [29, 25, 24, 20, 18, 17, 15, 14],
  },
  {
    id: 'adoption',
    label: '多生态适配器覆盖',
    value: '13 套件',
    delta: '100% 同步',
    tone: 'primary' as const,
    data: [5, 7, 8, 9, 10, 11, 12, 13],
  },
];

const TRAFFIC_SERIES = [
  { month: '1月', tokens: 320, adapters: 180, audits: 240 },
  { month: '2月', tokens: 410, adapters: 225, audits: 290 },
  { month: '3月', tokens: 390, adapters: 260, audits: 315 },
  { month: '4月', tokens: 520, adapters: 310, audits: 380 },
  { month: '5月', tokens: 610, adapters: 390, audits: 445 },
  { month: '6月', tokens: 740, adapters: 470, audits: 530 },
];

const INITIAL_MEMBERS = [
  { id: 'm1', name: '林致远', title: '系统架构师', initials: '林', role: 'owner' },
  { id: 'm2', name: '苏晚晴', title: '体验设计负责人', initials: '苏', role: 'admin' },
  { id: 'm3', name: '陈默', title: '前端工程效能', initials: '陈', role: 'member' },
];

const TIMELINE_EVENTS = [
  {
    id: 't1',
    time: '刚刚',
    title: 'W3C DTCG v2025.10 令牌树编译完成',
    detail: '已同步明暗双态 12 阶 OKLCH 色阶与语义映射。',
    tone: 'primary' as const,
  },
  {
    id: 't2',
    time: '12 分钟前',
    title: 'WCAG 2.1 + APCA 自动复核通过',
    detail: '正文文本与主按钮对比度均满足预设无障碍标准。',
    tone: 'success' as const,
  },
  {
    id: 't3',
    time: '1 小时前',
    title: '多框架适配器差异构建',
    detail: 'Ant Design / Arco / Naive UI 覆盖文件已就绪。',
    tone: 'info' as const,
  },
];

export function OverviewView({ config, resolved, mode }: PreviewViewProps) {
  const uid = useId().replace(/:/g, '');
  const portalContainer = usePreviewPortal();
  const { toast } = usePreviewToast();

  const palette = getModePalette(resolved, mode);
  const s = palette.semantic;
  const audit = auditThemeContrast(resolved, config.engineering.wcagTarget);
  const preset = getPresetById(config.meta.presetId);
  const eco = ECOSYSTEM_META[config.meta.ecosystem];
  const paradigm = SURFACE_PARADIGMS[config.surface.paradigm];
  const latinFont = LATIN_FONTS[config.typography.latinFont];
  const cjkFont = CJK_FONTS[config.typography.cjkFont];
  const monoFont = MONO_FONTS[config.typography.monoFont];

  const numCls = getNumericClass(config);
  const cjkCls = getCjkClass(config);
  const tokenPrefix = sanitizeTokenPrefix(config.engineering.tokenPrefix);

  const [loadingBtn, setLoadingBtn] = useState(false);
  const [starred, setStarred] = useState(false);
  const [copiedActionToken, setCopiedActionToken] = useState(false);
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('yearly');
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [switches, setSwitches] = useState({
    autoSync: true,
    nightAudit: true,
    prGate: false,
  });

  // Quick Form reactive state
  const [projectInput, setProjectInput] = useState(config.meta.projectName);
  const [callbackInput, setCallbackInput] = useState('https://tokens.forme.dev/hook');
  const [freqInput, setFreqInput] = useState('realtime');
  const [touched, setTouched] = useState<{ project?: boolean; callback?: boolean }>({});
  const [submitted, setSubmitted] = useState(false);

  // Overlay states
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const projectError =
    projectInput.trim().length < 2 ? '项目标识至少需要 2 个字符。' : '';
  const callbackError =
    !callbackInput.startsWith('https://')
      ? '回调地址必须以 https:// 开头。'
      : '';

  const showProjectError =
    Boolean(projectError) &&
    (config.components.validationTiming === 'change' ||
      submitted ||
      (config.components.validationTiming === 'blur' && touched.project));

  const showCallbackError =
    Boolean(callbackError) &&
    (config.components.validationTiming === 'change' ||
      submitted ||
      (config.components.validationTiming === 'blur' && touched.callback));

  const summaryErrors = [
    showProjectError ? projectError : null,
    showCallbackError ? callbackError : null,
  ].filter(Boolean) as string[];

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTouched({ project: true, callback: true });
    if (projectError || callbackError) {
      toast({
        variant: 'danger',
        title: '表单校验未通过',
        description: projectError || callbackError,
      });
      return;
    }
    toast({
      variant: 'success',
      title: '设计令牌配置已应用',
      description: `${projectInput} · 频率 ${freqInput === 'realtime' ? '实时推送' : '每日汇总'}`,
      actionLabel: '查看通知',
      onAction: () => setDrawerOpen(true),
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
      {/* Hero Banner */}
      <FmCard config={config}>
        <div className="flex flex-col gap-3.5">
          {/* Eyebrow Badge Row: single-line at 1440px (Preset + Ecosystem + Surface Paradigm) */}
          <div className="flex flex-wrap items-center gap-2">
            <FmBadge tone="primary" variant="soft">
              <FmIcon icon={Sparkles} config={config} sizeOffset={-3} />
              <span>
                {preset ? `${preset.name} · ${preset.englishName}` : config.meta.presetId}
              </span>
            </FmBadge>
            <FmBadge tone="secondary" variant="soft">
              {eco.name}
            </FmBadge>
            <FmBadge tone="neutral" variant="outline">
              表面范式：{paradigm.name}
            </FmBadge>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-4 @3xl:items-center">
            <div className="min-w-[min(100%,260px)] flex-1">
              <h1
                className="m-0 tracking-tight"
                style={{
                  fontSize: 'var(--fm-text-3xl)',
                  fontWeight: 'var(--fm-heading-weight)',
                  letterSpacing: 'var(--fm-heading-tracking)',
                  color: 'var(--fm-fg)',
                  lineHeight: 1.2,
                }}
              >
                {config.meta.projectName}
              </h1>
              <p
                className={`mt-2 mb-0 max-w-2xl ${cjkCls}`}
                style={{
                  fontSize: 'var(--fm-text-sm)',
                  color: 'var(--fm-fg-muted)',
                }}
              >
                以 OKLCH 感知色彩、W3C DTCG 令牌与中文混排规范为底座，实时驱动{' '}
                {eco.shortName} 与通用前端组件架构。当前采用 {latinFont.name} +{' '}
                {cjkFont.name}，等宽字族 {monoFont.name}。
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <FmButton
                config={config}
                onClick={() =>
                  toast({
                    variant: 'success',
                    title: '全局令牌快照已推送',
                    description: `样式模式：${config.components.toastStyle} · 位置：${config.components.toastPosition}`,
                    actionLabel: '撤销',
                    onAction: () =>
                      toast({ variant: 'info', title: '已撤销快照操作' }),
                  })
                }
                leftIcon={<FmIcon icon={Bell} config={config} />}
              >
                触发 Toast
              </FmButton>
              <FmButton
                config={config}
                variant="outline"
                onClick={() => setDialogOpen(true)}
                leftIcon={<FmIcon icon={Layers} config={config} />}
              >
                打开 Dialog
              </FmButton>
              <FmButton
                config={config}
                variant="soft"
                onClick={() => setDrawerOpen(true)}
                leftIcon={<FmIcon icon={PanelRightOpen} config={config} />}
              >
                打开 Drawer
              </FmButton>
            </div>
          </div>

          {/* Swatch & Live Compliance Metadata Bar */}
          <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
            <div
              className="inline-flex items-center gap-2 px-2.5 py-1.5"
              style={{
                backgroundColor: 'var(--fm-subtle)',
                borderRadius: 'var(--fm-radius-control)',
                borderWidth: 'max(1px, var(--fm-border-width))',
                borderStyle: 'solid',
                borderColor: 'var(--fm-border)',
              }}
            >
              <span
                className="h-4 w-4 shrink-0 rounded-full"
                style={{
                  backgroundColor: s.primary,
                  boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.12)',
                }}
              />
              <span
                className={numCls}
                style={{
                  fontFamily: 'var(--fm-font-mono)',
                  fontSize: 'var(--fm-text-xs)',
                  color: 'var(--fm-fg)',
                }}
              >
                {s.primary} · {formatOklch(config.color.primary)}
              </span>
            </div>

            <div
              className="inline-flex items-center gap-2 px-2.5 py-1.5"
              style={{
                backgroundColor: 'var(--fm-subtle)',
                borderRadius: 'var(--fm-radius-control)',
                borderWidth: 'max(1px, var(--fm-border-width))',
                borderStyle: 'solid',
                borderColor: 'var(--fm-border)',
              }}
            >
              <span
                className="h-4 w-4 shrink-0 rounded-full"
                style={{ backgroundColor: s.secondary }}
              />
              <span
                className={numCls}
                style={{
                  fontFamily: 'var(--fm-font-mono)',
                  fontSize: 'var(--fm-text-xs)',
                  color: 'var(--fm-fg-muted)',
                }}
              >
                辅色 {s.secondary}
              </span>
            </div>

            <FmBadge
              tone={audit.failedCount === 0 ? 'success' : 'warning'}
              variant="soft"
              className="px-2.5 py-1.5"
              style={{ borderRadius: 'var(--fm-radius-control)' }}
            >
              <FmIcon
                icon={audit.failedCount === 0 ? ShieldCheck : ShieldAlert}
                config={config}
                sizeOffset={-3}
              />
              <span className={numCls}>
                WCAG {config.engineering.wcagTarget} · {audit.score}分 ({audit.passedCount}/{audit.totalCount})
              </span>
            </FmBadge>
          </div>
        </div>
      </FmCard>

      {/* 4 KPI Cards */}
      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 215px), 1fr))',
        }}
      >
        {KPI_SPARKLINES.map((kpi, idx) => {
          const strokeHex = s.chart[idx % s.chart.length];
          const gradId = `kpi-${uid}-${kpi.id}`;
          const sparkData = kpi.data.map((v, i) => ({ x: i, v }));
          return (
            <FmCard key={kpi.id} config={config} interactive className="min-w-0">
              <div className="flex items-start justify-between gap-2">
                <span
                  className="min-w-0 leading-snug"
                  style={{
                    fontSize: 'var(--fm-text-xs)',
                    color: 'var(--fm-fg-muted)',
                  }}
                >
                  {kpi.label}
                </span>
                <FmBadge
                  tone={kpi.tone}
                  variant="soft"
                  className={`shrink-0 whitespace-nowrap ${numCls}`}
                >
                  {kpi.delta}
                </FmBadge>
              </div>
              <div
                className={`mt-2 tracking-tight whitespace-nowrap ${numCls}`}
                style={{
                  fontSize: 'var(--fm-text-xl)',
                  fontWeight: 'var(--fm-heading-weight)',
                  color: 'var(--fm-fg)',
                }}
              >
                {kpi.value}
              </div>
              <div className="mt-2 h-[52px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <AreaChart data={sparkData}>
                    <defs>
                      <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={strokeHex} stopOpacity={0.35} />
                        <stop offset="95%" stopColor={strokeHex} stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="v"
                      stroke={strokeHex}
                      strokeWidth={2}
                      fill={`url(#${gradId})`}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </FmCard>
          );
        })}

        {/* 4th KPI: Live Contrast Score */}
        <FmCard config={config} interactive className="min-w-0">
          <div className="flex items-start justify-between gap-2">
            <span
              className="min-w-0 leading-snug"
              style={{
                fontSize: 'var(--fm-text-xs)',
                color: 'var(--fm-fg-muted)',
              }}
            >
              无障碍对比度评分
            </span>
            <FmBadge
              tone={audit.failedCount === 0 ? 'success' : 'warning'}
              variant="soft"
              className={`shrink-0 whitespace-nowrap ${numCls}`}
            >
              {audit.passedCount}/{audit.totalCount} 通过
            </FmBadge>
          </div>
          <div
            className={`mt-2 flex items-baseline gap-1.5 whitespace-nowrap ${numCls}`}
            style={{
              fontSize: 'var(--fm-text-xl)',
              fontWeight: 'var(--fm-heading-weight)',
              color: 'var(--fm-fg)',
            }}
          >
            <span>{audit.score}</span>
            <span
              style={{
                fontSize: 'var(--fm-text-xs)',
                color: 'var(--fm-fg-muted)',
              }}
            >
              / 100 · {config.engineering.wcagTarget}
            </span>
          </div>
          <div className="mt-4 space-y-2">
            <div
              className="h-2 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--fm-subtle)' }}
            >
              <div
                className="h-full transition-all"
                style={{
                  width: `${audit.score}%`,
                  backgroundColor:
                    audit.failedCount === 0 ? s.success.solid : s.warning.solid,
                  borderRadius: 'var(--fm-radius-pill)',
                }}
              />
            </div>
            <div
              className={`flex justify-between ${numCls}`}
              style={{
                fontSize: 'var(--fm-text-xs)',
                color: 'var(--fm-fg-muted)',
              }}
            >
              <span>双模式审计</span>
              <span>{audit.passRate}% 合规</span>
            </div>
          </div>
        </FmCard>
      </div>

      {/* Main Bento Grid */}
      <div className="grid grid-cols-1 items-stretch gap-4 @3xl:grid-cols-12">
        {/* Action & Button Matrix */}
        <FmCard
          config={config}
          className="flex h-full min-w-0 flex-col justify-between gap-4 @3xl:col-span-6"
        >
          <div className="space-y-4">
            <FmCardHeader className="mb-0">
              <div>
                <FmCardTitle>动作与按钮矩阵 (Action Matrix)</FmCardTitle>
                <FmCardDescription>
                  默认主按钮变体：{config.components.buttonVariant} · 描边{' '}
                  {config.surface.borderWidth}px · 图标 {config.iconMotion.iconSize}px
                </FmCardDescription>
              </div>
              <FmBadge tone="neutral" variant="outline" className={numCls}>
                stroke {config.iconMotion.iconStroke}
              </FmBadge>
            </FmCardHeader>

            <div className="flex flex-wrap items-center gap-2.5">
              <FmButton
                config={config}
                onClick={() =>
                  toast({
                    variant: 'info',
                    title: '执行主操作',
                    description: `当前主按钮变体为 ${config.components.buttonVariant}`,
                  })
                }
                rightIcon={<FmIcon icon={ArrowUpRight} config={config} />}
              >
                默认主按钮
              </FmButton>
              <FmButton config={config} variant="soft">
                柔和填充
              </FmButton>
              <FmButton config={config} variant="outline">
                线框次级
              </FmButton>
              <FmButton config={config} variant="ghost">
                幽灵透明
              </FmButton>
              <FmButton config={config} variant="danger">
                危险操作
              </FmButton>
              <FmButton
                config={config}
                variant="outline"
                loading={loadingBtn}
                onClick={() => {
                  setLoadingBtn(true);
                  window.setTimeout(() => setLoadingBtn(false), 1100);
                }}
              >
                {loadingBtn ? '编译中...' : '模拟加载'}
              </FmButton>
            </div>

            {/* Sizes & Icon Actions */}
            <div
              className="space-y-2.5 pt-3.5"
              style={{
                borderTopWidth: 'max(1px, var(--fm-border-width))',
                borderTopStyle: 'solid',
                borderTopColor: 'var(--fm-border)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="font-medium"
                  style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg)' }}
                >
                  尺寸阶梯与图标按钮组 (Sizes &amp; Icon Actions)
                </span>
                <span
                  className={`font-mono ${numCls}`}
                  style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}
                >
                  {resolved.spacing.controlHeight.sm}/{resolved.spacing.controlHeight.md}/
                  {resolved.spacing.controlHeight.lg}px · r:{config.surface.radius}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {(['sm', 'md', 'lg'] as const).map((sz) => (
                    <FmButton
                      key={sz}
                      config={config}
                      size={sz}
                      onClick={() =>
                        toast({
                          variant: 'info',
                          title: `尺寸阶梯 ${sz.toUpperCase()} (${resolved.spacing.controlHeight[sz]}px)`,
                          description: `变体 ${config.components.buttonVariant} · 圆角 ${resolved.radii.control}px`,
                        })
                      }
                    >
                      {sz.toUpperCase()}
                    </FmButton>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <FmButton
                    config={config}
                    size="md"
                    iconOnly
                    variant={starred ? 'auto' : 'outline'}
                    aria-label={starred ? '取消收藏设计系统' : '收藏设计系统'}
                    aria-pressed={starred}
                    title={starred ? '取消收藏' : '收藏配置'}
                    onClick={() => {
                      const next = !starred;
                      setStarred(next);
                      toast({
                        variant: next ? 'success' : 'info',
                        title: next ? '已收藏当前设计配置' : '已取消收藏',
                      });
                    }}
                  >
                    <FmIcon
                      icon={Star}
                      config={config}
                      style={starred ? { fill: 'currentColor' } : undefined}
                    />
                  </FmButton>

                  <FmButton
                    config={config}
                    size="md"
                    iconOnly
                    variant="outline"
                    aria-label="复制主色 CSS 变量"
                    title="复制主色 CSS 变量"
                    onClick={() => {
                      const tokenRef = `var(--${tokenPrefix}-primary)`;
                      void copyTextToClipboard(tokenRef).then(() => {
                        setCopiedActionToken(true);
                        toast({
                          variant: 'success',
                          title: '已复制令牌引用',
                          description: tokenRef,
                        });
                        window.setTimeout(() => setCopiedActionToken(false), 1200);
                      });
                    }}
                  >
                    <FmIcon
                      icon={copiedActionToken ? Check : Copy}
                      config={config}
                    />
                  </FmButton>

                  <FmButton
                    config={config}
                    size="md"
                    iconOnly
                    variant="soft"
                    aria-label="打开实时令牌诊断抽屉"
                    title="实时令牌诊断"
                    onClick={() => setDrawerOpen(true)}
                  >
                    <FmIcon icon={Settings} config={config} />
                  </FmButton>

                  <FmButton
                    config={config}
                    size="md"
                    iconOnly
                    variant="auto"
                    aria-label="发布或新建设计版本"
                    title="发布设计系统版本"
                    onClick={() => setDialogOpen(true)}
                  >
                    <FmIcon icon={Plus} config={config} />
                  </FmButton>
                </div>
              </div>
            </div>
          </div>

          <div
            className="flex flex-wrap items-center justify-between gap-3 pt-3"
            style={{
              borderTopWidth: 'max(1px, var(--fm-border-width))',
              borderTopStyle: 'solid',
              borderTopColor: 'var(--fm-border)',
            }}
          >
            {/* Split button with Radix DropdownMenu */}
            <div className="inline-flex items-center">
              <FmButton
                config={config}
                size="sm"
                onClick={() =>
                  toast({ variant: 'success', title: '已触发构建导出' })
                }
                style={{
                  borderTopRightRadius: 0,
                  borderBottomRightRadius: 0,
                }}
                leftIcon={<FmIcon icon={Download} config={config} sizeOffset={-2} />}
              >
                发布令牌包
              </FmButton>
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <FmButton
                    config={config}
                    size="sm"
                    aria-label="更多发布选项"
                    style={{
                      borderTopLeftRadius: 0,
                      borderBottomLeftRadius: 0,
                      borderLeft:
                        '1px solid color-mix(in srgb, currentColor 22%, transparent)',
                      paddingLeft: 8,
                      paddingRight: 8,
                    }}
                  >
                    <FmIcon icon={ChevronDown} config={config} sizeOffset={-2} />
                  </FmButton>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal container={portalContainer ?? undefined}>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={6}
                    className="z-50 min-w-44 p-1"
                    style={{
                      backgroundColor: 'var(--fm-elevated)',
                      color: 'var(--fm-fg)',
                      border: 'max(1px, var(--fm-border-width)) solid var(--fm-border-strong)',
                      borderRadius: 'var(--fm-radius-card)',
                      boxShadow: 'var(--fm-shadow-lg)',
                      fontFamily: 'var(--fm-font-sans)',
                    }}
                  >
                    {['导出 W3C DTCG JSON', '同步 Figma Variables', '生成变更日志'].map(
                      (label) => (
                        <DropdownMenu.Item
                          key={label}
                          onSelect={() =>
                            toast({ variant: 'info', title: `已选择：${label}` })
                          }
                          className="cursor-pointer px-2.5 py-1.5 outline-none data-[highlighted]:bg-(--fm-primary-soft) data-[highlighted]:text-(--fm-primary-soft-fg)"
                          style={{
                            borderRadius: 'var(--fm-radius-control)',
                            fontSize: 'var(--fm-text-xs)',
                          }}
                        >
                          {label}
                        </DropdownMenu.Item>
                      ),
                    )}
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </div>

            {/* Kbd shortcuts */}
            <div className="flex items-center gap-2">
              <span
                style={{
                  fontSize: 'var(--fm-text-xs)',
                  color: 'var(--fm-fg-muted)',
                }}
              >
                快捷指令
              </span>
              {[
                ['⌘', 'K'],
                ['⌘', 'Z'],
              ].map((keys, idx) => (
                <span key={idx} className="inline-flex items-center gap-0.5">
                  {keys.map((k) => (
                    <kbd
                      key={k}
                      className="inline-flex h-5 min-w-5 items-center justify-center px-1.5 font-mono text-[11px]"
                      style={{
                        backgroundColor: 'var(--fm-subtle)',
                        color: 'var(--fm-fg)',
                        border: '1px solid var(--fm-border-strong)',
                        borderRadius: 'var(--fm-radius-badge)',
                        boxShadow: 'var(--fm-shadow-sm)',
                      }}
                    >
                      {k}
                    </kbd>
                  ))}
                </span>
              ))}
            </div>
          </div>
        </FmCard>

        {/* Live Quick Form Card */}
        <FmCard config={config} className="flex h-full min-w-0 flex-col @3xl:col-span-6">
          <FmCardHeader>
            <div>
              <FmCardTitle>响应式表单规范 (Quick Form)</FmCardTitle>
              <FmCardDescription>
                标签 {config.components.labelPlacement} · 校验{' '}
                {config.components.validationTiming} · 错误展示{' '}
                {config.components.errorPlacement}
              </FmCardDescription>
            </div>
            <FmBadge tone="info" variant="soft">
              {config.components.inputVariant}
            </FmBadge>
          </FmCardHeader>

          {config.components.errorPlacement === 'summary' &&
            summaryErrors.length > 0 && (
              <div
                className="mb-3 flex items-start gap-2 px-3 py-2"
                style={{
                  backgroundColor: 'var(--fm-danger-soft)',
                  color: 'var(--fm-danger-soft-fg)',
                  border: '1px solid var(--fm-danger-border)',
                  borderRadius: 'var(--fm-radius-control)',
                  fontSize: 'var(--fm-text-xs)',
                }}
              >
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold">请修正以下问题：</div>
                  <ul className="mt-0.5 mb-0 list-disc pl-4">
                    {summaryErrors.map((err) => (
                      <li key={err}>{err}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

          <form
            onSubmit={handleQuickSubmit}
            className="flex flex-1 flex-col justify-between gap-3"
          >
            <div className="space-y-3">
              <FmField
                config={config}
                label="工作区名称"
                required
                error={showProjectError ? projectError : undefined}
              >
                <FmInput
                  config={config}
                  value={projectInput}
                  onChange={(e) => setProjectInput(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, project: true }))}
                  hasError={showProjectError}
                  placeholder="例如：Forme Cloud"
                />
              </FmField>

              <FmField
                config={config}
                label="Webhook 端点"
                required
                error={showCallbackError ? callbackError : undefined}
              >
                <FmInput
                  config={config}
                  value={callbackInput}
                  onChange={(e) => setCallbackInput(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, callback: true }))}
                  hasError={showCallbackError}
                  placeholder="https://..."
                />
              </FmField>

              <FmField config={config} label="同步频率">
                <FmSelect
                  config={config}
                  value={freqInput}
                  onValueChange={setFreqInput}
                  options={[
                    { value: 'realtime', label: '实时增量同步 (Webhook)' },
                    { value: 'hourly', label: '每小时批量构建' },
                    { value: 'daily', label: '每日凌晨审计归档' },
                  ]}
                />
              </FmField>
            </div>

            <div className="flex justify-end pt-1">
              <FmButton
                config={config}
                type="submit"
                leftIcon={<FmIcon icon={Send} config={config} sizeOffset={-2} />}
              >
                保存并校验
              </FmButton>
            </div>
          </form>
        </FmCard>

        {/* Live Area / Bar Chart */}
        <FmCard config={config} className="min-w-0 @3xl:col-span-7">
          <FmCardHeader>
            <div>
              <FmCardTitle>跨生态令牌调用趋势</FmCardTitle>
              <FmCardDescription>
                使用 {config.color.chartPalette} 数据可视化序列 ({mode === 'dark' ? '暗色适配' : '亮色适配'})
              </FmCardDescription>
            </div>
            <div
              className="inline-flex p-0.5"
              style={{
                backgroundColor: 'var(--fm-subtle)',
                borderRadius: 'var(--fm-radius-control)',
              }}
            >
              {(['area', 'bar'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setChartType(type)}
                  className="cursor-pointer px-2.5 py-1 font-medium transition-all"
                  style={{
                    fontSize: 'var(--fm-text-xs)',
                    backgroundColor:
                      chartType === type ? 'var(--fm-surface)' : 'transparent',
                    color: chartType === type ? 'var(--fm-fg)' : 'var(--fm-fg-muted)',
                    borderRadius: 'calc(var(--fm-radius-control) - 2px)',
                    boxShadow: chartType === type ? 'var(--fm-shadow-sm)' : 'none',
                  }}
                >
                  {type === 'area' ? '面积趋势' : '柱状对比'}
                </button>
              ))}
            </div>
          </FmCardHeader>

          <div className="h-[230px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              {chartType === 'area' ? (
                <AreaChart data={TRAFFIC_SERIES}>
                  <defs>
                    <linearGradient id={`ov-c1-${uid}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={s.chart[0]} stopOpacity={0.32} />
                      <stop offset="95%" stopColor={s.chart[0]} stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id={`ov-c2-${uid}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={s.chart[1]} stopOpacity={0.28} />
                      <stop offset="95%" stopColor={s.chart[1]} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={s.border} vertical={false} />
                  <XAxis dataKey="month" stroke={s.fgMuted} fontSize={12} tickLine={false} />
                  <YAxis stroke={s.fgMuted} fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: s.elevated,
                      borderColor: s.borderStrong,
                      borderRadius: `${resolved.radii.control}px`,
                      color: s.fg,
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="tokens"
                    name="令牌分发 (k)"
                    stroke={s.chart[0]}
                    strokeWidth={2}
                    fill={`url(#ov-c1-${uid})`}
                  />
                  <Area
                    type="monotone"
                    dataKey="adapters"
                    name="框架适配 (k)"
                    stroke={s.chart[1]}
                    strokeWidth={2}
                    fill={`url(#ov-c2-${uid})`}
                  />
                </AreaChart>
              ) : (
                <BarChart data={TRAFFIC_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" stroke={s.border} vertical={false} />
                  <XAxis dataKey="month" stroke={s.fgMuted} fontSize={12} tickLine={false} />
                  <YAxis stroke={s.fgMuted} fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: s.elevated,
                      borderColor: s.borderStrong,
                      borderRadius: `${resolved.radii.control}px`,
                      color: s.fg,
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="tokens"
                    name="令牌分发 (k)"
                    fill={s.chart[0]}
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="adapters"
                    name="框架适配 (k)"
                    fill={s.chart[1]}
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="audits"
                    name="无障碍巡检"
                    fill={s.chart[2]}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </FmCard>

        {/* Plan Segmented & Team Role Card */}
        <FmCard config={config} className="min-w-0 @3xl:col-span-5">
          <FmCardHeader>
            <div>
              <FmCardTitle>订阅方案与团队协作</FmCardTitle>
              <FmCardDescription>支持分段切换与下拉角色权限分配</FmCardDescription>
            </div>
          </FmCardHeader>

          <div
            className="flex items-center justify-between gap-3 p-3"
            style={{
              backgroundColor: 'var(--fm-subtle)',
              borderRadius: 'var(--fm-radius-control)',
              border: '1px solid var(--fm-border)',
            }}
          >
            <div>
              <div
                className="font-semibold"
                style={{ fontSize: 'var(--fm-text-sm)', color: 'var(--fm-fg)' }}
              >
                企业设计系统版
              </div>
              <div
                className={numCls}
                style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
              >
                <strong
                  style={{ fontSize: 'var(--fm-text-lg)', color: 'var(--fm-primary)' }}
                >
                  ¥{billing === 'yearly' ? '159' : '199'}
                </strong>{' '}
                / 席位 / 月
              </div>
            </div>
            <div
              className="inline-flex p-0.5"
              style={{
                backgroundColor: 'var(--fm-surface)',
                borderRadius: 'var(--fm-radius-control)',
                border: '1px solid var(--fm-border)',
              }}
            >
              {[
                { id: 'monthly' as const, label: '按月' },
                { id: 'yearly' as const, label: '按年 · 8折' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBilling(opt.id)}
                  className="cursor-pointer px-2.5 py-1 font-medium"
                  style={{
                    fontSize: 'var(--fm-text-xs)',
                    backgroundColor:
                      billing === opt.id ? 'var(--fm-primary)' : 'transparent',
                    color:
                      billing === opt.id ? 'var(--fm-primary-fg)' : 'var(--fm-fg-muted)',
                    borderRadius: 'calc(var(--fm-radius-control) - 2px)',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2.5">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between gap-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-semibold"
                    style={{
                      backgroundColor: 'var(--fm-primary-soft)',
                      color: 'var(--fm-primary-soft-fg)',
                      fontSize: 'var(--fm-text-xs)',
                    }}
                  >
                    {member.initials}
                  </div>
                  <div className="min-w-0">
                    <div
                      className="truncate font-medium"
                      style={{ fontSize: 'var(--fm-text-sm)', color: 'var(--fm-fg)' }}
                    >
                      {member.name}
                    </div>
                    <div
                      className="truncate"
                      style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
                    >
                      {member.title}
                    </div>
                  </div>
                </div>
                <div className="w-28 shrink-0">
                  <FmSelect
                    config={config}
                    size="sm"
                    value={member.role}
                    onValueChange={(nextRole) => {
                      setMembers((prev) =>
                        prev.map((m) =>
                          m.id === member.id ? { ...m, role: nextRole } : m,
                        ),
                      );
                      toast({
                        variant: 'info',
                        title: `已调整 ${member.name} 的权限`,
                        description: `新角色：${nextRole}`,
                      });
                    }}
                    options={[
                      { value: 'owner', label: '所有者' },
                      { value: 'admin', label: '管理员' },
                      { value: 'member', label: '协作者' },
                    ]}
                  />
                </div>
              </div>
            ))}
          </div>
        </FmCard>

        {/* Activity Timeline & Switches */}
        <FmCard config={config} className="min-w-0 @3xl:col-span-6">
          <FmCardHeader>
            <div>
              <FmCardTitle>系统动态与开关策略</FmCardTitle>
              <FmCardDescription>实时事件流与自动化工程护栏</FmCardDescription>
            </div>
            <FmIcon icon={Activity} config={config} style={{ color: 'var(--fm-primary)' }} />
          </FmCardHeader>

          <div className="space-y-3">
            {TIMELINE_EVENTS.map((ev, index) => (
              <div key={ev.id} className="relative flex gap-3 pl-5">
                {index < TIMELINE_EVENTS.length - 1 && (
                  <span
                    className="absolute top-5 bottom-[-12px] left-[5px] w-px"
                    style={{ backgroundColor: 'var(--fm-border)' }}
                  />
                )}
                <span
                  className="absolute top-1.5 left-0 h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: `var(--fm-${ev.tone})` }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-medium"
                      style={{ fontSize: 'var(--fm-text-sm)', color: 'var(--fm-fg)' }}
                    >
                      {ev.title}
                    </span>
                    <span
                      className={numCls}
                      style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-subtle)' }}
                    >
                      {ev.time}
                    </span>
                  </div>
                  <p
                    className="mt-0.5 mb-0"
                    style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
                  >
                    {ev.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div
            className="mt-4 space-y-2.5 pt-3"
            style={{
              borderTopWidth: 'max(1px, var(--fm-border-width))',
              borderTopStyle: 'solid',
              borderTopColor: 'var(--fm-border)',
            }}
          >
            {[
              {
                key: 'autoSync' as const,
                label: '自动同步 DTCG 令牌变更',
                desc: '每次提交自动生成 CSS Variables 与适配器文件',
              },
              {
                key: 'nightAudit' as const,
                label: '开启暗色模式对比度巡检',
                desc: '验证 APCA Lc 与 WCAG 2.1 双指标',
              },
              {
                key: 'prGate' as const,
                label: '低对比度 PR 阻断门禁',
                desc: '未达标配色禁止合并至主分支',
              },
            ].map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div
                    className="font-medium"
                    style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg)' }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}
                  >
                    {item.desc}
                  </div>
                </div>
                <FmSwitch
                  config={config}
                  aria-label={item.label}
                  checked={switches[item.key]}
                  onCheckedChange={(checked) =>
                    setSwitches((prev) => ({ ...prev, [item.key]: checked }))
                  }
                />
              </div>
            ))}
          </div>
        </FmCard>

        {/* CJK Editorial Reading, Badges & Skeleton Card */}
        <FmCard config={config} className="min-w-0 @3xl:col-span-6">
          <FmCardHeader>
            <div>
              <FmCardTitle>中文混排阅读与语义徽章</FmCardTitle>
              <FmCardDescription>
                基准 {config.typography.baseSize}px · 行高{' '}
                {config.typography.bodyLineHeight} · 骨架屏{' '}
                {config.iconMotion.skeletonStyle}
              </FmCardDescription>
            </div>
            <FmBadge tone="primary" variant="outline">
              CJK {config.typography.cjkOpticalSpacing ? '光学优化' : '标准'}
            </FmBadge>
          </FmCardHeader>

          <blockquote
            className={`m-0 px-3.5 py-2.5 ${cjkCls}`}
            style={{
              backgroundColor: 'var(--fm-subtle)',
              borderLeft: '3px solid var(--fm-primary)',
              borderRadius: 'var(--fm-radius-control)',
              fontSize: 'var(--fm-text-sm)',
              color: 'var(--fm-fg)',
            }}
          >
            Forme v2 将 <code style={{ fontFamily: 'var(--fm-font-mono)' }}>OKLCH</code>{' '}
            色彩阶梯与中英混排节奏解耦抽象：无论团队最终采用 Ant Design、TDesign、Naive UI
            还是 Tailwind CSS v4，设计决策均保持单一可信源（Single Source of Truth）。
          </blockquote>

          <div className="mt-4 flex flex-wrap gap-2">
            <FmBadge tone="primary">Primary 品牌</FmBadge>
            <FmBadge tone="secondary">Secondary 辅色</FmBadge>
            <FmBadge tone="success">Success 通过</FmBadge>
            <FmBadge tone="warning">Warning 预警</FmBadge>
            <FmBadge tone="danger">Danger 异常</FmBadge>
            <FmBadge tone="info">Info 说明</FmBadge>
          </div>

          <div
            className="mt-4 p-3"
            style={{
              backgroundColor: 'var(--fm-canvas)',
              border: '1px solid var(--fm-border)',
              borderRadius: 'var(--fm-radius-control)',
            }}
          >
            <div
              className="mb-2 flex items-center justify-between"
              style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
            >
              <span>骨架屏实时预览 ({config.iconMotion.skeletonStyle})</span>
              <FmIcon icon={Zap} config={config} sizeOffset={-2} />
            </div>
            <div className="flex items-center gap-3">
              <FmSkeleton config={config} circle className="h-10 w-10 shrink-0" />
              <div className="flex-1 space-y-2">
                <FmSkeleton config={config} className="h-3.5 w-2/3" />
                <FmSkeleton config={config} className="h-3 w-full" />
              </div>
            </div>
          </div>
        </FmCard>
      </div>

      {/* Interactive Dialog & Drawer */}
      <FmDialog
        config={config}
        mode={mode}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="发布设计系统版本 v2.4.0"
        description={`该弹窗通过 PreviewPortalContext 严格隔离在当前 [data-forme-preview] (${mode}) 作用域中，并响应遮罩策略 ${config.components.modalBackdrop}。`}
        footer={
          <>
            <FmButton
              config={config}
              variant="outline"
              onClick={() => setDialogOpen(false)}
            >
              取消
            </FmButton>
            <FmButton
              config={config}
              onClick={() => {
                setDialogOpen(false);
                toast({
                  variant: 'success',
                  title: '版本 v2.4.0 已发布',
                  description: '已同步导出至选定组件库生态。',
                });
              }}
              leftIcon={<FmIcon icon={Check} config={config} sizeOffset={-2} />}
            >
              确认发布
            </FmButton>
          </>
        }
      >
        <div
          className="space-y-2 p-3"
          style={{
            backgroundColor: 'var(--fm-subtle)',
            borderRadius: 'var(--fm-radius-control)',
            fontSize: 'var(--fm-text-xs)',
            color: 'var(--fm-fg-muted)',
          }}
        >
          <div>
            • 点击遮罩关闭：
            <strong style={{ color: 'var(--fm-fg)' }}>
              {config.components.modalCloseOnBackdrop ? '允许' : '禁止 (需点按钮关闭)'}
            </strong>
          </div>
          <div>
            • 遮罩模式：
            <strong style={{ color: 'var(--fm-fg)' }}>
              {config.components.modalBackdrop}
            </strong>
          </div>
          <div>
            • 无障碍焦点管理：Radix Dialog FocusScope + ARIA Title/Description
          </div>
        </div>
      </FmDialog>

      <FmDrawer
        config={config}
        mode={mode}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title="实时令牌诊断抽屉"
        description={`当前视口模式：${mode} · 表面范式：${paradigm.name}`}
        footer={
          <FmButton config={config} onClick={() => setDrawerOpen(false)}>
            完成检查
          </FmButton>
        }
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <div
              className="font-semibold"
              style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg)' }}
            >
              核心语义色实时采样
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Canvas 画布', val: s.canvas },
                { label: 'Surface 表面', val: s.surface },
                { label: 'Primary 主色', val: s.primary },
                { label: 'Secondary 辅色', val: s.secondary },
              ].map((sw) => (
                <div
                  key={sw.label}
                  className="flex items-center gap-2 p-2"
                  style={{
                    backgroundColor: 'var(--fm-subtle)',
                    borderRadius: 'var(--fm-radius-control)',
                    border: '1px solid var(--fm-border)',
                  }}
                >
                  <span
                    className="h-5 w-5 shrink-0 rounded"
                    style={{
                      backgroundColor: sw.val,
                      border: '1px solid var(--fm-border-strong)',
                    }}
                  />
                  <div className="min-w-0">
                    <div style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}>
                      {sw.label}
                    </div>
                    <div
                      className={numCls}
                      style={{
                        fontFamily: 'var(--fm-font-mono)',
                        fontSize: '11px',
                        color: 'var(--fm-fg)',
                      }}
                    >
                      {sw.val}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="flex items-center justify-between p-3"
            style={{
              backgroundColor: 'var(--fm-primary-soft)',
              color: 'var(--fm-primary-soft-fg)',
              borderRadius: 'var(--fm-radius-control)',
              fontSize: 'var(--fm-text-xs)',
            }}
          >
            <div className="flex items-center gap-2">
              <Command size={14} />
              <span>快捷键 ⌘K 可快速唤醒命令面板</span>
            </div>
          </div>
        </div>
      </FmDrawer>
    </div>
  );
}
