import { useMemo, useState } from 'react';
import { Checkbox } from 'radix-ui';
import { Check, Edit3, RotateCcw, Search } from 'lucide-react';
import type { ColorMode, FormeConfig } from '@/core';
import {
  FmButton,
  FmCard,
  FmCardDescription,
  FmCardHeader,
  FmCardTitle,
  FmDrawer,
  FmEmptyState,
  FmField,
  FmInput,
  FmSelect,
  getNumericClass,
  usePreviewToast,
} from '../../primitives';

interface CrudScreenProps {
  config: FormeConfig;
  mode: ColorMode;
}

interface WorkspaceAsset {
  id: string;
  name: string;
  owner: string;
  region: string;
  status: 'running' | 'paused' | 'archived';
  qps: number;
}

const INITIAL_ASSETS: WorkspaceAsset[] = [
  { id: 'AST-101', name: '设计令牌 CDN 分发集群', owner: '林致远', region: '华东', status: 'running', qps: 4280 },
  { id: 'AST-102', name: 'AntD Theme 运行时网关', owner: '苏晚晴', region: '华北', status: 'running', qps: 2910 },
  { id: 'AST-103', name: 'APCA 离线对比度审查服务', owner: '陈默', region: '华南', status: 'paused', qps: 640 },
  { id: 'AST-104', name: 'DTCG Schema 归档仓库', owner: '林致远', region: '华东', status: 'running', qps: 1850 },
  { id: 'AST-105', name: '旧版 Sass 变量兼容层', owner: '周岚', region: '亚太', status: 'archived', qps: 95 },
];

