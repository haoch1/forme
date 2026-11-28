import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react';
import type { ColorMode, FormeConfig } from '@/core';
import {
  FmButton,
  FmCard,
  FmDialog,
  FmField,
  FmInput,
  FmSelect,
  getNumericClass,
  usePreviewToast,
} from '../../primitives';

interface KanbanScreenProps {
  config: FormeConfig;
  mode: ColorMode;
}

type ColumnId = 'todo' | 'doing' | 'done';
type Priority = 'P0' | 'P1' | 'P2';

interface KanbanTask {
  id: string;
  title: string;
  priority: Priority;
  owner: string;
  points: number;
  column: ColumnId;
}

const INITIAL_KANBAN: KanbanTask[] = [
  { id: 'FM-201', title: '统一 TDesign 与 Arco 暗色边框阶梯', priority: 'P0', owner: '林致远', points: 5, column: 'todo' },
  { id: 'FM-202', title: '补充 CJK 标点挤压测试用例', priority: 'P2', owner: '苏晚晴', points: 2, column: 'todo' },
  { id: 'FM-203', title: '实现 OKLCH 二分法 sRGB 色域映射', priority: 'P0', owner: '陈默', points: 8, column: 'doing' },
  { id: 'FM-204', title: '构建明暗双屏对比 Portal 隔离容器', priority: 'P1', owner: '林致远', points: 5, column: 'doing' },
  { id: 'FM-205', title: '发布 W3C DTCG v2025.10 JSON 导出器', priority: 'P1', owner: '陈默', points: 3, column: 'done' },
];

const COLUMNS: Array<{ id: ColumnId; title: string; tone: 'neutral' | 'info' | 'success' }> = [
  { id: 'todo', title: '待处理', tone: 'neutral' },
  { id: 'doing', title: '进行中', tone: 'info' },
  { id: 'done', title: '已完成', tone: 'success' },
];

