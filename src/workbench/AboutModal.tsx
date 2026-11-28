import { Dialog } from 'radix-ui';
import {
  CheckCircle2,
  ExternalLink,
  Keyboard,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { ECOSYSTEM_META, type FormeConfig, type ResolvedDesignSystem } from '@/core';
import { FormeLogo } from '@/components/FormeLogo';
import { useFormeStore } from '@/store/useFormeStore';

export interface AboutModalProps {
  config: FormeConfig;
  resolved: ResolvedDesignSystem;
}

const CORE_STANDARDS = [
  {
    title: 'OKLCH 感知色彩空间',
    desc: '基于 Oklab/OKLCH 均匀亮度与 sRGB 二分色域映射，生成亮暗双态 12 阶语义色板。',
  },
  {
    title: 'W3C DTCG v2025.10',
    desc: '严格输出带有 $value / $type / $description 的标准设计令牌交换 JSON。',
  },
  {
    title: 'WCAG 2.1 + APCA 双审计',
    desc: '实时评估 30 组前背景对比度与 APCA Lc 值，支持保持色相的最小步长自动修复。',
  },
  {
    title: 'CJK 中英混排排印规范',
    desc: '内置苹方 / 思源黑体 / 宋体回退栈、1.65~1.75 中文行高与强制等宽数字对齐。',
  },
] as const;

const ACKNOWLEDGMENTS = [
  'W3C Design Tokens Community Group',
  'Radix Colors & Radix UI Primitives',
  'Ant Design',
  'Arco Design',
  'Semi Design',
  'TDesign',
  'Mantine',
  'Tailwind CSS v4',
  'tweakcn',
] as const;

export function AboutModal({ config, resolved }: AboutModalProps) {
  const aboutOpen = useFormeStore((s) => s.aboutOpen);
  const setViewState = useFormeStore((s) => s.setViewState);

  const accentColor = resolved[config.color.mode].scales.primary.steps[9];
  const ecosystems = Object.values(ECOSYSTEM_META);

  return (
    <Dialog.Root
      open={aboutOpen}
      onOpenChange={(open) => setViewState({ aboutOpen: open })}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] studio-fade-in" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[86vh] w-[min(94vw,680px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-[var(--studio-border-strong)] bg-[var(--studio-elevated)] p-0 text-[var(--studio-fg)] text-[13px] shadow-[var(--studio-shadow-lg)] studio-pop-in focus:outline-none">
          {/* Fixed Header */}
          <div className="shrink-0 flex items-start justify-between gap-4 border-b border-[var(--studio-border)] px-6 pt-5 pb-3.5">
            <div className="flex items-center gap-3.5">
              <FormeLogo size="lg" accentColor={accentColor} />
              <div>
                <div className="flex items-center gap-2">
                  <Dialog.Title className="text-[18px] font-semibold tracking-tight">
                    Forme v2
                  </Dialog.Title>
                  <span className="rounded-full border border-[var(--studio-border)] bg-[var(--studio-accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--studio-accent-soft-fg)]">
                    Universal Design System Workbench
                  </span>
                </div>
                <Dialog.Description className="mt-1 text-[13px] text-[var(--studio-fg-muted)]">
                  通用前端设计系统与架构选配工作台，不止于单一组件库
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close
              aria-label="关闭关于弹窗"
              className="rounded-md p-1.5 text-[var(--studio-fg-subtle)] hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] cursor-pointer"
            >
              <X size={16} />
            </Dialog.Close>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 space-y-4">
            {/* Core Standards */}
            <section className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--studio-fg-muted)]">
                <Sparkles size={13.5} className="text-[var(--studio-fg)]" />
                核心标准与引擎能力
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CORE_STANDARDS.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-3"
                  >
                    <div className="flex items-center gap-1.5 text-[12.5px] font-semibold">
                      <CheckCircle2
                        size={13.5}
                        className="shrink-0 text-[var(--studio-fg)]"
                      />
                      <span>{item.title}</span>
                    </div>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--studio-fg-muted)]">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 12+ Ecosystem Targets */}
            <section className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--studio-fg-muted)]">
                <Layers size={13.5} className="text-[var(--studio-fg)]" />
                支持 {ecosystems.length}+ 前端生态与样式适配器（含 UnoCSS）
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {ecosystems.map((eco) => (
                  <span
                    key={eco.id}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2 py-1 text-[11.5px] text-[var(--studio-fg)]"
                  >
                    <span className="font-medium">{eco.shortName}</span>
                    <span className="text-[10.5px] text-[var(--studio-fg-subtle)]">
                      {eco.vendor}
                    </span>
                  </span>
                ))}
                <span className="inline-flex items-center gap-1 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-2 py-1 text-[11.5px] text-[var(--studio-fg)]">
                  <span className="font-medium">UnoCSS</span>
                  <span className="text-[10.5px] text-[var(--studio-fg-subtle)]">
                    UnoCSS
                  </span>
                </span>
              </div>
            </section>

            {/* Keyboard Shortcuts + Local Privacy */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <section className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-3 space-y-2">
                <h3 className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--studio-fg)]">
                  <Keyboard size={13.5} className="text-[var(--studio-fg)]" />
                  键盘快捷键
                </h3>
                <ul className="space-y-1.5 text-[12px]">
                  <li className="flex items-center justify-between">
                    <span className="text-[var(--studio-fg-muted)]">打开命令面板</span>
                    <kbd className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-1.5 py-0.5 font-mono text-[11px]">
                      ⌘ / Ctrl + K
                    </kbd>
                  </li>
                  <li className="flex items-center justify-between">
                    <span className="text-[var(--studio-fg-muted)]">撤销上一步配置</span>
                    <kbd className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-1.5 py-0.5 font-mono text-[11px]">
                      ⌘ / Ctrl + Z
                    </kbd>
                  </li>
                  <li className="flex items-center justify-between">
                    <span className="text-[var(--studio-fg-muted)]">重做配置变更</span>
                    <kbd className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-1.5 py-0.5 font-mono text-[11px]">
                      ⌘ / Ctrl + Shift + Z
                    </kbd>
                  </li>
                </ul>
              </section>

              <section className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-3 space-y-2">
                <h3 className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--studio-fg)]">
                  <Lock size={13.5} className="text-[var(--studio-success-fg)]" />
                  100% 本地运行与隐私保护
                </h3>
                <p className="text-[11.5px] leading-relaxed text-[var(--studio-fg-muted)]">
                  所有 OKLCH 色彩解析、WCAG/APCA 对比度校验、Markdown 规范生成与 Starter ZIP
                  打包均在浏览器本地执行，不向任何服务器上传配置或代码。状态仅保存在本地{' '}
                  <code className="font-mono">localStorage</code> 与分享 URL Hash 中。
                </p>
              </section>
            </div>

            {/* Acknowledgments */}
            <section className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--studio-fg-muted)]">
                <ShieldCheck size={13.5} className="text-[var(--studio-fg)]" />
                灵感来源与开源社区致谢
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {ACKNOWLEDGMENTS.map((ack) => (
                  <span
                    key={ack}
                    className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2 py-0.5 text-[11px] text-[var(--studio-fg-muted)]"
                  >
                    {ack}
                  </span>
                ))}
              </div>
            </section>
          </div>

          {/* Fixed Footer */}
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-6 py-3.5">
            <a
              href="https://github.com/haoch1/forme"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--studio-border-strong)] bg-[var(--studio-surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--studio-fg)] hover:bg-[var(--studio-hover)]"
            >
              <span>GitHub: haoch1/forme</span>
              <ExternalLink size={12.5} />
            </a>

            <Dialog.Close className="h-8 rounded-md bg-[var(--studio-accent)] px-4 text-[12.5px] font-medium text-[var(--studio-accent-fg)] hover:bg-[var(--studio-accent-hover)] cursor-pointer">
              继续设计
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
