import { useState } from 'react';
import { DropdownMenu } from 'radix-ui';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  FolderTree,
  Home,
  LayoutDashboard,
  MoreHorizontal,
  Search,
  Settings,
  Shield,
  Users,
} from 'lucide-react';
import type { FormeConfig, ResolvedDesignSystem } from '@/core';
import {
  FmBadge,
  FmButton,
  FmCard,
  FmCardDescription,
  FmCardHeader,
  FmCardTitle,
  FmIcon,
  FmTabs,
  getNumericClass,
  usePreviewPortal,
  usePreviewToast,
} from '../../primitives';

interface SectionProps {
  config: FormeConfig;
  resolved: ResolvedDesignSystem;
}

const STEPS = [
  { title: '色彩种子', desc: 'OKLCH 锚定' },
  { title: '排版几何', desc: '字阶与圆角' },
  { title: '无障碍审计', desc: 'WCAG + APCA' },
  { title: '多生态导出', desc: '生成适配器' },
];

export function NavigationSection({ config, resolved }: SectionProps) {
  const portalContainer = usePreviewPortal();
  const { toast } = usePreviewToast();
  const numCls = getNumericClass(config);

  const [sidebarActive, setSidebarActive] = useState('dashboard');
  const [navActive, setNavActive] = useState('overview');
  const [tabVal, setTabVal] = useState('tokens');
  const [stepIdx, setStepIdx] = useState(1);
  const [page, setPage] = useState(2);
  const [showGridMenu, setShowGridMenu] = useState(true);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Mini Sidebar + Top Navbar + Breadcrumb */}
      <FmCard config={config} className="lg:col-span-6">
        <FmCardHeader>
          <div>
            <FmCardTitle>侧边栏、顶栏与面包屑 (Shell & Nav)</FmCardTitle>
            <FmCardDescription>
              侧栏参考宽度：{resolved.spacing.sidebarWidthPx}px · 密度{' '}
              {config.layout.density}
            </FmCardDescription>
          </div>
        </FmCardHeader>

        <div className="space-y-4">
          {/* Top Navbar preview */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
            style={{
              backgroundColor: 'var(--fm-subtle)',
              border: '1px solid var(--fm-border)',
              borderRadius: 'var(--fm-radius-control)',
            }}
          >
            <div className="flex items-center gap-3">
              <span
                className="font-bold"
                style={{ fontSize: 'var(--fm-text-sm)', color: 'var(--fm-primary)' }}
              >
                Forme Cloud
              </span>
              <div className="flex items-center gap-1">
                {[
                  { id: 'overview', label: '概览' },
                  { id: 'tokens', label: '令牌' },
                  { id: 'docs', label: '文档' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setNavActive(item.id)}
                    className="cursor-pointer px-2 py-1 font-medium"
                    style={{
                      fontSize: 'var(--fm-text-xs)',
                      backgroundColor:
                        navActive === item.id ? 'var(--fm-surface)' : 'transparent',
                      color:
                        navActive === item.id ? 'var(--fm-fg)' : 'var(--fm-fg-muted)',
                      borderRadius: 'var(--fm-radius-control)',
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Search size={14} style={{ color: 'var(--fm-fg-muted)' }} />
              <div
                className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold"
                style={{
                  backgroundColor: 'var(--fm-primary)',
                  color: 'var(--fm-primary-fg)',
                }}
              >
                林
              </div>
            </div>
          </div>

          {/* Breadcrumb */}
          <nav
            aria-label="面包屑导航"
            className="flex flex-wrap items-center gap-1.5"
            style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
          >
            <span className="inline-flex items-center gap-1 hover:underline">
              <Home size={13} />
              工作台
            </span>
            <ChevronRight size={13} />
            <span className="hover:underline">设计系统</span>
            <ChevronRight size={13} />
            <span className="font-medium" style={{ color: 'var(--fm-fg)' }}>
              {config.meta.projectName}
            </span>
          </nav>

          {/* Mini Sidebar Preview */}
          <div
            className="p-2"
            style={{
              width: '100%',
              maxWidth: `${Math.min(280, resolved.spacing.sidebarWidthPx)}px`,
              backgroundColor: 'var(--fm-canvas)',
              border: '1px solid var(--fm-border)',
              borderRadius: 'var(--fm-radius-control)',
            }}
          >
            {[
              { id: 'dashboard', label: '指标总览', icon: LayoutDashboard },
              { id: 'tokens', label: '语义令牌树', icon: FolderTree },
              { id: 'team', label: '成员与权限', icon: Users },
              { id: 'security', label: '合规策略', icon: Shield },
              { id: 'settings', label: '系统设置', icon: Settings },
            ].map((item) => {
              const active = sidebarActive === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSidebarActive(item.id)}
                  className="flex w-full cursor-pointer items-center gap-2.5 px-2.5 py-1.5 text-left font-medium transition-colors"
                  style={{
                    fontSize: 'var(--fm-text-xs)',
                    backgroundColor: active ? 'var(--fm-primary-soft)' : 'transparent',
                    color: active ? 'var(--fm-primary-soft-fg)' : 'var(--fm-fg-muted)',
                    borderRadius: 'var(--fm-radius-control)',
                  }}
                >
                  <FmIcon icon={item.icon} config={config} sizeOffset={-2} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </FmCard>

      {/* Tabs, Steps, Pagination & Radix Dropdown */}
      <FmCard config={config} className="lg:col-span-6">
        <FmCardHeader>
          <div>
            <FmCardTitle>选项卡、步骤条、分页与下拉菜单</FmCardTitle>
            <FmCardDescription>
              选项卡风格：{config.components.tabStyle}
            </FmCardDescription>
          </div>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <FmButton config={config} size="sm" variant="outline">
                <span>菜单</span>
                <MoreHorizontal size={14} />
              </FmButton>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal container={portalContainer ?? undefined}>
              <DropdownMenu.Content
                align="end"
                sideOffset={6}
                className="z-50 min-w-48 p-1"
                style={{
                  backgroundColor: 'var(--fm-elevated)',
                  color: 'var(--fm-fg)',
                  border: 'max(1px, var(--fm-border-width)) solid var(--fm-border-strong)',
                  borderRadius: 'var(--fm-radius-card)',
                  boxShadow: 'var(--fm-shadow-lg)',
                }}
              >
                <DropdownMenu.CheckboxItem
                  checked={showGridMenu}
                  onCheckedChange={(v) => setShowGridMenu(Boolean(v))}
                  className="flex cursor-pointer items-center justify-between px-2.5 py-1.5 outline-none data-[highlighted]:bg-(--fm-primary-soft)"
                  style={{
                    borderRadius: 'var(--fm-radius-control)',
                    fontSize: 'var(--fm-text-xs)',
                  }}
                >
                  <span>显示网格参考线</span>
                  {showGridMenu && <Check size={13} style={{ color: 'var(--fm-primary)' }} />}
                </DropdownMenu.CheckboxItem>
                <DropdownMenu.Separator
                  className="my-1 h-px"
                  style={{ backgroundColor: 'var(--fm-border)' }}
                />
                <DropdownMenu.Item
                  onSelect={() =>
                    toast({ variant: 'info', title: '已触发下拉操作项' })
                  }
                  className="cursor-pointer px-2.5 py-1.5 outline-none data-[highlighted]:bg-(--fm-primary-soft)"
                  style={{
                    borderRadius: 'var(--fm-radius-control)',
                    fontSize: 'var(--fm-text-xs)',
                  }}
                >
                  校验 DTCG 规范
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </FmCardHeader>

        <div className="space-y-5">
          {/* Tabs */}
          <FmTabs
            config={config}
            value={tabVal}
            onValueChange={setTabVal}
            items={[
              {
                value: 'tokens',
                label: '语义令牌',
                badge: 42,
                content: (
                  <div
                    style={{
                      fontSize: 'var(--fm-text-xs)',
                      color: 'var(--fm-fg-muted)',
                    }}
                  >
                    实时演示 {config.components.tabStyle} 选项卡切换效果与焦点管理。
                  </div>
                ),
              },
              {
                value: 'components',
                label: '组件规范',
                badge: 18,
                content: (
                  <div
                    style={{
                      fontSize: 'var(--fm-text-xs)',
                      color: 'var(--fm-fg-muted)',
                    }}
                  >
                    所有按钮、输入框、表格与浮层均读取统一令牌契约。
                  </div>
                ),
              },
              {
                value: 'audit',
                label: '无障碍报告',
                content: (
                  <div
                    style={{
                      fontSize: 'var(--fm-text-xs)',
                      color: 'var(--fm-fg-muted)',
                    }}
                  >
                    已针对亮暗双模式完成 WCAG 2.1 与 APCA 双重验证。
                  </div>
                ),
              },
            ]}
          />

          {/* Clickable Steps */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {STEPS.map((st, idx) => {
              const done = idx < stepIdx;
              const current = idx === stepIdx;
              return (
                <button
                  key={st.title}
                  type="button"
                  onClick={() => setStepIdx(idx)}
                  className="flex cursor-pointer items-center gap-2 p-2 text-left transition-all"
                  style={{
                    backgroundColor: current
                      ? 'var(--fm-primary-soft)'
                      : 'var(--fm-subtle)',
                    border: `1px solid ${current ? 'var(--fm-primary)' : 'var(--fm-border)'}`,
                    borderRadius: 'var(--fm-radius-control)',
                  }}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${numCls}`}
                    style={{
                      backgroundColor:
                        done || current
                          ? 'var(--fm-primary)'
                          : 'var(--fm-border-strong)',
                      color:
                        done || current ? 'var(--fm-primary-fg)' : 'var(--fm-surface)',
                    }}
                  >
                    {done ? <Check size={11} /> : idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div
                      className="truncate font-medium"
                      style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg)' }}
                    >
                      {st.title}
                    </div>
                    <div
                      className="truncate"
                      style={{ fontSize: '10px', color: 'var(--fm-fg-muted)' }}
                    >
                      {st.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <FmBadge tone="neutral" variant="soft" className={numCls}>
              第 {page} / 5 页 · 共 48 条
            </FmBadge>
            <div className="flex items-center gap-1">
              <FmButton
                config={config}
                size="sm"
                iconOnly
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="上一页"
              >
                <ChevronLeft size={14} />
              </FmButton>
              {[1, 2, 3, 4, 5].map((n) => (
                <FmButton
                  key={n}
                  config={config}
                  size="sm"
                  variant={page === n ? 'solid' : 'outline'}
                  className={numCls}
                  onClick={() => setPage(n)}
                  style={{ minWidth: 30, paddingLeft: 8, paddingRight: 8 }}
                >
                  {n}
                </FmButton>
              ))}
              <FmButton
                config={config}
                size="sm"
                iconOnly
                variant="outline"
                disabled={page >= 5}
                onClick={() => setPage((p) => Math.min(5, p + 1))}
                aria-label="下一页"
              >
                <ChevronRight size={14} />
              </FmButton>
            </div>
          </div>
        </div>
      </FmCard>
    </div>
  );
}
