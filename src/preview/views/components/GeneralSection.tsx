import { useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Plus,
  RefreshCw,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ICON_LIBRARIES, type FormeConfig, type ResolvedDesignSystem } from '@/core';
import {
  FmBadge,
  FmButton,
  FmCard,
  FmCardDescription,
  FmCardHeader,
  FmCardTitle,
  FmIcon,
  copyTextToClipboard,
  getCjkClass,
  getNumericClass,
  usePreviewToast,
} from '../../primitives';

interface SectionProps {
  config: FormeConfig;
  resolved: ResolvedDesignSystem;
}

export function GeneralSection({ config, resolved }: SectionProps) {
  const { toast } = usePreviewToast();
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const numCls = getNumericClass(config);
  const cjkCls = getCjkClass(config);
  const iconMeta = ICON_LIBRARIES[config.iconMotion.iconLibrary];

  const handleCopy = async (id: string, text: string) => {
    await copyTextToClipboard(text);
    setCopiedId(id);
    toast({ variant: 'success', title: '已复制到剪贴板', description: text });
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Button Variants, Sizes, Loading & Group */}
      <FmCard config={config} className="lg:col-span-7">
        <FmCardHeader>
          <div>
            <FmCardTitle>按钮变体、尺寸与组合 (Buttons)</FmCardTitle>
            <FmCardDescription>
              自动主按钮：{config.components.buttonVariant} · 控件高度{' '}
              {resolved.spacing.controlHeight.sm}/{resolved.spacing.controlHeight.md}/
              {resolved.spacing.controlHeight.lg}px
            </FmCardDescription>
          </div>
        </FmCardHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <FmButton config={config}>默认自动</FmButton>
            <FmButton config={config} variant="solid">
              Solid 实心
            </FmButton>
            <FmButton config={config} variant="soft">
              Soft 柔和
            </FmButton>
            <FmButton config={config} variant="gradient">
              Gradient 渐变
            </FmButton>
            <FmButton config={config} variant="outline">
              Outline 线框
            </FmButton>
            <FmButton config={config} variant="ghost">
              Ghost 幽灵
            </FmButton>
            <FmButton config={config} variant="shadowed">
              Shadowed 浮影
            </FmButton>
            <FmButton config={config} variant="danger">
              Danger 危险
            </FmButton>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <FmButton config={config} size="sm">
              小号 SM
            </FmButton>
            <FmButton config={config} size="md">
              标准 MD
            </FmButton>
            <FmButton config={config} size="lg">
              大号 LG
            </FmButton>
            <FmButton
              config={config}
              variant="outline"
              loading={loading}
              onClick={() => {
                setLoading(true);
                window.setTimeout(() => setLoading(false), 1000);
              }}
            >
              {loading ? '处理中...' : '点击测试 Loading'}
            </FmButton>
            <FmButton config={config} disabled>
              禁用态
            </FmButton>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {/* Button Group */}
            <div className="inline-flex">
              {['周视图', '月视图', '季度'].map((item, idx) => (
                <FmButton
                  key={item}
                  config={config}
                  size="sm"
                  variant={idx === 1 ? 'solid' : 'outline'}
                  style={{
                    borderRadius:
                      idx === 0
                        ? 'var(--fm-radius-control) 0 0 var(--fm-radius-control)'
                        : idx === 2
                          ? '0 var(--fm-radius-control) var(--fm-radius-control) 0'
                          : 0,
                    marginLeft: idx > 0 ? '-1px' : 0,
                  }}
                >
                  {item}
                </FmButton>
              ))}
            </div>

            {/* Action Icons */}
            <div className="flex items-center gap-1.5">
              {[
                { icon: Plus, label: '新建' },
                { icon: Edit3, label: '编辑' },
                { icon: Share2, label: '分享' },
                { icon: RefreshCw, label: '刷新' },
                { icon: Trash2, label: '删除', danger: true },
              ].map((act) => (
                <FmButton
                  key={act.label}
                  config={config}
                  size="sm"
                  iconOnly
                  variant={act.danger ? 'soft' : 'outline'}
                  aria-label={act.label}
                  onClick={() =>
                    toast({ variant: 'info', title: `操作：${act.label}` })
                  }
                  style={
                    act.danger
                      ? {
                          backgroundColor: 'var(--fm-danger-soft)',
                          color: 'var(--fm-danger-soft-fg)',
                        }
                      : undefined
                  }
                >
                  <FmIcon icon={act.icon} config={config} />
                </FmButton>
              ))}
            </div>
          </div>
        </div>
      </FmCard>

      {/* Links, Kbd, Copyable Text & Icon Spec */}
      <FmCard config={config} className="lg:col-span-5">
        <FmCardHeader>
          <div>
            <FmCardTitle>链接、快捷键与可复制文本</FmCardTitle>
            <FmCardDescription>
              图标生态：{iconMeta.name} ({iconMeta.packageName})
            </FmCardDescription>
          </div>
          <FmBadge tone="primary" variant="soft" className={numCls}>
            {config.iconMotion.iconSize}px / {config.iconMotion.iconStroke}
          </FmBadge>
        </FmCardHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#tokens-link"
              onClick={(e) => {
                e.preventDefault();
                toast({ variant: 'info', title: '跳转设计规范文档' });
              }}
              className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
              style={{ color: 'var(--fm-primary)', fontSize: 'var(--fm-text-sm)' }}
            >
              <span>查看设计令牌规范</span>
              <FmIcon icon={ExternalLink} config={config} sizeOffset={-2} />
            </a>
            <a
              href="#muted-link"
              onClick={(e) => e.preventDefault()}
              className="inline-flex items-center gap-1 hover:underline"
              style={{ color: 'var(--fm-fg-muted)', fontSize: 'var(--fm-text-sm)' }}
            >
              次级说明链接
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              ['⌘', 'K'],
              ['Ctrl', 'Shift', 'P'],
              ['Esc'],
            ].map((combo, idx) => (
              <span key={idx} className="inline-flex items-center gap-1">
                {combo.map((key) => (
                  <kbd
                    key={key}
                    className="inline-flex h-6 min-w-6 items-center justify-center px-1.5 font-mono text-xs"
                    style={{
                      backgroundColor: 'var(--fm-subtle)',
                      color: 'var(--fm-fg)',
                      border: '1px solid var(--fm-border-strong)',
                      borderRadius: 'var(--fm-radius-badge)',
                      boxShadow: 'var(--fm-shadow-sm)',
                    }}
                  >
                    {key}
                  </kbd>
                ))}
              </span>
            ))}
          </div>

          <div className="space-y-2">
            {[
              { id: 'cmd', text: 'pnpm add lucide-react radix-ui' },
              { id: 'var', text: `var(--${config.engineering.tokenPrefix}-primary)` },
            ].map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between gap-2 px-3 py-2"
                style={{
                  backgroundColor: 'var(--fm-subtle)',
                  border: '1px solid var(--fm-border)',
                  borderRadius: 'var(--fm-radius-control)',
                }}
              >
                <code
                  className="truncate"
                  style={{
                    fontFamily: 'var(--fm-font-mono)',
                    fontSize: 'var(--fm-text-xs)',
                    color: 'var(--fm-fg)',
                  }}
                >
                  {row.text}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopy(row.id, row.text)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 font-medium"
                  style={{
                    fontSize: 'var(--fm-text-xs)',
                    backgroundColor: 'var(--fm-surface)',
                    color: 'var(--fm-fg)',
                    border: '1px solid var(--fm-border)',
                  }}
                >
                  {copiedId === row.id ? (
                    <Check size={12} style={{ color: 'var(--fm-success)' }} />
                  ) : (
                    <Copy size={12} />
                  )}
                  <span>{copiedId === row.id ? '已复制' : '复制'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </FmCard>

      {/* Typography H1-H6, Blockquote, Code */}
      <FmCard config={config} className="lg:col-span-12">
        <FmCardHeader>
          <div>
            <FmCardTitle>排版阶梯标本 (Typography H1–H6 & Prose)</FmCardTitle>
            <FmCardDescription>
              基准 {config.typography.baseSize}px · 比例{' '}
              {config.typography.typeScale} · 字重{' '}
              {config.typography.headingWeight} · 字距{' '}
              {config.typography.headingTracking}
            </FmCardDescription>
          </div>
          <FmIcon icon={Sparkles} config={config} style={{ color: 'var(--fm-primary)' }} />
        </FmCardHeader>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-2.5">
            {(
              [
                ['H1', '4xl', '构建跨框架一致的设计语言'],
                ['H2', '3xl', 'OKLCH 感知色阶与对比度护栏'],
                ['H3', '2xl', '7 大支柱驱动的实时架构选配'],
                ['H4', 'xl', '中英混排对齐与等宽数值规范'],
                ['H5', 'lg', '原子化表面材质与微交互反馈'],
                ['H6', 'base', 'W3C DTCG v2025.10 标准导出'],
              ] as const
            ).map(([tag, step, title]) => {
              const spec = resolved.typography.ramp[step];
              return (
                <div
                  key={tag}
                  className="flex items-baseline gap-3 pb-2"
                  style={{ borderBottom: '1px dashed var(--fm-border)' }}
                >
                  <span
                    className={`w-16 shrink-0 font-mono ${numCls}`}
                    style={{
                      fontSize: 'var(--fm-text-xs)',
                      color: 'var(--fm-fg-subtle)',
                    }}
                  >
                    {tag} · {spec.fontSize}px
                  </span>
                  <div
                    className="min-w-0 truncate"
                    style={{
                      fontSize: `${spec.fontSize}px`,
                      lineHeight: spec.lineHeight,
                      letterSpacing: spec.letterSpacing,
                      fontWeight: 'var(--fm-heading-weight)',
                      color: 'var(--fm-fg)',
                    }}
                  >
                    {title}
                  </div>
                </div>
              );
            })}
          </div>

          <div className={`space-y-3 ${cjkCls}`}>
            <p
              className="m-0"
              style={{
                fontSize: 'var(--fm-text-base)',
                color: 'var(--fm-fg)',
              }}
            >
              在现代多栈研发团队中，Web 控制台、内部中台与面向用户的 SaaS
              应用往往同时使用 React、Vue 或原生 CSS。Forme 将视觉语义抽象为可验证的令牌图谱。
            </p>
            <blockquote
              className="m-0 px-3.5 py-2.5"
              style={{
                backgroundColor: 'var(--fm-subtle)',
                borderLeft: '3px solid var(--fm-primary)',
                borderRadius: 'var(--fm-radius-control)',
                fontSize: 'var(--fm-text-sm)',
                color: 'var(--fm-fg-muted)',
              }}
            >
              “优秀的设计系统不是限制创造力的牢笼，而是让工程团队免于重复造轮子的精密脚手架。”
            </blockquote>
            <ul
              className="m-0 list-disc space-y-1 pl-5"
              style={{ fontSize: 'var(--fm-text-sm)', color: 'var(--fm-fg-muted)' }}
            >
              <li>
                内联代码令牌：
                <code
                  className="rounded px-1.5 py-0.5"
                  style={{
                    backgroundColor: 'var(--fm-subtle)',
                    fontFamily: 'var(--fm-font-mono)',
                    color: 'var(--fm-primary)',
                  }}
                >
                  --fm-radius-card
                </code>
              </li>
              <li>自动适配中英文标点挤压与严格换行边界。</li>
            </ul>
          </div>
        </div>
      </FmCard>
    </div>
  );
}
