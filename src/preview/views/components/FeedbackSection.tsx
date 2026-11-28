import { useState } from 'react';
import { Popover, Progress } from 'radix-ui';
import {
  AlertOctagon,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Info,
  Loader2,
  RotateCcw,
  Sliders,
  Trash2,
  X,
} from 'lucide-react';
import type { ColorMode, FormeConfig } from '@/core';
import {
  FmBadge,
  FmButton,
  FmCard,
  FmCardDescription,
  FmCardHeader,
  FmCardTitle,
  FmDialog,
  FmDrawer,
  FmTooltip,
  getNumericClass,
  usePreviewPortal,
  usePreviewToast,
} from '../../primitives';

interface FeedbackSectionProps {
  config: FormeConfig;
  mode: ColorMode;
}

const INITIAL_ALERTS = [
  { id: 'info', tone: 'info' as const, title: '系统提示', text: '当前已启用实时令牌双模式编译。' },
  { id: 'success', tone: 'success' as const, title: '校验通过', text: '所有核心界面均已满足 WCAG 对比度基线。' },
  { id: 'warning', tone: 'warning' as const, title: '注意检查', text: '检测到 1 组图表序列在极暗 OLED 背景下建议增强亮度。' },
  { id: 'danger', tone: 'danger' as const, title: '风险告警', text: '删除工作区前请先导出 W3C DTCG JSON 备份。' },
];