export function CrudScreen({ config, mode }: CrudScreenProps) {
  const { toast } = usePreviewToast();
  const numCls = getNumericClass(config);

  const [rows, setRows] = useState(INITIAL_ASSETS);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');
  const [selected, setSelected] = useState<string[]>([]);

  // Drawer editor
  const [editing, setEditing] = useState<WorkspaceAsset | null>(null);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return rows.filter((r) => {
      const okQ =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.owner.toLowerCase().includes(q);
      const okStatus = statusFilter === 'all' || r.status === statusFilter;
      const okRegion = regionFilter === 'all' || r.region === regionFilter;
      return okQ && okStatus && okRegion;
    });
  }, [rows, keyword, statusFilter, regionFilter]);

  const cellPad =
    config.layout.density === 'compact'
      ? 'px-2.5 py-1.5'
      : config.layout.density === 'spacious'
        ? 'px-4 py-3.5'
        : 'px-3 py-2.5';

  const applyBatchStatus = (nextStatus: WorkspaceAsset['status']) => {
    setRows((prev) =>
      prev.map((r) =>
        selected.includes(r.id) ? { ...r, status: nextStatus } : r,
      ),
    );
    toast({
      variant: 'success',
      title: `已批量更新 ${selected.length} 项资产状态`,
    });
    setSelected([]);
  };

  return (
    <FmCard config={config}>
      <FmCardHeader>
        <div>
          <FmCardTitle>高密服务资产台账 (CRUD + 抽屉编辑)</FmCardTitle>
          <FmCardDescription>
            点击任意行打开右侧编辑抽屉，支持多条件筛选与批量状态切换
          </FmCardDescription>
        </div>
      </FmCardHeader>

      {/* Multi-filter Toolbar */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="min-w-52 flex-1">
          <FmInput
            config={config}
            controlSize="sm"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索编号、服务名或负责人..."
            prefixNode={<Search size={13} />}
          />
        </div>
        <div className="w-32">
          <FmSelect
            config={config}
            size="sm"
            value={statusFilter}
            onValueChange={setStatusFilter}
            options={[
              { value: 'all', label: '全部状态' },
              { value: 'running', label: '运行中' },
              { value: 'paused', label: '已暂停' },
              { value: 'archived', label: '已归档' },
            ]}
          />
        </div>
        <div className="w-32">
          <FmSelect
            config={config}
            size="sm"
            value={regionFilter}
            onValueChange={setRegionFilter}
            options={[
              { value: 'all', label: '全部区域' },
              { value: '华东', label: '华东' },
              { value: '华北', label: '华北' },
              { value: '华南', label: '华南' },
              { value: '亚太', label: '亚太' },
            ]}
          />
        </div>
        <FmButton
          config={config}
          size="sm"
          variant="outline"
          onClick={() => {
            setKeyword('');
            setStatusFilter('all');
            setRegionFilter('all');
          }}
          leftIcon={<RotateCcw size={13} />}
        >
          重置
        </FmButton>
      </div>

      {/* Batch Action Bar */}
      {selected.length > 0 && (
        <div
          className="mb-3 flex flex-wrap items-center justify-between gap-2 px-3 py-2"
          style={{
            backgroundColor: 'var(--fm-subtle)',
            color: 'var(--fm-fg)',
            border: '1px solid var(--fm-border-strong)',
            borderRadius: 'var(--fm-radius-control)',
            fontSize: 'var(--fm-text-xs)',
          }}
        >
          <span className={`font-medium ${numCls}`}>
            已选中 {selected.length} 条记录
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <FmButton
              config={config}
              size="sm"
              onClick={() => applyBatchStatus('running')}
            >
              批量启用
            </FmButton>
            <FmButton
              config={config}
              size="sm"
              variant="outline"
              onClick={() => applyBatchStatus('archived')}
            >
              批量归档
            </FmButton>
            <FmButton
              config={config}
              size="sm"
              variant="ghost"
              onClick={() => setSelected([])}
            >
              取消选择
            </FmButton>
          </div>
        </div>
      )}

      {/* Table */}
      <div
        className={
          config.components.tableStickyHeader
            ? 'max-h-[300px] overflow-auto'
            : 'overflow-x-auto'
        }
        style={{
          border: '1px solid var(--fm-border)',
          borderRadius: 'var(--fm-radius-control)',
        }}
      >
        <table className="w-full border-collapse text-left" style={{ fontSize: 'var(--fm-text-xs)' }}>
          <thead
            className={config.components.tableStickyHeader ? 'sticky top-0 z-10' : ''}
            style={{ backgroundColor: 'var(--fm-subtle)', color: 'var(--fm-fg-muted)' }}
          >
            <tr>
              <th className={`${cellPad} w-10`} style={{ borderBottom: '1px solid var(--fm-border)' }}>
                选择
              </th>
              <th className={cellPad} style={{ borderBottom: '1px solid var(--fm-border)' }}>资产编号</th>
              <th className={cellPad} style={{ borderBottom: '1px solid var(--fm-border)' }}>服务名称</th>
              <th className={cellPad} style={{ borderBottom: '1px solid var(--fm-border)' }}>负责人</th>
              <th className={cellPad} style={{ borderBottom: '1px solid var(--fm-border)' }}>区域</th>
              <th className={cellPad} style={{ borderBottom: '1px solid var(--fm-border)' }}>状态</th>
              <th className={`${cellPad} text-right`} style={{ borderBottom: '1px solid var(--fm-border)' }}>峰值 QPS</th>
              <th className={cellPad} style={{ borderBottom: '1px solid var(--fm-border)' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-4">
                  <FmEmptyState
                    config={config}
                    title="未找到符合条件的资产"
                    actionLabel="清空筛选"
                    onAction={() => {
                      setKeyword('');
                      setStatusFilter('all');
                      setRegionFilter('all');
                    }}
                  />
                </td>
              </tr>
            ) : (
              filtered.map((row, idx) => {
                const checked = selected.includes(row.id);
                const bg = checked
                  ? 'color-mix(in srgb, var(--fm-primary-soft) 40%, var(--fm-surface))'
                  : config.components.tableZebra && idx % 2 === 1
                    ? 'var(--fm-subtle)'
                    : 'var(--fm-surface)';
                const bRight = config.components.tableVerticalBorder
                  ? '1px solid var(--fm-border)'
                  : undefined;

                return (
                  <tr
                    key={row.id}
                    onClick={() => setEditing({ ...row })}
                    className="cursor-pointer transition-colors hover:bg-(--fm-subtle)"
                    style={{ backgroundColor: bg }}
                  >
                    <td
                      className={cellPad}
                      style={{ borderBottom: '1px solid var(--fm-border)', borderRight: bRight }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Checkbox.Root
                        checked={checked}
                        onCheckedChange={(v) =>
                          setSelected((prev) =>
                            v ? [...prev, row.id] : prev.filter((id) => id !== row.id),
                          )
                        }
                        aria-label={`选择 ${row.name}`}
                        className="flex h-4 w-4 items-center justify-center rounded"
                        style={{
                          backgroundColor: checked ? 'var(--fm-primary)' : 'var(--fm-surface)',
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
                      className={`${cellPad} font-mono ${numCls}`}
                      style={{ borderBottom: '1px solid var(--fm-border)', borderRight: bRight }}
                    >
                      {row.id}
                    </td>
                    <td
                      className={`${cellPad} font-medium`}
                      style={{ borderBottom: '1px solid var(--fm-border)', borderRight: bRight }}
                    >
                      {row.name}
                    </td>
                    <td
                      className={cellPad}
                      style={{ borderBottom: '1px solid var(--fm-border)', borderRight: bRight }}
                    >
                      {row.owner}
                    </td>
                    <td
                      className={cellPad}
                      style={{ borderBottom: '1px solid var(--fm-border)', borderRight: bRight }}
                    >
                      {row.region}
                    </td>
                    <td
                      className={cellPad}
                      style={{ borderBottom: '1px solid var(--fm-border)', borderRight: bRight }}
                    >
                      <span
                        className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap"
                        style={{
                          color:
                            row.status === 'archived'
                              ? 'var(--fm-fg-muted)'
                              : 'var(--fm-fg)',
                        }}
                      >
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor:
                              row.status === 'running'
                                ? 'var(--fm-success)'
                                : row.status === 'paused'
                                  ? 'var(--fm-warning)'
                                  : 'var(--fm-fg-subtle)',
                          }}
                        />
                        <span>
                          {row.status === 'running'
                            ? '运行中'
                            : row.status === 'paused'
                              ? '已暂停'
                              : '已归档'}
                        </span>
                      </span>
                    </td>
                    <td
                      className={`${cellPad} text-right ${numCls}`}
                      style={{ borderBottom: '1px solid var(--fm-border)', borderRight: bRight }}
                    >
                      {row.qps.toLocaleString('zh-CN')}
                    </td>
                    <td className={cellPad} style={{ borderBottom: '1px solid var(--fm-border)' }}>
                      <FmButton
                        config={config}
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditing({ ...row });
                        }}
                        leftIcon={<Edit3 size={12} />}
                      >
                        编辑
                      </FmButton>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Drawer */}
      <FmDrawer
        config={config}
        mode={mode}
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        title={editing ? `编辑资产 · ${editing.id}` : '编辑资产'}
        description="修改后的字段将实时写回下方高密数据表。"
        footer={
          <>
            <FmButton config={config} variant="outline" onClick={() => setEditing(null)}>
              取消
            </FmButton>
            <FmButton
              config={config}
              onClick={() => {
                if (!editing) return;
                setRows((prev) =>
                  prev.map((r) => (r.id === editing.id ? editing : r)),
                );
                toast({
                  variant: 'success',
                  title: `已保存 ${editing.id}`,
                  description: `${editing.name} · ${editing.owner}`,
                });
                setEditing(null);
              }}
            >
              保存变更
            </FmButton>
          </>
        }
      >
        {editing && (
          <div className="space-y-3">
            <FmField config={config} label="服务名称" required>
              <FmInput
                config={config}
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </FmField>
            <FmField config={config} label="负责人" required>
              <FmInput
                config={config}
                value={editing.owner}
                onChange={(e) => setEditing({ ...editing, owner: e.target.value })}
              />
            </FmField>
            <FmField config={config} label="部署状态">
              <FmSelect
                config={config}
                value={editing.status}
                onValueChange={(v) =>
                  setEditing({ ...editing, status: v as WorkspaceAsset['status'] })
                }
                options={[
                  { value: 'running', label: '运行中' },
                  { value: 'paused', label: '已暂停' },
                  { value: 'archived', label: '已归档' },
                ]}
              />
            </FmField>
          </div>
        )}
      </FmDrawer>
    </FmCard>
  );
}
