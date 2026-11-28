import { useId, useMemo, useState } from 'react';
import { Accordion, Checkbox, Popover } from 'radix-ui';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Copy,
  FileCode2,
  Folder,
  FolderOpen,
  Search,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ColorMode, FormeConfig, ResolvedDesignSystem } from '@/core';
import {
  FmBadge,
  FmButton,
  FmCard,
  FmCardDescription,
  FmCardHeader,
  FmCardTitle,
  FmEmptyState,
  FmInput,
  FmSelect,
  FmSkeleton,
  copyTextToClipboard,
  getModePalette,
  getNumericClass,
  usePreviewPortal,
  usePreviewToast,
} from '../../primitives';

interface DataSectionProps {
  config: FormeConfig;
  resolved: ResolvedDesignSystem;
  mode: ColorMode;
}

interface TokenRecord {
  id: string;
  name: string;
  ecosystem: string;
  status: 'active' | 'review' | 'alert';
  usage: number;
  contrast: number;
  updated: string;
}

const TABLE_ROWS: TokenRecord[] = [
  { id: '1', name: '--fm-primary', ecosystem: 'Tailwind v4', status: 'active', usage: 1842, contrast: 7.42, updated: '2026-11-28' },
  { id: '2', name: '--fm-surface', ecosystem: 'Ant Design', status: 'active', usage: 2410, contrast: 14.8, updated: '2026-11-28' },
  { id: '3', name: '--fm-warning-soft', ecosystem: 'TDesign', status: 'review', usage: 412, contrast: 5.18, updated: '2026-11-27' },
  { id: '4', name: '--fm-border-strong', ecosystem: 'Arco Design', status: 'active', usage: 960, contrast: 3.45, updated: '2026-11-26' },
  { id: '5', name: '--fm-danger', ecosystem: 'Naive UI', status: 'alert', usage: 285, contrast: 4.92, updated: '2026-11-25' },
  { id: '6', name: '--fm-radius-card', ecosystem: 'Semi Design', status: 'active', usage: 1320, contrast: 12.1, updated: '2026-11-24' },
  { id: '7', name: '--fm-chart-1', ecosystem: 'Mantine', status: 'review', usage: 645, contrast: 4.65, updated: '2026-11-23' },
  { id: '8', name: '--fm-focus-ring', ecosystem: 'Headless', status: 'active', usage: 1580, contrast: 6.12, updated: '2026-11-22' },
];

const CHART_SERIES = [
  { name: '周一', light: 420, dark: 360, value: 38 },
  { name: '周二', light: 530, dark: 410, value: 26 },
  { name: '周三', light: 490, dark: 465, value: 18 },
  { name: '周四', light: 640, dark: 520, value: 12 },
  { name: '周五', light: 710, dark: 590, value: 6 },
];

const TREE_DATA = [
  {
    id: 'color',
    label: 'color/ · OKLCH 语义色板',
    children: ['primary.scale[1..12]', 'neutral.scale[1..12]', 'semantic.status'],
  },
  {
    id: 'typo',
    label: 'typography/ · 中英排版阶梯',
    children: ['ramp.xs..4xl', 'cjk.opticalSpacing'],
  },
  {
    id: 'surface',
    label: 'surface/ · 材质与几何',
    children: ['radii.control', 'shadows.elevation'],
  },
];

