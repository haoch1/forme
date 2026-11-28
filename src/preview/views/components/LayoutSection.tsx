import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical, MoveHorizontal } from 'lucide-react';
import type { FormeConfig } from '@/core';
import {
  FmBadge,
  FmButton,
  FmCard,
  FmCardDescription,
  FmCardHeader,
  FmCardTitle,
  getNumericClass,
} from '../../primitives';

interface LayoutSectionProps {
  config: FormeConfig;
}

const INITIAL_TASKS = [
  { id: 't1', title: '统一 OKLCH 语义色阶命名契约', tag: '核心引擎' },
  { id: 't2', title: '验证 AntD 与 TDesign 暗色令牌映射', tag: '适配器' },
  { id: 't3', title: '补全中文混排 tabular-nums 对账表格', tag: '排版专项' },
  { id: 't4', title: '导出 W3C DTCG v2025.10 JSON', tag: '标准化' },
];

export function LayoutSection({ config }: LayoutSectionProps) {
  const numCls = getNumericClass(config);
  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const [splitPct, setSplitPct] = useState(48);
  const [dragging, setDragging] = useState(false);

  const [tasks, setTasks] = useState(INITIAL_TASKS);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !splitContainerRef.current) return;
    const rect = splitContainerRef.current.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.round(Math.min(75, Math.max(25, pct))));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setDragging(false);
    }
  };

  const moveTask = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= tasks.length) return;
    const next = [...tasks];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    setTasks(next);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Pointer-Draggable Resizable Split Pane */}
      <FmCard config={config} className="lg:col-span-6">
        <FmCardHeader>
          <div>
            <FmCardTitle>可拖拽分栏面板 (Resizable Split Pane)</FmCardTitle>
            <FmCardDescription>支持鼠标指针拖拽与键盘左右方向键调整比例</FmCardDescription>
          </div>
          <FmBadge tone="primary" variant="soft" className={numCls}>
            {splitPct}% / {100 - splitPct}%
          </FmBadge>
        </FmCardHeader>

        <div
          ref={splitContainerRef}
          className="flex h-48 w-full overflow-hidden select-none"
          style={{
            border: 'max(1px, var(--fm-border-width)) solid var(--fm-border-strong)',
            borderRadius: 'var(--fm-radius-control)',
          }}
        >
          <div
            className="flex flex-col justify-between p-3"
            style={{
              width: `${splitPct}%`,
              backgroundColor: 'var(--fm-subtle)',
            }}
          >
            <div className="font-medium" style={{ fontSize: 'var(--fm-text-xs)' }}>
              左侧导航 / 令牌树
            </div>
            <div className={numCls} style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}>
              宽度占比 {splitPct}%
            </div>
          </div>

          <div
            role="separator"
            aria-orientation="vertical"
            aria-valuenow={splitPct}
            aria-valuemin={25}
            aria-valuemax={75}
            tabIndex={0}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') setSplitPct((p) => Math.max(25, p - 3));
              if (e.key === 'ArrowRight') setSplitPct((p) => Math.min(75, p + 3));
            }}
            className="flex w-3 shrink-0 cursor-col-resize items-center justify-center transition-colors"
            style={{
              backgroundColor: dragging ? 'var(--fm-primary)' : 'var(--fm-border)',
              color: dragging ? 'var(--fm-primary-fg)' : 'var(--fm-fg-muted)',
            }}
          >
            <MoveHorizontal size={12} />
          </div>

          <div
            className="flex flex-1 flex-col justify-between p-3"
            style={{ backgroundColor: 'var(--fm-surface)' }}
          >
            <div className="font-medium" style={{ fontSize: 'var(--fm-text-xs)' }}>
              右侧代码与实时画布
            </div>
            <div className={numCls} style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}>
              剩余空间 {100 - splitPct}%
            </div>
          </div>
        </div>
      </FmCard>

      {/* Keyboard & Button Reorderable List + Dividers */}
      <FmCard config={config} className="lg:col-span-6">
        <FmCardHeader>
          <div>
            <FmCardTitle>可重排序列表与分割线 (Reorder & Dividers)</FmCardTitle>
            <FmCardDescription>支持按钮及 Alt+↑/↓ 调整任务优先级顺序</FmCardDescription>
          </div>
        </FmCardHeader>

        <div className="space-y-2">
          {tasks.map((task, idx) => (
            <div
              key={task.id}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.altKey && e.key === 'ArrowUp') {
                  e.preventDefault();
                  moveTask(idx, -1);
                } else if (e.altKey && e.key === 'ArrowDown') {
                  e.preventDefault();
                  moveTask(idx, 1);
                }
              }}
              className="flex items-center justify-between gap-2 px-3 py-2"
              style={{
                backgroundColor: 'var(--fm-subtle)',
                border: '1px solid var(--fm-border)',
                borderRadius: 'var(--fm-radius-control)',
              }}
            >
              <div className="flex min-w-0 items-center gap-2">
                <GripVertical size={14} style={{ color: 'var(--fm-fg-subtle)' }} />
                <span
                  className={`font-mono ${numCls}`}
                  style={{ fontSize: '11px', color: 'var(--fm-primary)' }}
                >
                  #{idx + 1}
                </span>
                <span
                  className="truncate font-medium"
                  style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg)' }}
                >
                  {task.title}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <FmBadge tone="neutral" variant="outline">
                  {task.tag}
                </FmBadge>
                <FmButton
                  config={config}
                  size="sm"
                  iconOnly
                  variant="ghost"
                  disabled={idx === 0}
                  onClick={() => moveTask(idx, -1)}
                  aria-label="上移"
                >
                  <ArrowUp size={13} />
                </FmButton>
                <FmButton
                  config={config}
                  size="sm"
                  iconOnly
                  variant="ghost"
                  disabled={idx === tasks.length - 1}
                  onClick={() => moveTask(idx, 1)}
                  aria-label="下移"
                >
                  <ArrowDown size={13} />
                </FmButton>
              </div>
            </div>
          ))}
        </div>

        {/* Dividers showcase */}
        <div className="mt-4 space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1" style={{ backgroundColor: 'var(--fm-border)' }} />
            <span style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}>
              标签分割线
            </span>
            <div className="h-px flex-1" style={{ backgroundColor: 'var(--fm-border)' }} />
          </div>
          <div
            className="flex items-center justify-center gap-3"
            style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
          >
            <span>W3C DTCG</span>
            <span className="h-3.5 w-px" style={{ backgroundColor: 'var(--fm-border-strong)' }} />
            <span>OKLCH Scale</span>
            <span className="h-3.5 w-px" style={{ backgroundColor: 'var(--fm-border-strong)' }} />
            <span>WCAG 2.1</span>
          </div>
        </div>
      </FmCard>
    </div>
  );
}
