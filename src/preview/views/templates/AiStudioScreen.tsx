import { useState } from 'react';
import { Bot, Copy, MessageSquare, Send, Sparkles, User } from 'lucide-react';
import type { FormeConfig, ResolvedDesignSystem } from '@/core';
import {
  FmBadge,
  FmButton,
  FmCard,
  FmTextarea,
  copyTextToClipboard,
  getCjkClass,
  usePreviewToast,
} from '../../primitives';

interface AiStudioScreenProps {
  config: FormeConfig;
  resolved: ResolvedDesignSystem;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  code?: string;
  citations?: string[];
}

const THREADS = [
  { id: 'th1', title: '生成 AntD 暗黑金融主题', time: '刚刚' },
  { id: 'th2', title: '审校中文金融表格数字对齐', time: '24 分钟前' },
  { id: 'th3', title: 'Tailwind v4 @theme inline 映射', time: '昨天' },
];

export function AiStudioScreen({ config, resolved }: AiStudioScreenProps) {
  const { toast } = usePreviewToast();
  const cjkCls = getCjkClass(config);

  const [activeThread, setActiveThread] = useState('th1');
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      role: 'user',
      text: '请根据当前 OKLCH 令牌规范，为企业数据分析台输出一段安全且支持暗色切换的卡片容器样式。',
    },
    {
      id: 'm2',
      role: 'assistant',
      text: `已依据预设「${config.meta.presetId}」与表面范式「${config.surface.paradigm}」编译如下语义样式。所有颜色均自动跟随 [data-theme="dark"]，并强制开启数字等宽对齐与 WCAG ${config.engineering.wcagTarget} 对比度约束：`,
      code: `.metric-card {
  background: var(--${config.engineering.tokenPrefix}-surface);
  color: var(--${config.engineering.tokenPrefix}-fg);
  border: ${config.surface.borderWidth}px solid var(--${config.engineering.tokenPrefix}-border);
  border-radius: ${resolved.radii.card}px;
  font-variant-numeric: ${config.typography.tabularNums ? 'tabular-nums' : 'normal'};
}`,
      citations: ['DESIGN_SYSTEM.md §2', 'tokens.dtcg.json', 'WCAG 2.1 Audit'],
    },
  ]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = prompt.trim();
    if (!text) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };
    const replyMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: `收到指令「${text}」。已结合当前生态 ${config.meta.ecosystem} 与密度 ${config.layout.density} 完成令牌校验，建议直接引用 --${config.engineering.tokenPrefix}-primary 与 --${config.engineering.tokenPrefix}-radius-control。`,
      citations: ['AGENTS.md §1', 'Forme Token Resolver'],
    };
    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setPrompt('');
  };

  return (
    <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-12">
      {/* Conversations List */}
      <FmCard config={config} className="min-w-0 @4xl:col-span-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold" style={{ fontSize: 'var(--fm-text-sm)' }}>
            会话历史
          </span>
          <FmBadge tone="primary" variant="soft" className="shrink-0 whitespace-nowrap">
            DTCG 上下文已挂载
          </FmBadge>
        </div>

        <div className="grid grid-cols-1 gap-1.5 @md:grid-cols-3 @4xl:grid-cols-1">
          {THREADS.map((th) => {
            const active = activeThread === th.id;
            return (
              <button
                key={th.id}
                type="button"
                onClick={() => setActiveThread(th.id)}
                className="flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left transition-colors"
                style={{
                  backgroundColor: active ? 'var(--fm-primary-soft)' : 'var(--fm-subtle)',
                  color: active ? 'var(--fm-primary-soft-fg)' : 'var(--fm-fg)',
                  borderRadius: 'var(--fm-radius-control)',
                  border: `1px solid ${active ? 'var(--fm-primary)' : 'transparent'}`,
                }}
              >
                <span className="inline-flex min-w-0 items-center gap-2 text-xs font-medium">
                  <MessageSquare size={13} className="shrink-0" />
                  <span className="truncate">{th.title}</span>
                </span>
                <span className="shrink-0 whitespace-nowrap" style={{ fontSize: '10px', opacity: 0.75 }}>
                  {th.time}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <FmBadge tone="neutral" variant="outline">
            OKLCH 约束
          </FmBadge>
          <FmBadge tone="neutral" variant="outline">
            Temperature 0.2
          </FmBadge>
          <FmBadge tone="info" variant="soft">
            {config.meta.ecosystem}
          </FmBadge>
        </div>
      </FmCard>

      {/* Chat Workspace */}
      <FmCard config={config} className="flex min-w-0 flex-col justify-between gap-4 @4xl:col-span-8">
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="flex gap-3 p-3"
              style={{
                backgroundColor:
                  msg.role === 'assistant' ? 'var(--fm-subtle)' : 'var(--fm-surface)',
                border: '1px solid var(--fm-border)',
                borderRadius: 'var(--fm-radius-control)',
              }}
            >
              <div
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                style={{
                  backgroundColor:
                    msg.role === 'assistant'
                      ? 'var(--fm-primary)'
                      : 'var(--fm-secondary)',
                  color: 'var(--fm-primary-fg)',
                }}
              >
                {msg.role === 'assistant' ? <Bot size={14} /> : <User size={14} />}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <p
                  className={`m-0 ${cjkCls}`}
                  style={{ fontSize: 'var(--fm-text-sm)', color: 'var(--fm-fg)' }}
                >
                  {msg.text}
                </p>

                {msg.code && (
                  <div
                    className="relative p-2.5"
                    style={{
                      backgroundColor: 'var(--fm-canvas)',
                      border: '1px solid var(--fm-border)',
                      borderRadius: 'var(--fm-radius-control)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={async () => {
                        await copyTextToClipboard(msg.code ?? '');
                        toast({ variant: 'success', title: '代码已复制' });
                      }}
                      className="absolute top-2 right-2 inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[11px]"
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
                      {msg.code}
                    </pre>
                  </div>
                )}

                {msg.citations && (
                  <div className="flex flex-wrap gap-1.5">
                    {msg.citations.map((c) => (
                      <FmBadge
                        key={c}
                        tone="primary"
                        variant="outline"
                        className="cursor-pointer"
                        onClick={() =>
                          toast({ variant: 'info', title: `定位规范来源：${c}` })
                        }
                      >
                        <Sparkles size={10} />
                        {c}
                      </FmBadge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSend} className="space-y-2">
          <FmTextarea
            config={config}
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="输入需求，例如：为 TDesign 生成一个高对比度的数据看板卡片..."
          />
          <div className="flex items-center justify-between">
            <span style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}>
              已挂载 {config.meta.projectName} · 禁止硬编码 Hex 约束生效中
            </span>
            <FmButton
              config={config}
              type="submit"
              size="sm"
              leftIcon={<Send size={13} />}
            >
              发送指令
            </FmButton>
          </div>
        </form>
      </FmCard>
    </div>
  );
}