export function DataSection({ config, resolved, mode }: DataSectionProps) {
  const uid = useId().replace(/:/g, '');
  const portalContainer = usePreviewPortal();
  const { toast } = usePreviewToast();
  const palette = getModePalette(resolved, mode);
  const s = palette.semantic;
  const numCls = getNumericClass(config);

  // ProTable state
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'usage' | 'contrast' | null>('usage');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedIds, setSelectedIds] = useState<string[]>(['1', '2']);
  const [page, setPage] = useState(1);
  const [visibleCols, setVisibleCols] = useState({
    ecosystem: true,
    status: true,
    usage: true,
    contrast: true,
    updated: true,
  });

  // Chart switcher
  const [chartMode, setChartMode] = useState<'area' | 'bar' | 'donut'>('area');

  // Tree view
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    color: true,
    typo: true,
    surface: false,
  });
  const [activeLeaf, setActiveLeaf] = useState('primary.scale[1..12]');

  // Tags & Calendar
  const [tags, setTags] = useState(['OKLCH', 'DTCG v2025.10', 'APCA Lc', 'Tabular Nums']);
  const [calendarDay, setCalendarDay] = useState(28);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = TABLE_ROWS.filter((row) => {
      const matchQ =
        !q ||
        row.name.toLowerCase().includes(q) ||
        row.ecosystem.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || row.status === statusFilter;
      return matchQ && matchStatus;
    });

    if (sortBy) {
      list.sort((a, b) =>
        sortDir === 'asc' ? a[sortBy] - b[sortBy] : b[sortBy] - a[sortBy],
      );
    }
    return list;
  }, [query, statusFilter, sortBy, sortDir]);

  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = filteredRows.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const cellPad =
    config.layout.density === 'compact'
      ? 'px-2.5 py-1.5'
      : config.layout.density === 'spacious'
        ? 'px-4 py-3.5'
        : 'px-3 py-2.5';

  const toggleSort = (col: 'usage' | 'contrast') => {
    if (sortBy !== col) {
      setSortBy(col);
      setSortDir('desc');
    } else if (sortDir === 'desc') {
      setSortDir('asc');
    } else {
      setSortBy(null);
    }
  };

  const renderSortIcon = (col: 'usage' | 'contrast') => {
    if (sortBy !== col) return <ArrowUpDown size={12} />;
    return sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
  };

  const allPagedSelected =
    pagedRows.length > 0 && pagedRows.every((r) => selectedIds.includes(r.id));

  const codeSnippet = `:root {
  --fm-primary: ${s.primary};
  --fm-radius-card: ${resolved.radii.card}px;
  --fm-font-sans: ${resolved.fonts.sansList.join(', ')};
}`;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* ProTable */}
      <FmCard config={config} className="lg:col-span-12">
        <FmCardHeader>
          <div>
            <FmCardTitle>高密交互数据表 (ProTable)</FmCardTitle>
            <FmCardDescription>
              斑马纹：{config.components.tableZebra ? '开' : '关'} · 竖向边框：
              {config.components.tableVerticalBorder ? '开' : '关'} · 吸顶表头：
              {config.components.tableStickyHeader ? '开' : '关'} · 密度：
              {config.layout.density}
            </FmCardDescription>
          </div>
          <FmBadge tone="primary" variant="soft" className={numCls}>
            已选 {selectedIds.length} 项
          </FmBadge>
        </FmCardHeader>

        {/* Toolbar */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-56">
              <FmInput
                config={config}
                controlSize="sm"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="检索令牌名或适配生态..."
                prefixNode={<Search size={13} />}
              />
            </div>
            <div className="w-36">
              <FmSelect
                config={config}
                size="sm"
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v);
                  setPage(1);
                }}
                options={[
                  { value: 'all', label: '全部状态' },
                  { value: 'active', label: '已上线' },
                  { value: 'review', label: '审核中' },
                  { value: 'alert', label: '对比度告警' },
                ]}
              />
            </div>
          </div>

          <Popover.Root>
            <Popover.Trigger asChild>
              <FmButton config={config} size="sm" variant="outline">
                <Columns3 size={14} />
                <span>列显隐</span>
              </FmButton>
            </Popover.Trigger>
            <Popover.Portal container={portalContainer ?? undefined}>
              <Popover.Content
                align="end"
                sideOffset={6}
                className="z-50 w-44 space-y-1.5 p-2.5"
                style={{
                  backgroundColor: 'var(--fm-elevated)',
                  color: 'var(--fm-fg)',
                  border: '1px solid var(--fm-border-strong)',
                  borderRadius: 'var(--fm-radius-card)',
                  boxShadow: 'var(--fm-shadow-lg)',
                }}
              >
                {(
                  [
                    ['ecosystem', '目标生态'],
                    ['status', '发布状态'],
                    ['usage', '引用次数'],
                    ['contrast', '对比度'],
                    ['updated', '更新日期'],
                  ] as const
                ).map(([colKey, label]) => (
                  <label
                    key={colKey}
                    className="flex cursor-pointer items-center justify-between text-xs"
                  >
                    <span>{label}</span>
                    <Checkbox.Root
                      checked={visibleCols[colKey]}
                      onCheckedChange={(v) =>
                        setVisibleCols((c) => ({ ...c, [colKey]: Boolean(v) }))
                      }
                      className="flex h-4 w-4 items-center justify-center rounded"
                      style={{
                        backgroundColor: visibleCols[colKey]
                          ? 'var(--fm-primary)'
                          : 'var(--fm-surface)',
                        color: 'var(--fm-primary-fg)',
                        border: '1px solid var(--fm-border-strong)',
                      }}
                    >
                      <Checkbox.Indicator>
                        <Check size={11} />
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                  </label>
                ))}
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </div>

        {/* Table Container */}
        <div
          className={
            config.components.tableStickyHeader
              ? 'max-h-[260px] overflow-auto'
              : 'overflow-x-auto'
          }
          style={{
            border: 'max(1px, var(--fm-border-width)) solid var(--fm-border)',
            borderRadius: 'var(--fm-radius-control)',
          }}
        >
          <table className="w-full border-collapse text-left" style={{ fontSize: 'var(--fm-text-xs)' }}>
            <thead
              className={config.components.tableStickyHeader ? 'sticky top-0 z-10' : ''}
              style={{
                backgroundColor: 'var(--fm-subtle)',
                color: 'var(--fm-fg-muted)',
              }}
            >
              <tr>
                <th
                  className={`${cellPad} w-10`}
                  style={{
                    borderBottom: '1px solid var(--fm-border)',
                    borderRight: config.components.tableVerticalBorder
                      ? '1px solid var(--fm-border)'
                      : undefined,
                  }}
                >
                  <Checkbox.Root
                    checked={allPagedSelected}
                    onCheckedChange={(checked) => {
                      const pageIds = pagedRows.map((r) => r.id);
                      if (checked) {
                        setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
                      } else {
                        setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
                      }
                    }}
                    aria-label="全选当前页"
                    className="flex h-4 w-4 items-center justify-center rounded"
                    style={{
                      backgroundColor: allPagedSelected
                        ? 'var(--fm-primary)'
                        : 'var(--fm-surface)',
                      color: 'var(--fm-primary-fg)',
                      border: '1px solid var(--fm-border-strong)',
                    }}
                  >
                    <Checkbox.Indicator>
                      <Check size={11} />
                    </Checkbox.Indicator>
                  </Checkbox.Root>
                </th>
                <th
                  className={cellPad}
                  style={{
                    borderBottom: '1px solid var(--fm-border)',
                    borderRight: config.components.tableVerticalBorder
                      ? '1px solid var(--fm-border)'
                      : undefined,
                  }}
                >
                  令牌名称
                </th>
                {visibleCols.ecosystem && (
                  <th
                    className={cellPad}
                    style={{
                      borderBottom: '1px solid var(--fm-border)',
                      borderRight: config.components.tableVerticalBorder
                        ? '1px solid var(--fm-border)'
                        : undefined,
                    }}
                  >
                    适配生态
                  </th>
                )}
                {visibleCols.status && (
                  <th
                    className={cellPad}
                    style={{
                      borderBottom: '1px solid var(--fm-border)',
                      borderRight: config.components.tableVerticalBorder
                        ? '1px solid var(--fm-border)'
                        : undefined,
                    }}
                  >
                    状态
                  </th>
                )}
                {visibleCols.usage && (
                  <th
                    className={cellPad}
                    style={{
                      borderBottom: '1px solid var(--fm-border)',
                      borderRight: config.components.tableVerticalBorder
                        ? '1px solid var(--fm-border)'
                        : undefined,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort('usage')}
                      className="inline-flex cursor-pointer items-center gap-1 font-semibold"
                    >
                      <span>引用频次</span>
                      {renderSortIcon('usage')}
                    </button>
                  </th>
                )}
                {visibleCols.contrast && (
                  <th
                    className={cellPad}
                    style={{
                      borderBottom: '1px solid var(--fm-border)',
                      borderRight: config.components.tableVerticalBorder
                        ? '1px solid var(--fm-border)'
                        : undefined,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort('contrast')}
                      className="inline-flex cursor-pointer items-center gap-1 font-semibold"
                    >
                      <span>WCAG 比率</span>
                      {renderSortIcon('contrast')}
                    </button>
                  </th>
                )}
                {visibleCols.updated && (
                  <th className={cellPad} style={{ borderBottom: '1px solid var(--fm-border)' }}>
                    更新日期
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {pagedRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-4">
                    <FmEmptyState
                      config={config}
                      title="未筛选到匹配的令牌"
                      description="尝试清空搜索条件或恢复默认状态筛选。"
                      actionLabel="重置筛选"
                      onAction={() => {
                        setQuery('');
                        setStatusFilter('all');
                      }}
                    />
                  </td>
                </tr>
              ) : (
                pagedRows.map((row, rIdx) => {
                  const isZebra = config.components.tableZebra && rIdx % 2 === 1;
                  const isChecked = selectedIds.includes(row.id);
                  const cellBorder = {
                    borderBottom: '1px solid var(--fm-border)',
                    borderRight: config.components.tableVerticalBorder
                      ? '1px solid var(--fm-border)'
                      : undefined,
                  };
                  return (
                    <tr
                      key={row.id}
                      style={{
                        backgroundColor: isChecked
                          ? 'color-mix(in srgb, var(--fm-primary-soft) 45%, var(--fm-surface))'
                          : isZebra
                            ? 'var(--fm-subtle)'
                            : 'var(--fm-surface)',
                      }}
                    >
                      <td className={cellPad} style={cellBorder}>
                        <Checkbox.Root
                          checked={isChecked}
                          onCheckedChange={(checked) =>
                            setSelectedIds((prev) =>
                              checked
                                ? [...prev, row.id]
                                : prev.filter((id) => id !== row.id),
                            )
                          }
                          aria-label={`选择 ${row.name}`}
                          className="flex h-4 w-4 items-center justify-center rounded"
                          style={{
                            backgroundColor: isChecked
                              ? 'var(--fm-primary)'
                              : 'var(--fm-surface)',
                            color: 'var(--fm-primary-fg)',
                            border: '1px solid var(--fm-border-strong)',
                          }}
                        >
                          <Checkbox.Indicator>
                            <Check size={11} />
                          </Checkbox.Indicator>
                        </Checkbox.Root>
                      </td>
                      <td
                        className={`${cellPad} font-mono font-medium`}
                        style={{ ...cellBorder, color: 'var(--fm-fg)' }}
                      >
                        {row.name}
                      </td>
                      {visibleCols.ecosystem && (
                        <td className={cellPad} style={cellBorder}>
                          {row.ecosystem}
                        </td>
                      )}
                      {visibleCols.status && (
                        <td className={cellPad} style={cellBorder}>
                          <FmBadge
                            tone={
                              row.status === 'active'
                                ? 'success'
                                : row.status === 'review'
                                  ? 'warning'
                                  : 'danger'
                            }
                          >
                            {row.status === 'active'
                              ? '已上线'
                              : row.status === 'review'
                                ? '审核中'
                                : '待修复'}
                          </FmBadge>
                        </td>
                      )}
                      {visibleCols.usage && (
                        <td className={`${cellPad} ${numCls}`} style={cellBorder}>
                          {row.usage.toLocaleString('zh-CN')}
                        </td>
                      )}
                      {visibleCols.contrast && (
                        <td className={`${cellPad} ${numCls}`} style={cellBorder}>
                          {row.contrast.toFixed(2)}:1
                        </td>
                      )}
                      {visibleCols.updated && (
                        <td
                          className={`${cellPad} ${numCls}`}
                          style={{
                            borderBottom: '1px solid var(--fm-border)',
                            color: 'var(--fm-fg-muted)',
                          }}
                        >
                          {row.updated}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span
            className={numCls}
            style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
          >
            共 {filteredRows.length} 条记录 · 第 {safePage}/{totalPages} 页
          </span>
          <div className="flex items-center gap-1.5">
            <FmButton
              config={config}
              size="sm"
              variant="outline"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={14} />
              上一页
            </FmButton>
            <FmButton
              config={config}
              size="sm"
              variant="outline"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              下一页
              <ChevronRight size={14} />
            </FmButton>
          </div>
        </div>
      </FmCard>

      {/* Multi-Chart Switcher */}
      <FmCard config={config} className="lg:col-span-7">
        <FmCardHeader>
          <div>
            <FmCardTitle>多形态数据图表 (Area / Bar / Donut)</FmCardTitle>
            <FmCardDescription>
              色板：{config.color.chartPalette} · 明暗自适应
            </FmCardDescription>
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
                ['area', '面积'],
                ['bar', '柱状'],
                ['donut', '环形'],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setChartMode(m)}
                className="cursor-pointer px-2.5 py-1 text-xs font-medium"
                style={{
                  backgroundColor:
                    chartMode === m ? 'var(--fm-surface)' : 'transparent',
                  color: chartMode === m ? 'var(--fm-fg)' : 'var(--fm-fg-muted)',
                  borderRadius: 'calc(var(--fm-radius-control) - 2px)',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </FmCardHeader>

        <div className="h-[230px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            {chartMode === 'area' ? (
              <AreaChart data={CHART_SERIES}>
                <defs>
                  <linearGradient id={`ds-a1-${uid}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={s.chart[0]} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={s.chart[0]} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={s.border} vertical={false} />
                <XAxis dataKey="name" stroke={s.fgMuted} fontSize={12} tickLine={false} />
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
                  dataKey="light"
                  name="亮色令牌"
                  stroke={s.chart[0]}
                  strokeWidth={2}
                  fill={`url(#ds-a1-${uid})`}
                />
                <Area
                  type="monotone"
                  dataKey="dark"
                  name="暗色令牌"
                  stroke={s.chart[2]}
                  strokeWidth={2}
                  fill="none"
                />
              </AreaChart>
            ) : chartMode === 'bar' ? (
              <BarChart data={CHART_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke={s.border} vertical={false} />
                <XAxis dataKey="name" stroke={s.fgMuted} fontSize={12} tickLine={false} />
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
                <Bar dataKey="light" name="亮色令牌" fill={s.chart[0]} radius={[4, 4, 0, 0]} />
                <Bar dataKey="dark" name="暗色令牌" fill={s.chart[3]} radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : (
              <PieChart>
                <Pie
                  data={CHART_SERIES}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={86}
                  paddingAngle={3}
                >
                  {CHART_SERIES.map((entry, idx) => (
                    <Cell key={entry.name} fill={s.chart[idx % s.chart.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: s.elevated,
                    borderColor: s.borderStrong,
                    borderRadius: `${resolved.radii.control}px`,
                    color: s.fg,
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            )}
          </ResponsiveContainer>
        </div>
      </FmCard>

      {/* Descriptions, Tree View & Avatar Stack */}
      <FmCard config={config} className="lg:col-span-5">
        <FmCardHeader>
          <div>
            <FmCardTitle>键值描述、目录树与头像堆叠</FmCardTitle>
            <FmCardDescription>支持展开折叠节点与动态标签移除</FmCardDescription>
          </div>
        </FmCardHeader>

        <div className="space-y-4">
          {/* Descriptions Grid */}
          <dl
            className="m-0 grid grid-cols-2 gap-2 p-2.5"
            style={{
              backgroundColor: 'var(--fm-subtle)',
              borderRadius: 'var(--fm-radius-control)',
              fontSize: 'var(--fm-text-xs)',
            }}
          >
            <div>
              <dt style={{ color: 'var(--fm-fg-muted)' }}>合规级别</dt>
              <dd className="m-0 font-semibold">WCAG {config.engineering.wcagTarget}</dd>
            </div>
            <div>
              <dt style={{ color: 'var(--fm-fg-muted)' }}>空间基数</dt>
              <dd className={`m-0 font-semibold ${numCls}`}>{resolved.spacing.unit}px</dd>
            </div>
            <div>
              <dt style={{ color: 'var(--fm-fg-muted)' }}>表面材质</dt>
              <dd className="m-0 font-semibold">{config.surface.paradigm}</dd>
            </div>
            <div>
              <dt style={{ color: 'var(--fm-fg-muted)' }}>动效时长</dt>
              <dd className={`m-0 font-semibold ${numCls}`}>{resolved.motion.baseMs}ms</dd>
            </div>
          </dl>

          {/* Expandable Tree */}
          <div className="space-y-1">
            {TREE_DATA.map((node) => {
              const open = Boolean(expandedNodes[node.id]);
              return (
                <div key={node.id}>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedNodes((e) => ({ ...e, [node.id]: !e[node.id] }))
                    }
                    className="flex w-full cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-left font-medium hover:bg-(--fm-subtle)"
                    style={{ fontSize: 'var(--fm-text-xs)' }}
                  >
                    {open ? <FolderOpen size={14} style={{ color: 'var(--fm-primary)' }} /> : <Folder size={14} />}
                    <span>{node.label}</span>
                  </button>
                  {open && (
                    <div className="ml-5 space-y-0.5 pl-2" style={{ borderLeft: '1px solid var(--fm-border)' }}>
                      {node.children.map((leaf) => (
                        <button
                          key={leaf}
                          type="button"
                          onClick={() => setActiveLeaf(leaf)}
                          className="flex w-full cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-left font-mono"
                          style={{
                            fontSize: '11px',
                            backgroundColor:
                              activeLeaf === leaf ? 'var(--fm-primary-soft)' : 'transparent',
                            color:
                              activeLeaf === leaf
                                ? 'var(--fm-primary-soft-fg)'
                                : 'var(--fm-fg-muted)',
                          }}
                        >
                          <FileCode2 size={12} />
                          <span>{leaf}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Avatar Stack + Tags */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex -space-x-2">
              {['林', '苏', '陈', '周'].map((name, i) => (
                <span
                  key={name}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold"
                  style={{
                    backgroundColor: s.chart[i % s.chart.length],
                    color: '#ffffff',
                    border: '2px solid var(--fm-surface)',
                  }}
                >
                  {name}
                </span>
              ))}
              <span
                className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold ${numCls}`}
                style={{
                  backgroundColor: 'var(--fm-subtle)',
                  color: 'var(--fm-fg)',
                  border: '2px solid var(--fm-surface)',
                }}
              >
                +4
              </span>
            </div>

            <div className="flex flex-wrap gap-1">
              {tags.map((tag) => (
                <FmBadge
                  key={tag}
                  tone="info"
                  variant="soft"
                  onRemove={() => setTags((t) => t.filter((x) => x !== tag))}
                >
                  {tag}
                </FmBadge>
              ))}
            </div>
          </div>
        </div>
      </FmCard>

      {/* Accordion, Code Block, Mini Calendar, Skeletons & Empty State */}
      <FmCard config={config} className="lg:col-span-6">
        <FmCardHeader>
          <div>
            <FmCardTitle>手风琴、代码块与迷你日历</FmCardTitle>
            <FmCardDescription>Radix Accordion 与等宽令牌代码预览</FmCardDescription>
          </div>
        </FmCardHeader>

        <div className="space-y-4">
          <Accordion.Root
            type="single"
            collapsible
            defaultValue="q1"
            className="divide-y"
            style={{
              border: '1px solid var(--fm-border)',
              borderRadius: 'var(--fm-radius-control)',
            }}
          >
            {[
              {
                val: 'q1',
                q: '为什么选择 OKLCH 而不是 HSL 生成色阶？',
                a: 'OKLCH 具备感知亮度一致性，蓝色与黄色在相同 L 值下视觉明度接近，可稳定保障对比度达标。',
              },
              {
                val: 'q2',
                q: '如何兼容不同组件库的暗色模式？',
                a: 'Forme 同步编译 light 与 dark 两套完整色阶，并映射为 AntD、Arco、Naive UI、Tailwind v4 原生变量。',
              },
            ].map((item) => (
              <Accordion.Item key={item.val} value={item.val} className="px-3">
                <Accordion.Header className="m-0">
                  <Accordion.Trigger className="flex w-full cursor-pointer items-center justify-between py-2.5 text-left font-medium [&[data-state=open]>svg]:rotate-180">
                    <span style={{ fontSize: 'var(--fm-text-xs)' }}>{item.q}</span>
                    <ChevronDown size={14} className="transition-transform" />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content
                  className="pb-2.5"
                  style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
                >
                  {item.a}
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>

          {/* Code block */}
          <div
            className="relative p-3"
            style={{
              backgroundColor: 'var(--fm-subtle)',
              border: '1px solid var(--fm-border)',
              borderRadius: 'var(--fm-radius-control)',
            }}
          >
            <button
              type="button"
              onClick={async () => {
                await copyTextToClipboard(codeSnippet);
                toast({ variant: 'success', title: 'CSS 代码片段已复制' });
              }}
              className="absolute top-2 right-2 inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px]"
              style={{
                backgroundColor: 'var(--fm-surface)',
                color: 'var(--fm-fg)',
                border: '1px solid var(--fm-border)',
              }}
            >
              <Copy size={11} />
              复制
            </button>
            <pre
              className="m-0 overflow-x-auto"
              style={{
                fontFamily: 'var(--fm-font-mono)',
                fontSize: '11.5px',
                color: 'var(--fm-fg)',
              }}
            >
              {codeSnippet}
            </pre>
          </div>

          {/* Mini Calendar */}
          <div
            className="p-3"
            style={{
              border: '1px solid var(--fm-border)',
              borderRadius: 'var(--fm-radius-control)',
            }}
          >
            <div className="mb-2 flex items-center justify-between text-xs font-semibold">
              <span>2026 年 11 月 · 发布日历</span>
              <span className={numCls} style={{ color: 'var(--fm-primary)' }}>
                已选 {calendarDay} 日
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
              {Array.from({ length: 14 }, (_, i) => i + 17).map((d) => {
                const active = d === calendarDay;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setCalendarDay(d)}
                    className={`h-7 cursor-pointer font-medium ${numCls}`}
                    style={{
                      borderRadius: 'var(--fm-radius-control)',
                      backgroundColor: active ? 'var(--fm-primary)' : 'var(--fm-subtle)',
                      color: active ? 'var(--fm-primary-fg)' : 'var(--fm-fg)',
                    }}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </FmCard>

      {/* Skeletons & Empty State Variants */}
      <FmCard config={config} className="lg:col-span-6">
        <FmCardHeader>
          <div>
            <FmCardTitle>骨架屏与空状态规范 (Skeleton & Empty)</FmCardTitle>
            <FmCardDescription>
              骨架风格：{config.iconMotion.skeletonStyle} · 空状态风格：
              {config.components.emptyStateStyle}
            </FmCardDescription>
          </div>
        </FmCardHeader>

        <div className="space-y-4">
          <div
            className="space-y-2.5 p-3"
            style={{
              border: '1px solid var(--fm-border)',
              borderRadius: 'var(--fm-radius-control)',
            }}
          >
            <div className="flex items-center gap-3">
              <FmSkeleton config={config} circle className="h-9 w-9 shrink-0" />
              <div className="flex-1 space-y-1.5">
                <FmSkeleton config={config} className="h-3.5 w-1/2" />
                <FmSkeleton config={config} className="h-3 w-3/4" />
              </div>
            </div>
            <FmSkeleton config={config} className="h-16 w-full" />
          </div>

          <FmEmptyState
            config={config}
            title="尚无自定义令牌分组"
            description="点击下方按钮创建新令牌集合，或从 W3C DTCG JSON 文件导入。"
            actionLabel="创建令牌组"
            onAction={() =>
              toast({ variant: 'info', title: '已进入新建令牌组向导' })
            }
          />
        </div>
      </FmCard>
    </div>
  );
}