export function KanbanScreen({ config, mode }: KanbanScreenProps) {
  const { toast } = usePreviewToast();
  const numCls = getNumericClass(config);

  const [tasks, setTasks] = useState(INITIAL_KANBAN);
  const [query, setQuery] = useState('');
  const [prioFilter, setPrioFilter] = useState('all');

  const [createOpen, setCreateOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftPrio, setDraftPrio] = useState<Priority>('P1');
  const [draftOwner, setDraftOwner] = useState('林致远');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter((t) => {
      const okQ =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.owner.toLowerCase().includes(q);
      const okP = prioFilter === 'all' || t.priority === prioFilter;
      return okQ && okP;
    });
  }, [tasks, query, prioFilter]);

  const moveColumn = (taskId: string, dir: -1 | 1) => {
    const order: ColumnId[] = ['todo', 'doing', 'done'];
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const idx = order.indexOf(t.column);
        const nextIdx = Math.min(2, Math.max(0, idx + dir));
        return { ...t, column: order[nextIdx] };
      }),
    );
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    const id = `FM-${206 + tasks.length}`;
    setTasks((prev) => [
      {
        id,
        title: draftTitle.trim(),
        priority: draftPrio,
        owner: draftOwner,
        points: 3,
        column: 'todo',
      },
      ...prev,
    ]);
    setDraftTitle('');
    setCreateOpen(false);
    toast({ variant: 'success', title: `已创建任务 ${id}` });
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <FmCard config={config}>
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-56">
              <FmInput
                config={config}
                controlSize="sm"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="筛选看板任务..."
                prefixNode={<Search size={13} />}
              />
            </div>
            <div className="w-32">
              <FmSelect
                config={config}
                size="sm"
                value={prioFilter}
                onValueChange={setPrioFilter}
                options={[
                  { value: 'all', label: '全部优先级' },
                  { value: 'P0', label: 'P0 紧急' },
                  { value: 'P1', label: 'P1 高优先' },
                  { value: 'P2', label: 'P2 常规' },
                ]}
              />
            </div>
          </div>

          <FmButton
            config={config}
            size="sm"
            onClick={() => setCreateOpen(true)}
            leftIcon={<Plus size={14} />}
          >
            新建任务
          </FmButton>
        </div>
      </FmCard>

      {/* 3 Columns */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {COLUMNS.map((col, colIndex) => {
          const items = filtered.filter((t) => t.column === col.id);
          return (
            <div
              key={col.id}
              className="flex flex-col gap-2.5 p-3"
              style={{
                backgroundColor: 'var(--fm-subtle)',
                border: '1px solid var(--fm-border)',
                borderRadius: 'var(--fm-radius-card)',
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{
                      backgroundColor:
                        col.tone === 'success'
                          ? 'var(--fm-success)'
                          : col.tone === 'info'
                            ? 'var(--fm-info)'
                            : 'var(--fm-fg-subtle)',
                    }}
                  />
                  <span className="font-semibold" style={{ fontSize: 'var(--fm-text-sm)' }}>
                    {col.title}
                  </span>
                  <span
                    className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-medium ${numCls}`}
                    style={{
                      backgroundColor: 'var(--fm-surface)',
                      color: 'var(--fm-fg-muted)',
                      border: '1px solid var(--fm-border)',
                    }}
                  >
                    {items.length}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {items.map((task) => (
                  <FmCard key={task.id} config={config} interactive>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono ${numCls}`}
                        style={{ fontSize: '11px', color: 'var(--fm-fg-subtle)' }}
                      >
                        {task.id}
                      </span>
                      <span
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium"
                        style={{
                          backgroundColor: 'var(--fm-subtle)',
                          color: 'var(--fm-fg-muted)',
                          borderRadius: 'var(--fm-radius-badge)',
                        }}
                      >
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor:
                              task.priority === 'P0'
                                ? 'var(--fm-danger)'
                                : task.priority === 'P1'
                                  ? 'var(--fm-warning)'
                                  : 'var(--fm-fg-subtle)',
                          }}
                        />
                        <span>{task.priority}</span>
                      </span>
                    </div>

                    <div
                      className="mt-2 font-medium"
                      style={{ fontSize: 'var(--fm-text-sm)', color: 'var(--fm-fg)' }}
                    >
                      {task.title}
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <span
                        className={numCls}
                        style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}
                      >
                        {task.owner} · {task.points} pts
                      </span>
                      <div className="flex items-center gap-1">
                        <FmButton
                          config={config}
                          size="sm"
                          iconOnly
                          variant="outline"
                          disabled={colIndex === 0}
                          onClick={() => moveColumn(task.id, -1)}
                          aria-label="向左移动状态"
                        >
                          <ChevronLeft size={13} />
                        </FmButton>
                        <FmButton
                          config={config}
                          size="sm"
                          iconOnly
                          variant="outline"
                          disabled={colIndex === 2}
                          onClick={() => moveColumn(task.id, 1)}
                          aria-label="向右移动状态"
                        >
                          <ChevronRight size={13} />
                        </FmButton>
                      </div>
                    </div>
                  </FmCard>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick-Create Issue Dialog */}
      <FmDialog
        config={config}
        mode={mode}
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="新建协作任务"
        description="新增任务将直接插入「待处理」看板列。"
        footer={
          <>
            <FmButton config={config} variant="outline" onClick={() => setCreateOpen(false)}>
              取消
            </FmButton>
            <FmButton config={config} type="submit" form="kanban-create-form">
              确认创建
            </FmButton>
          </>
        }
      >
        <form id="kanban-create-form" onSubmit={handleCreate} className="space-y-3">
          <FmField config={config} label="任务标题" required>
            <FmInput
              config={config}
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="例如：校准玻璃拟态暗色模糊阈值"
            />
          </FmField>
          <div className="grid grid-cols-2 gap-3">
            <FmField config={config} label="优先级">
              <FmSelect
                config={config}
                value={draftPrio}
                onValueChange={(v) => setDraftPrio(v as Priority)}
                options={[
                  { value: 'P0', label: 'P0 紧急' },
                  { value: 'P1', label: 'P1 高优先' },
                  { value: 'P2', label: 'P2 常规' },
                ]}
              />
            </FmField>
            <FmField config={config} label="指派成员">
              <FmInput
                config={config}
                value={draftOwner}
                onChange={(e) => setDraftOwner(e.target.value)}
              />
            </FmField>
          </div>
        </form>
      </FmDialog>
    </div>
  );
}
