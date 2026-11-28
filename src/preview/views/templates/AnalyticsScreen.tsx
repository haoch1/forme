import { useId } from 'react';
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
import { ArrowUpRight } from 'lucide-react';
import type { ColorMode, FormeConfig, ResolvedDesignSystem } from '@/core';
import {
  FmBadge,
  FmCard,
  FmCardDescription,
  FmCardHeader,
  FmCardTitle,
  getModePalette,
  getNumericClass,
} from '../../primitives';

interface ScreenProps {
  config: FormeConfig;
  resolved: ResolvedDesignSystem;
  mode: ColorMode;
}

const REVENUE_DATA = [
  { day: 'W1', revenue: 420, orders: 145 },
  { day: 'W2', revenue: 510, orders: 178 },
  { day: 'W3', revenue: 485, orders: 162 },
  { day: 'W4', revenue: 640, orders: 215 },
  { day: 'W5', revenue: 720, orders: 248 },
  { day: 'W6', revenue: 815, orders: 290 },
];

const RECENT_ORDERS = [
  { id: 'ORD-9041', customer: '星云智算科技', plan: '企业旗舰版', amount: '¥48,000.00', status: 'paid' as const },
  { id: 'ORD-9040', customer: '青禾金融数据', plan: '团队协作版', amount: '¥12,800.00', status: 'paid' as const },
  { id: 'ORD-9039', customer: '微光实验室', plan: '专业工作台', amount: '¥6,400.00', status: 'pending' as const },
  { id: 'ORD-9038', customer: '远景工业互联网', plan: '私有化部署', amount: '¥96,000.00', status: 'paid' as const },
];

const REGIONS = [
  { name: '华东核心区 (上海/杭州)', pct: 46 },
  { name: '华北政企集群 (北京)', pct: 28 },
  { name: '华南制造节点 (深圳/广州)', pct: 18 },
  { name: '亚太出海节点 (新加坡)', pct: 8 },
];

