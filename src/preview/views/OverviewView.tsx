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
  AlertCircle,
  Check,
  ChevronDown,
  Command,
  Copy,
  Download,
  Plus,
  RotateCcw,
  Send,
  Settings,
  Star,
} from 'lucide-react';
import {
  CJK_FONTS,
  ECOSYSTEM_META,
  LATIN_FONTS,
  SURFACE_PARADIGMS,
  auditThemeContrast,
  getPresetById,
  sanitizeTokenPrefix,
} from '@/core';
import type { PreviewViewProps } from '../types';
import {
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

const KPI_METRICS = [
  {
    id: 'users',
    label: '月度活跃工作区',
    value: '128,450',
    delta: '+18.4%',
    positive: true,
    data: [42, 48, 45, 56, 61, 69, 78, 84],
  },
  {
    id: 'latency',
    label: '令牌编译 P95',
    value: '14.2 ms',
    delta: '-22.1%',
    positive: true,
    data: [29, 25, 24, 20, 18, 17, 15, 14],
  },
  {
    id: 'adoption',
    label: '生态适配套件',
    value: '13 套件',
    delta: '100% 同步',
    positive: false,
    data: [5, 7, 8, 9, 10, 11, 12, 13],
  },
];

const TRAFFIC_SERIES = [
  { month: '1月', tokens: 320, adapters: 180 },
  { month: '2月', tokens: 410, adapters: 225 },
  { month: '3月', tokens: 390, adapters: 260 },
  { month: '4月', tokens: 520, adapters: 310 },
  { month: '5月', tokens: 610, adapters: 390 },
  { month: '6月', tokens: 740, adapters: 470 },
];

const RECENT_RELEASES = [
  {
    version: 'v2.4.0',
    author: '林致远',
    initials: '林',
    ecosystem: 'Tailwind CSS v4',
    status: 'published' as const,
    statusLabel: '已发布',
    duration: '14.2 ms',
  },
  {
    version: 'v2.3.8',
    author: '苏晚晴',
    initials: '苏',
    ecosystem: 'Ant Design 5/6',
    status: 'verified' as const,
    statusLabel: '已校验',
    duration: '18.6 ms',
  },
  {
    version: 'v2.3.7',
    author: '陈默',
    initials: '陈',
    ecosystem: 'shadcn/ui',
    status: 'syncing' as const,
    statusLabel: '同步中',
    duration: '12.9 ms',
  },
  {
    version: 'v2.3.5',
    author: '周岚',
    initials: '周',
    ecosystem: 'W3C DTCG JSON',
    status: 'published' as const,
    statusLabel: '已发布',
    duration: '11.4 ms',
  },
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
    active: true,
  },
  {
    id: 't2',
    time: '12 分钟前',
    title: 'WCAG 2.1 + APCA 自动复核通过',
    detail: '正文文本与主按钮对比度均满足预设无障碍标准。',
    active: false,
  },
  {
    id: 't3',
    time: '1 小时前',
    title: '多框架适配器差异构建',
    detail: 'Ant Design / Arco / Naive UI 覆盖文件已就绪。',
    active: false,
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

  // Workspace Settings Form reactive state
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
      title: '工作区配置已保存',
      description: `${projectInput} · 频率 ${freqInput === 'realtime' ? '实时同步' : '定期构建'}`,
      actionLabel: '查看令牌',
      onAction: () => setDrawerOpen(true),
    });
  };

  const handleResetForm = () => {
    setProjectInput(config.meta.projectName);
    setCallbackInput('https://tokens.forme.dev/hook');
    setFreqInput('realtime');
    setTouched({});
    setSubmitted(false);
    toast({ variant: 'info', title: '已恢复默认配置' });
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
      {/* 1. Clean Unboxed Page Header (Vercel / Stripe / Linear Pattern) */}
      <header className="flex flex-col justify-between gap-3 pb-1 @3xl:flex-row @3xl:items-center">
        <div className="min-w-0 flex-1">
          <h1
            className="m-0 truncate tracking-tight"
            style={{
              fontSize: 'var(--fm-text-2xl)',
              fontWeight: 'var(--fm-heading-weight)',
              letterSpacing: 'var(--fm-heading-tracking)',
              color: 'var(--fm-fg)',
              lineHeight: 1.25,
            }}
          >
            {config.meta.projectName}
          </h1>
          <p
            className={`mt-1 mb-0 truncate ${cjkCls} ${numCls}`}
            style={{
              fontSize: 'var(--fm-text-xs)',
              color: 'var(--fm-fg-muted)',
            }}
          >
            {preset ? preset.name : config.meta.presetId} · {eco.shortName} ·{' '}
            {latinFont.name} + {cjkFont.name} · WCAG{' '}
            {config.engineering.wcagTarget} {audit.score}分
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <FmButton
            config={config}
            size="sm"
            variant="outline"
            onClick={() => setDrawerOpen(true)}
          >
            令牌详情
          </FmButton>
          <FmButton
            config={config}
            size="sm"
            onClick={() => setDialogOpen(true)}
            leftIcon={<FmIcon icon={Plus} config={config} sizeOffset={-2} />}
          >
            新建发布
          </FmButton>
        </div>
      </header>

      {/* 2. Unified 4-Column Hairline KPI Bar (Stripe / Vercel Pattern) */}
      <FmCard config={config} noPadding className="overflow-hidden">
        <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4">
          {KPI_METRICS.map((kpi, idx) => {
            const gradId = `kpi-${uid}-${kpi.id}`;
            const sparkData = kpi.data.map((v, i) => ({ x: i, v }));
            const borderCls =
              idx === 0
                ? 'border-b @md:border-r @3xl:border-b-0'
                : idx === 1
                  ? 'border-b @3xl:border-b-0 @3xl:border-r'
                  : 'border-b @md:border-b-0 @md:border-r';

            return (
              <div
                key={kpi.id}
                className={`flex min-w-0 flex-col justify-between px-4 py-3.5 ${borderCls}`}
                style={{ borderColor: 'var(--fm-border)' }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className="truncate"
                    style={{
                      fontSize: 'var(--fm-text-xs)',
                      color: 'var(--fm-fg-muted)',
                    }}
                  >
                    {kpi.label}
                  </span>
                  <span
                    className={`shrink-0 font-medium whitespace-nowrap ${numCls}`}
                    style={{
                      fontSize: '11px',
                      color: kpi.positive
                        ? 'var(--fm-success-soft-fg)'
                        : 'var(--fm-fg-muted)',
                    }}
                  >
                    {kpi.delta}
                  </span>
                </div>

                <div
                  className={`mt-1.5 tracking-tight whitespace-nowrap ${numCls}`}
                  style={{
                    fontSize: 'var(--fm-text-xl)',
                    fontWeight: 'var(--fm-heading-weight)',
                    color: 'var(--fm-fg)',
                  }}
                >
                  {kpi.value}
                </div>

                <div className="mt-2 h-[38px] w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <AreaChart data={sparkData}>
                      <defs>
                        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={s.primary} stopOpacity={0.18} />
                          <stop offset="95%" stopColor={s.primary} stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <Area
                        type="monotone"
                        dataKey="v"
                        stroke={s.primary}
                        strokeWidth={1.6}
                        fill={`url(#${gradId})`}
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            );
          })}

          {/* 4th Metric: Live Contrast Score */}
          <div className="flex min-w-0 flex-col justify-between px-4 py-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <span
                className="truncate"
                style={{
                  fontSize: 'var(--fm-text-xs)',
                  color: 'var(--fm-fg-muted)',
                }}
              >
                无障碍合规评分
              </span>
              <span
                className={`shrink-0 font-medium whitespace-nowrap ${numCls}`}
                style={{
                  fontSize: '11px',
                  color:
                    audit.failedCount === 0
                      ? 'var(--fm-success-soft-fg)'
                      : 'var(--fm-warning-soft-fg)',
                }}
              >
                {audit.passedCount}/{audit.totalCount} 通过
              </span>
            </div>

            <div
              className={`mt-1.5 flex items-baseline gap-1.5 whitespace-nowrap ${numCls}`}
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
                  fontWeight: 500,
                  color: 'var(--fm-fg-muted)',
                }}
              >
                / 100
              </span>
            </div>

            <div className="mt-3 space-y-1.5">
              <div
                className="h-1.5 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: 'var(--fm-subtle)' }}
              >
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${audit.score}%`,
                    backgroundColor:
                      audit.failedCount === 0 ? s.primary : s.warning.solid,
                    borderRadius: 'var(--fm-radius-pill)',
                  }}
                />
              </div>
              <div
                className={`flex justify-between ${numCls}`}
                style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}
              >
                <span>WCAG {config.engineering.wcagTarget}</span>
                <span>{audit.passRate}% 达标</span>
              </div>
            </div>
          </div>
        </div>
      </FmCard>

      {/* 3. Primary Asymmetric Commercial Workspace Grid (7 : 5 split) */}
      <div className="grid grid-cols-1 items-start gap-4 @3xl:grid-cols-12">
        {/* Left Column (7/12): Analytics Trend + Recent Releases */}
        <div className="flex min-w-0 flex-col gap-4 @3xl:col-span-7">
          {/* Analytics Trend Card */}
          <FmCard config={config} className="min-w-0">
            <FmCardHeader>
              <div>
                <FmCardTitle>令牌分发与适配趋势</FmCardTitle>
                <FmCardDescription>
                  近 6 个月核心令牌分发量与生态适配对比 ({mode === 'dark' ? '暗色' : '亮色'})
                </FmCardDescription>
              </div>
              <div
                className="inline-flex shrink-0 p-0.5"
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
                      color:
                        chartType === type ? 'var(--fm-fg)' : 'var(--fm-fg-muted)',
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
                        <stop offset="5%" stopColor={s.primary} stopOpacity={0.18} />
                        <stop offset="95%" stopColor={s.primary} stopOpacity={0.01} />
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
                      stroke={s.primary}
                      strokeWidth={1.75}
                      fill={`url(#ov-c1-${uid})`}
                    />
                    <Area
                      type="monotone"
                      dataKey="adapters"
                      name="框架适配 (k)"
                      stroke={s.fgSubtle}
                      strokeWidth={1.5}
                      strokeDasharray="4 3"
                      fill="none"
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
                      fill={s.primary}
                      radius={[3, 3, 0, 0]}
                    />
                    <Bar
                      dataKey="adapters"
                      name="框架适配 (k)"
                      fill={s.borderStrong}
                      radius={[3, 3, 0, 0]}
                    />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </FmCard>

          {/* Recent Releases Table Card */}
          <FmCard config={config} className="min-w-0">
            <FmCardHeader>
              <div>
                <FmCardTitle>近期版本与生态发布</FmCardTitle>
                <FmCardDescription>
                  自动编译 W3C DTCG 令牌与多生态主题产物
                </FmCardDescription>
              </div>
            </FmCardHeader>

            <div className="overflow-x-auto">
              <table
                className="w-full border-collapse text-left"
                style={{ fontSize: 'var(--fm-text-xs)' }}
              >
                <thead>
                  <tr
                    style={{
                      color: 'var(--fm-fg-muted)',
                      borderBottom: '1px solid var(--fm-border)',
                    }}
                  >
                    <th className="py-2 pr-3 font-medium">版本</th>
                    <th className="px-3 py-2 font-medium">目标生态</th>
                    <th className="px-3 py-2 font-medium">状态</th>
                    <th className="py-2 pl-3 text-right font-medium">耗时</th>
                  </tr>
                </thead>
                <tbody>
                  {RECENT_RELEASES.map((rel, idx) => {
                    const dotColor =
                      rel.status === 'syncing' ? 'var(--fm-info)' : 'var(--fm-success)';
                    return (
                      <tr
                        key={rel.version}
                        style={{
                          borderBottom:
                            idx < RECENT_RELEASES.length - 1
                              ? '1px solid var(--fm-border)'
                              : undefined,
                        }}
                      >
                        <td className="py-2.5 pr-3">
                          <div className="flex items-center gap-2">
                            <span
                              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-medium"
                              style={{
                                backgroundColor: 'var(--fm-subtle)',
                                color: 'var(--fm-fg)',
                              }}
                            >
                              {rel.initials}
                            </span>
                            <div className="min-w-0">
                              <span
                                className={`font-mono font-medium ${numCls}`}
                                style={{ color: 'var(--fm-fg)' }}
                              >
                                {rel.version}
                              </span>
                              <span
                                className="ml-1.5"
                                style={{ color: 'var(--fm-fg-muted)' }}
                              >
                                · {rel.author}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5" style={{ color: 'var(--fm-fg-muted)' }}>
                          {rel.ecosystem}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className="inline-flex items-center gap-1.5 whitespace-nowrap"
                            style={{ color: 'var(--fm-fg)' }}
                          >
                            <span
                              className="h-1.5 w-1.5 shrink-0 rounded-full"
                              style={{ backgroundColor: dotColor }}
                            />
                            <span>{rel.statusLabel}</span>
                          </span>
                        </td>
                        <td
                          className={`py-2.5 pl-3 text-right font-mono whitespace-nowrap ${numCls}`}
                          style={{ color: 'var(--fm-fg-muted)' }}
                        >
                          {rel.duration}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </FmCard>
        </div>

        {/* Right Column (5/12): Workspace Settings Form + Team & Policy */}
        <div className="flex min-w-0 flex-col gap-4 @3xl:col-span-5">
          {/* Workspace Settings Form Card */}
          <FmCard config={config} className="min-w-0">
            <FmCardHeader>
              <div>
                <FmCardTitle>工作区与同步配置</FmCardTitle>
                <FmCardDescription>
                  标签 {config.components.labelPlacement} · 校验{' '}
                  {config.components.validationTiming} · {config.components.inputVariant}
                </FmCardDescription>
              </div>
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

            <form onSubmit={handleQuickSubmit} className="space-y-3">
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

              <div className="flex items-center justify-end gap-2 pt-1">
                <FmButton
                  config={config}
                  variant="ghost"
                  size="sm"
                  onClick={handleResetForm}
                  leftIcon={<FmIcon icon={RotateCcw} config={config} sizeOffset={-2} />}
                >
                  重置
                </FmButton>
                <FmButton
                  config={config}
                  type="submit"
                  size="sm"
                  leftIcon={<FmIcon icon={Send} config={config} sizeOffset={-2} />}
                >
                  保存更改
                </FmButton>
              </div>
            </form>
          </FmCard>

          {/* Team & Policy Card */}
          <FmCard config={config} className="min-w-0">
            <FmCardHeader>
              <div>
                <FmCardTitle>团队成员与护栏</FmCardTitle>
                <FmCardDescription>订阅方案、角色权限与自动化门禁</FmCardDescription>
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
              <div className="min-w-0">
                <div
                  className="font-semibold"
                  style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg)' }}
                >
                  企业设计系统版
                </div>
                <div
                  className={numCls}
                  style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
                >
                  <strong
                    style={{ fontSize: 'var(--fm-text-base)', color: 'var(--fm-fg)' }}
                  >
                    ¥{billing === 'yearly' ? '159' : '199'}
                  </strong>{' '}
                  / 席位 / 月
                </div>
              </div>
              <div
                className="inline-flex shrink-0 p-0.5"
                style={{
                  backgroundColor: 'var(--fm-subtle)',
                  borderRadius: 'var(--fm-radius-control)',
                  border: '1px solid var(--fm-border)',
                }}
              >
                {[
                  { id: 'monthly' as const, label: '按月' },
                  { id: 'yearly' as const, label: '按年' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBilling(opt.id)}
                    className="cursor-pointer px-2.5 py-1 font-medium transition-all"
                    style={{
                      fontSize: 'var(--fm-text-xs)',
                      backgroundColor:
                        billing === opt.id ? 'var(--fm-surface)' : 'transparent',
                      color:
                        billing === opt.id ? 'var(--fm-fg)' : 'var(--fm-fg-muted)',
                      borderRadius: 'calc(var(--fm-radius-control) - 2px)',
                      boxShadow:
                        billing === opt.id ? 'var(--fm-shadow-sm)' : 'none',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3.5 flex flex-col gap-2.5">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between gap-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-medium"
                      style={{
                        backgroundColor: 'var(--fm-subtle)',
                        color: 'var(--fm-fg)',
                        fontSize: 'var(--fm-text-xs)',
                      }}
                    >
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <div
                        className="truncate font-medium"
                        style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg)' }}
                      >
                        {member.name}
                      </div>
                      <div
                        className="truncate"
                        style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}
                      >
                        {member.title}
                      </div>
                    </div>
                  </div>
                  <div className="w-24 shrink-0">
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

            <div
              className="mt-3.5 space-y-2.5 pt-3"
              style={{
                borderTop: '1px solid var(--fm-border)',
              }}
            >
              {[
                {
                  key: 'autoSync' as const,
                  label: '自动同步 DTCG 令牌变更',
                  desc: '提交时生成 CSS Variables 与适配器',
                },
                {
                  key: 'nightAudit' as const,
                  label: '暗色模式对比度巡检',
                  desc: '校验 APCA Lc 与 WCAG 2.1 双指标',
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
                    <div style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}>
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
        </div>
      </div>

      {/* 4. Bottom Clean 2-Column Design System Specimen Row (6 : 6) */}
      <div className="grid grid-cols-1 items-stretch gap-4 @3xl:grid-cols-12">
        {/* Left: Button & Interactive Scale Specimen */}
        <FmCard
          config={config}
          className="flex h-full min-w-0 flex-col justify-between gap-4 @3xl:col-span-6"
        >
          <div className="space-y-4">
            <FmCardHeader className="mb-0">
              <div>
                <FmCardTitle>按钮与交互阶梯</FmCardTitle>
                <FmCardDescription>
                  默认变体 {config.components.buttonVariant} · 圆角{' '}
                  {resolved.radii.control}px · 图标 {config.iconMotion.iconSize}px /{' '}
                  {config.iconMotion.iconStroke}
                </FmCardDescription>
              </div>
            </FmCardHeader>

            <div className="flex flex-wrap items-center gap-2">
              <FmButton
                config={config}
                onClick={() =>
                  toast({
                    variant: 'info',
                    title: '执行主操作',
                    description: `当前主按钮变体为 ${config.components.buttonVariant}`,
                  })
                }
              >
                主要操作
              </FmButton>
              <FmButton config={config} variant="outline">
                次级线框
              </FmButton>
              <FmButton config={config} variant="soft">
                柔和填充
              </FmButton>
              <FmButton config={config} variant="ghost">
                幽灵操作
              </FmButton>
              <FmButton config={config} variant="danger">
                危险操作
              </FmButton>
            </div>

            <div
              className="flex flex-wrap items-center justify-between gap-3 pt-3"
              style={{ borderTop: '1px solid var(--fm-border)' }}
            >
              <div className="flex flex-wrap items-center gap-2">
                {(['sm', 'md', 'lg'] as const).map((sz) => (
                  <FmButton
                    key={sz}
                    config={config}
                    size={sz}
                    variant="outline"
                    onClick={() =>
                      toast({
                        variant: 'info',
                        title: `控件高度 ${sz.toUpperCase()} (${resolved.spacing.controlHeight[sz]}px)`,
                      })
                    }
                  >
                    {sz.toUpperCase()}
                  </FmButton>
                ))}
                <FmButton
                  config={config}
                  size="sm"
                  variant="ghost"
                  loading={loadingBtn}
                  onClick={() => {
                    setLoadingBtn(true);
                    window.setTimeout(() => setLoadingBtn(false), 900);
                  }}
                >
                  {loadingBtn ? '编译中...' : '加载态'}
                </FmButton>
              </div>

              <div className="flex items-center gap-1.5">
                <FmButton
                  config={config}
                  size="sm"
                  iconOnly
                  variant={starred ? 'auto' : 'outline'}
                  aria-label={starred ? '取消收藏' : '收藏'}
                  aria-pressed={starred}
                  onClick={() => setStarred((v) => !v)}
                >
                  <FmIcon
                    icon={Star}
                    config={config}
                    sizeOffset={-1}
                    style={starred ? { fill: 'currentColor' } : undefined}
                  />
                </FmButton>
                <FmButton
                  config={config}
                  size="sm"
                  iconOnly
                  variant="outline"
                  aria-label="复制主色令牌"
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
                    sizeOffset={-1}
                  />
                </FmButton>
                <FmButton
                  config={config}
                  size="sm"
                  iconOnly
                  variant="outline"
                  aria-label="打开令牌详情抽屉"
                  onClick={() => setDrawerOpen(true)}
                >
                  <FmIcon icon={Settings} config={config} sizeOffset={-1} />
                </FmButton>
              </div>
            </div>
          </div>

          <div
            className="flex flex-wrap items-center justify-between gap-3 pt-3"
            style={{ borderTop: '1px solid var(--fm-border)' }}
          >
            <div className="inline-flex items-center">
              <FmButton
                config={config}
                size="sm"
                onClick={() =>
                  toast({ variant: 'success', title: '已触发令牌包构建' })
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

            <div className="flex items-center gap-2">
              <span
                style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
              >
                快捷键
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

        {/* Right: CJK Typography & System Activity */}
        <FmCard
          config={config}
          className="flex h-full min-w-0 flex-col justify-between gap-4 @3xl:col-span-6"
        >
          <div className="space-y-4">
            <FmCardHeader className="mb-0">
              <div>
                <FmCardTitle>中英排印与系统动态</FmCardTitle>
                <FmCardDescription>
                  基准 {config.typography.baseSize}px · 行高{' '}
                  {config.typography.bodyLineHeight} ·{' '}
                  {config.typography.cjkOpticalSpacing ? '光学混排' : '标准混排'}
                </FmCardDescription>
              </div>
            </FmCardHeader>

            <blockquote
              className={`m-0 px-3.5 py-2.5 ${cjkCls}`}
              style={{
                backgroundColor: 'var(--fm-subtle)',
                borderLeft: '2px solid var(--fm-primary)',
                borderRadius: 'var(--fm-radius-control)',
                fontSize: 'var(--fm-text-xs)',
                color: 'var(--fm-fg)',
              }}
            >
              Forme v2 将{' '}
              <code style={{ fontFamily: 'var(--fm-font-mono)' }}>OKLCH</code>{' '}
              色彩阶梯与中英混排节奏解耦抽象：无论采用 Ant Design、TDesign、Naive UI 还是
              Tailwind v4，设计决策始终保持单一可信源。
            </blockquote>

            <div className="space-y-2.5">
              {TIMELINE_EVENTS.map((ev, index) => (
                <div key={ev.id} className="relative flex gap-3 pl-4">
                  {index < TIMELINE_EVENTS.length - 1 && (
                    <span
                      className="absolute top-4 bottom-[-10px] left-[2.5px] w-px"
                      style={{ backgroundColor: 'var(--fm-border)' }}
                    />
                  )}
                  <span
                    className="absolute top-1.5 left-0 h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: ev.active
                        ? 'var(--fm-primary)'
                        : 'var(--fm-fg-subtle)',
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="truncate font-medium"
                        style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg)' }}
                      >
                        {ev.title}
                      </span>
                      <span
                        className={`shrink-0 ${numCls}`}
                        style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}
                      >
                        {ev.time}
                      </span>
                    </div>
                    <p
                      className="mt-0.5 mb-0"
                      style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}
                    >
                      {ev.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="flex items-center gap-3 pt-3"
            style={{ borderTop: '1px solid var(--fm-border)' }}
          >
            <FmSkeleton config={config} circle className="h-8 w-8 shrink-0" />
            <div className="flex-1 space-y-1.5">
              <FmSkeleton config={config} className="h-3 w-1/2" />
              <FmSkeleton config={config} className="h-2.5 w-4/5" />
            </div>
            <span
              className="shrink-0"
              style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}
            >
              骨架屏 · {config.iconMotion.skeletonStyle}
            </span>
          </div>
        </FmCard>
      </div>

      {/* Interactive Release Dialog */}
      <FmDialog
        config={config}
        mode={mode}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="新建设计系统发布 v2.4.1"
        description={`该弹窗严格运行在当前 [data-forme-preview] (${mode}) 隔离域中，应用遮罩策略 ${config.components.modalBackdrop}。`}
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
                  title: '版本 v2.4.1 已发布',
                  description: `已同步导出至 ${eco.shortName} 适配器。`,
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
            • 目标生态：
            <strong style={{ color: 'var(--fm-fg)' }}>{eco.name}</strong>
          </div>
          <div>
            • 点击遮罩关闭：
            <strong style={{ color: 'var(--fm-fg)' }}>
              {config.components.modalCloseOnBackdrop ? '允许' : '禁止 (需点按钮关闭)'}
            </strong>
          </div>
          <div>
            • 无障碍焦点管理：Radix Dialog FocusScope + ARIA Title/Description
          </div>
        </div>
      </FmDialog>

      {/* Slide-Over Token Inspector Drawer */}
      <FmDrawer
        config={config}
        mode={mode}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title="实时令牌详情"
        description={`当前视口模式：${mode} · 表面范式：${paradigm.name}`}
        footer={
          <FmButton config={config} onClick={() => setDrawerOpen(false)}>
            完成查看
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
            className="flex items-center gap-2 p-3"
            style={{
              backgroundColor: 'var(--fm-subtle)',
              color: 'var(--fm-fg)',
              border: '1px solid var(--fm-border)',
              borderRadius: 'var(--fm-radius-control)',
              fontSize: 'var(--fm-text-xs)',
            }}
          >
            <Command size={14} style={{ color: 'var(--fm-fg-muted)' }} />
            <span>快捷键 ⌘K 可快速唤醒命令面板</span>
          </div>
        </div>
      </FmDrawer>
    </div>
  );
}