export function FeedbackSection({ config, mode }: FeedbackSectionProps) {
  const portalContainer = usePreviewPortal();
  const { toast } = usePreviewToast();
  const numCls = getNumericClass(config);

  const [dismissed, setDismissed] = useState<string[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [progress, setProgress] = useState(72);

  const visibleAlerts = INITIAL_ALERTS.filter((a) => !dismissed.includes(a.id));

  const ringRadius = 28;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const AlertIcon = ({ tone }: { tone: 'info' | 'success' | 'warning' | 'danger' }) => {
    switch (tone) {
      case 'success':
        return <CheckCircle2 size={16} />;
      case 'warning':
        return <AlertTriangle size={16} />;
      case 'danger':
        return <AlertOctagon size={16} />;
      default:
        return <Info size={16} />;
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Semantic Dismissible Alerts */}
      <FmCard config={config} className="lg:col-span-6">
        <FmCardHeader>
          <div>
            <FmCardTitle>语义警告条 (Dismissible Alerts)</FmCardTitle>
            <FmCardDescription>支持一键关闭与状态重置</FmCardDescription>
          </div>
          {dismissed.length > 0 && (
            <FmButton
              config={config}
              size="sm"
              variant="ghost"
              onClick={() => setDismissed([])}
              leftIcon={<RotateCcw size={13} />}
            >
              全部恢复
            </FmButton>
          )}
        </FmCardHeader>

        <div className="space-y-2.5">
          {visibleAlerts.map((al) => (
            <div
              key={al.id}
              className="flex items-start justify-between gap-2.5 px-3 py-2.5"
              style={{
                backgroundColor: `var(--fm-${al.tone}-soft)`,
                color: `var(--fm-${al.tone}-soft-fg)`,
                border: `max(1px, var(--fm-border-width)) solid var(--fm-${al.tone}-border)`,
                borderRadius: 'var(--fm-radius-control)',
              }}
            >
              <div className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0" style={{ color: `var(--fm-${al.tone})` }}>
                  <AlertIcon tone={al.tone} />
                </span>
                <div>
                  <div className="font-semibold" style={{ fontSize: 'var(--fm-text-xs)' }}>
                    {al.title}
                  </div>
                  <div style={{ fontSize: '11.5px', opacity: 0.9 }}>{al.text}</div>
                </div>
              </div>
              <button
                type="button"
                aria-label={`关闭 ${al.title}`}
                onClick={() => setDismissed((d) => [...d, al.id])}
                className="cursor-pointer rounded p-0.5 opacity-70 hover:opacity-100"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      </FmCard>

      {/* Live Toast Triggers, Dialog, Drawer, Popover, Tooltip */}
      <FmCard config={config} className="lg:col-span-6">
        <FmCardHeader>
          <div>
            <FmCardTitle>通知、弹窗、抽屉与浮层 (Overlays)</FmCardTitle>
            <FmCardDescription>
              Toast：{config.components.toastPosition} / {config.components.toastStyle} ·
              遮罩：{config.components.modalBackdrop}
            </FmCardDescription>
          </div>
        </FmCardHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['info', '信息 Toast'],
                ['success', '成功 Toast'],
                ['warning', '警告 Toast'],
                ['danger', '错误 Toast'],
              ] as const
            ).map(([variant, label]) => (
              <FmButton
                key={variant}
                config={config}
                size="sm"
                variant="outline"
                onClick={() =>
                  toast({
                    variant,
                    title: `${label} · 实时反馈`,
                    description: `位置：${config.components.toastPosition}，样式：${config.components.toastStyle}`,
                    actionLabel: '查看详情',
                    onAction: () => setDrawerOpen(true),
                  })
                }
                leftIcon={<Bell size={13} />}
              >
                {label}
              </FmButton>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <FmButton
              config={config}
              variant="danger"
              size="sm"
              onClick={() => setConfirmOpen(true)}
              leftIcon={<Trash2 size={13} />}
            >
              危险确认弹窗
            </FmButton>
            <FmButton
              config={config}
              variant="soft"
              size="sm"
              onClick={() => setDrawerOpen(true)}
            >
              滑出抽屉 (Drawer)
            </FmButton>

            <Popover.Root>
              <Popover.Trigger asChild>
                <FmButton config={config} variant="outline" size="sm">
                  <Sliders size={13} />
                  <span>气泡卡片 (Popover)</span>
                </FmButton>
              </Popover.Trigger>
              <Popover.Portal container={portalContainer ?? undefined}>
                <Popover.Content
                  sideOffset={6}
                  className="z-50 w-64 p-3"
                  style={{
                    backgroundColor: 'var(--fm-elevated)',
                    color: 'var(--fm-fg)',
                    border: 'max(1px, var(--fm-border-width)) solid var(--fm-border-strong)',
                    borderRadius: 'var(--fm-radius-card)',
                    boxShadow: 'var(--fm-shadow-lg)',
                  }}
                >
                  <div className="font-semibold" style={{ fontSize: 'var(--fm-text-xs)' }}>
                    快速筛选设置
                  </div>
                  <p
                    className="mt-1 mb-2"
                    style={{ fontSize: '11.5px', color: 'var(--fm-fg-muted)' }}
                  >
                    所有 Radix Popover 与 Tooltip 均严格隔离在预览作用域内。
                  </p>
                  <FmBadge tone="primary" variant="soft">
                    Portal Container 已隔离
                  </FmBadge>
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>

            <FmTooltip
              config={config}
              content="悬停文字提示自动适配暗亮反转对比色"
            >
              <FmButton config={config} variant="ghost" size="sm">
                悬停 Tooltip
              </FmButton>
            </FmTooltip>
          </div>

          {/* Progress, Striped, Ring & Spinner */}
          <div
            className="space-y-3 p-3"
            style={{
              backgroundColor: 'var(--fm-subtle)',
              borderRadius: 'var(--fm-radius-control)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`font-medium ${numCls}`} style={{ fontSize: 'var(--fm-text-xs)' }}>
                令牌编译进度 · {progress}%
              </span>
              <div className="flex items-center gap-1.5">
                <FmButton
                  config={config}
                  size="sm"
                  variant="outline"
                  onClick={() => setProgress((p) => Math.max(0, p - 15))}
                >
                  -15%
                </FmButton>
                <FmButton
                  config={config}
                  size="sm"
                  variant="outline"
                  onClick={() => setProgress((p) => Math.min(100, p + 15))}
                >
                  +15%
                </FmButton>
              </div>
            </div>

            <Progress.Root
              value={progress}
              className="h-2 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--fm-surface)' }}
            >
              <Progress.Indicator
                className="h-full transition-all"
                style={{
                  width: `${progress}%`,
                  backgroundColor: 'var(--fm-primary)',
                  transitionDuration: 'var(--fm-duration-base)',
                }}
              />
            </Progress.Root>

            {/* Striped Bar */}
            <div
              className="h-2 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--fm-surface)' }}
            >
              <div
                className="h-full transition-all"
                style={{
                  width: `${progress}%`,
                  backgroundImage:
                    'repeating-linear-gradient(45deg, var(--fm-secondary), var(--fm-secondary) 8px, color-mix(in srgb, var(--fm-secondary) 70%, transparent) 8px, color-mix(in srgb, var(--fm-secondary) 70%, transparent) 16px)',
                }}
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-3">
                <svg width="70" height="70" viewBox="0 0 70 70">
                  <circle
                    cx="35"
                    cy="35"
                    r={ringRadius}
                    fill="none"
                    stroke="var(--fm-border)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="35"
                    cy="35"
                    r={ringRadius}
                    fill="none"
                    stroke="var(--fm-primary)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    transform="rotate(-90 35 35)"
                  />
                  <text
                    x="35"
                    y="39"
                    textAnchor="middle"
                    fill="var(--fm-fg)"
                    fontSize="12"
                    fontWeight="600"
                  >
                    {progress}%
                  </text>
                </svg>

                <div className="flex items-center gap-2">
                  <Loader2
                    size={18}
                    className="fm-spin"
                    style={{ color: 'var(--fm-primary)' }}
                  />
                  <span style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}>
                    增量同步中...
                  </span>
                </div>
              </div>

              {/* Mini Result Card */}
              <div
                className="flex items-center gap-2 px-3 py-2"
                style={{
                  backgroundColor: 'var(--fm-surface)',
                  border: '1px solid var(--fm-border)',
                  borderRadius: 'var(--fm-radius-control)',
                }}
              >
                <CheckCircle2 size={18} style={{ color: 'var(--fm-success)' }} />
                <div>
                  <div className="font-semibold" style={{ fontSize: 'var(--fm-text-xs)' }}>
                    构建成功
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}>
                    0 警告 · 已就绪
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Destructive Dialog */}
        <FmDialog
          config={config}
          mode={mode}
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="确认清空历史快照？"
          description="此操作将删除工作区内的草稿快照，当前正在预览的配置不会丢失。"
          footer={
            <>
              <FmButton
                config={config}
                variant="outline"
                onClick={() => setConfirmOpen(false)}
              >
                保留快照
              </FmButton>
              <FmButton
                config={config}
                variant="danger"
                onClick={() => {
                  setConfirmOpen(false);
                  toast({ variant: 'danger', title: '历史快照已清理' });
                }}
              >
                确认执行
              </FmButton>
            </>
          }
        >
          <p
            className="m-0"
            style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
          >
            当前遮罩关闭策略：
            {config.components.modalCloseOnBackdrop
              ? '点击空白遮罩可关闭'
              : '仅允许点击底部按钮关闭'}
            。
          </p>
        </FmDialog>

        <FmDrawer
          config={config}
          mode={mode}
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          title="组件抽屉细节面板"
          description="可承载复杂详情编辑与多步审批操作"
          footer={
            <FmButton config={config} onClick={() => setDrawerOpen(false)}>
              关闭抽屉
            </FmButton>
          }
        >
          <div className="space-y-3" style={{ fontSize: 'var(--fm-text-xs)' }}>
            <p className="m-0" style={{ color: 'var(--fm-fg-muted)' }}>
              抽屉内部与当前预览视口共享同一套 CSS 自定义属性，明暗对比模式完全一致。
            </p>
          </div>
        </FmDrawer>
      </FmCard>
    </div>
  );
}