export function AnalyticsScreen({ config, resolved, mode }: ScreenProps) {
  const uid = useId().replace(/:/g, '');
  const palette = getModePalette(resolved, mode);
  const s = palette.semantic;
  const numCls = getNumericClass(config);

  const cellPad =
    config.layout.density === 'compact'
      ? 'px-2.5 py-1.5'
      : config.layout.density === 'spacious'
        ? 'px-4 py-3'
        : 'px-3 py-2';

  return (
    <div className="space-y-4">
      <div
        className="grid gap-3"
        style={{
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 195px), 1fr))',
        }}
      >
        {[
          { title: '本月累计营收', val: '¥2,845,900', delta: '+24.6%', tone: 'success' as const },
          { title: '付费转化率', val: '4.82%', delta: '+0.64%', tone: 'primary' as const },
          { title: '活跃订阅组织', val: '1,428', delta: '+112', tone: 'info' as const },
          { title: '平均客单价', val: '¥19,930', delta: '+8.2%', tone: 'secondary' as const },
        ].map((kpi) => (
          <FmCard key={kpi.title} config={config} interactive className="min-w-0">
            <div className="flex items-start justify-between gap-2">
              <span
                className="min-w-0 leading-snug"
                style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
              >
                {kpi.title}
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
              className={`mt-2 flex items-center justify-between gap-2 whitespace-nowrap ${numCls}`}
              style={{
                fontSize: 'var(--fm-text-lg)',
                fontWeight: 'var(--fm-heading-weight)',
                color: 'var(--fm-fg)',
              }}
            >
              <span className="truncate">{kpi.val}</span>
              <ArrowUpRight size={15} className="shrink-0" style={{ color: 'var(--fm-fg-subtle)' }} />
            </div>
          </FmCard>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-12">
        <FmCard config={config} className="min-w-0 @3xl:col-span-7">
          <FmCardHeader>
            <div>
              <FmCardTitle>周度营收增长曲线</FmCardTitle>
              <FmCardDescription>单位：千元人民币 (CNY)</FmCardDescription>
            </div>
          </FmCardHeader>
          <div className="h-[230px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <AreaChart data={REVENUE_DATA}>
                <defs>
                  <linearGradient id={`an-rev-${uid}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={s.chart[0]} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={s.chart[0]} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={s.border} vertical={false} />
                <XAxis dataKey="day" stroke={s.fgMuted} fontSize={12} tickLine={false} />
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
                  dataKey="revenue"
                  name="周营收 (k)"
                  stroke={s.chart[0]}
                  strokeWidth={2}
                  fill={`url(#an-rev-${uid})`}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </FmCard>

        <FmCard config={config} className="min-w-0 @3xl:col-span-5">
          <FmCardHeader>
            <div>
              <FmCardTitle>渠道订单转化</FmCardTitle>
              <FmCardDescription>自助开通 vs 顾问签约</FmCardDescription>
            </div>
          </FmCardHeader>
          <div className="h-[230px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={REVENUE_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke={s.border} vertical={false} />
                <XAxis dataKey="day" stroke={s.fgMuted} fontSize={12} tickLine={false} />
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
                <Bar dataKey="orders" name="新增订单" fill={s.chart[1]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </FmCard>
      </div>

      <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-12">
        <FmCard config={config} className="min-w-0 @3xl:col-span-8">
          <FmCardHeader>
            <div>
              <FmCardTitle>最近签约订单</FmCardTitle>
              <FmCardDescription>实时同步企业账单与合同状态</FmCardDescription>
            </div>
          </FmCardHeader>
          <div
            className="overflow-x-auto"
            style={{
              border: '1px solid var(--fm-border)',
              borderRadius: 'var(--fm-radius-control)',
            }}
          >
            <table className="w-full border-collapse text-left" style={{ fontSize: 'var(--fm-text-xs)' }}>
              <thead style={{ backgroundColor: 'var(--fm-subtle)', color: 'var(--fm-fg-muted)' }}>
                <tr>
                  <th className={cellPad} style={{ borderBottom: '1px solid var(--fm-border)' }}>单号</th>
                  <th className={cellPad} style={{ borderBottom: '1px solid var(--fm-border)' }}>客户名称</th>
                  <th className={cellPad} style={{ borderBottom: '1px solid var(--fm-border)' }}>方案</th>
                  <th className={`${cellPad} text-right`} style={{ borderBottom: '1px solid var(--fm-border)' }}>金额</th>
                  <th className={cellPad} style={{ borderBottom: '1px solid var(--fm-border)' }}>状态</th>
                </tr>
              </thead>
              <tbody>
                {RECENT_ORDERS.map((ord, idx) => (
                  <tr
                    key={ord.id}
                    style={{
                      backgroundColor:
                        config.components.tableZebra && idx % 2 === 1
                          ? 'var(--fm-subtle)'
                          : 'var(--fm-surface)',
                    }}
                  >
                    <td
                      className={`${cellPad} font-mono ${numCls}`}
                      style={{
                        borderBottom: '1px solid var(--fm-border)',
                        borderRight: config.components.tableVerticalBorder
                          ? '1px solid var(--fm-border)'
                          : undefined,
                      }}
                    >
                      {ord.id}
                    </td>
                    <td
                      className={`${cellPad} font-medium`}
                      style={{
                        borderBottom: '1px solid var(--fm-border)',
                        borderRight: config.components.tableVerticalBorder
                          ? '1px solid var(--fm-border)'
                          : undefined,
                      }}
                    >
                      {ord.customer}
                    </td>
                    <td
                      className={cellPad}
                      style={{
                        borderBottom: '1px solid var(--fm-border)',
                        borderRight: config.components.tableVerticalBorder
                          ? '1px solid var(--fm-border)'
                          : undefined,
                      }}
                    >
                      {ord.plan}
                    </td>
                    <td
                      className={`${cellPad} text-right font-semibold ${numCls}`}
                      style={{
                        borderBottom: '1px solid var(--fm-border)',
                        borderRight: config.components.tableVerticalBorder
                          ? '1px solid var(--fm-border)'
                          : undefined,
                      }}
                    >
                      {ord.amount}
                    </td>
                    <td className={cellPad} style={{ borderBottom: '1px solid var(--fm-border)' }}>
                      <FmBadge tone={ord.status === 'paid' ? 'success' : 'warning'}>
                        {ord.status === 'paid' ? '已入账' : '待打款'}
                      </FmBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </FmCard>

        <FmCard config={config} className="min-w-0 @3xl:col-span-4">
          <FmCardHeader>
            <div>
              <FmCardTitle>区域活跃分布</FmCardTitle>
              <FmCardDescription>按云区流量权重统计</FmCardDescription>
            </div>
          </FmCardHeader>
          <div className="space-y-3">
            {REGIONS.map((reg, idx) => (
              <div key={reg.name} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>{reg.name}</span>
                  <span className={`font-semibold ${numCls}`}>{reg.pct}%</span>
                </div>
                <div
                  className="h-2 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--fm-subtle)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${reg.pct}%`,
                      backgroundColor: s.chart[idx % s.chart.length],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </FmCard>
      </div>
    </div>
  );
}
