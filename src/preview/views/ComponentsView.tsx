import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useFormeStore } from '@/store/useFormeStore';
import type { PreviewViewProps } from '../types';
import {
  FmBadge,
  FmEmptyState,
  FmInput,
  getFocusRingClass,
  getInteractiveMotionClass,
  getNumericClass,
} from '../primitives';
import { GeneralSection } from './components/GeneralSection';
import { FormSection } from './components/FormSection';
import { DataSection } from './components/DataSection';
import { NavigationSection } from './components/NavigationSection';
import { FeedbackSection } from './components/FeedbackSection';
import { LayoutSection } from './components/LayoutSection';
import { CjkSection } from './components/CjkSection';

const CATEGORIES = [
  {
    id: 'all',
    label: '全部组件',
    count: 46,
    keywords: 'all 全部',
  },
  {
    id: 'general',
    label: '基础通用',
    count: 7,
    keywords: 'button 按钮 icon 图标 link 链接 kbd 快捷键 copy 复制 typography 排版 h1',
  },
  {
    id: 'form',
    label: '表单录入',
    count: 14,
    keywords: 'input 输入框 password 密码 stepper 步进器 textarea select 下拉 multi 多选 checkbox 复选 radio 单选 segmented 分段 switch 开关 slider 滑块 date 日期 file 上传 tag 标签 otp 验证码 rating 评分 form 表单 校验',
  },
  {
    id: 'data',
    label: '数据展示',
    count: 12,
    keywords: 'table 表格 protable kpi chart 图表 area bar donut descriptions 描述 timeline tree 树形 avatar 头像 badge 徽章 accordion 手风琴 code 代码 calendar 日历 skeleton 骨架屏 empty 空状态',
  },
  {
    id: 'navigation',
    label: '导航架构',
    count: 7,
    keywords: 'sidebar 侧边栏 navbar 顶栏 breadcrumb 面包屑 tabs 选项卡 steps 步骤条 pagination 分页 dropdown 下拉菜单',
  },
  {
    id: 'feedback',
    label: '反馈浮层',
    count: 8,
    keywords: 'alert 警告 toast 通知 dialog 弹窗 modal drawer 抽屉 popover 气泡 tooltip 提示 progress 进度 spinner 加载 result 结果',
  },
  {
    id: 'layout',
    label: '布局交互',
    count: 3,
    keywords: 'split 分栏 拖拽 resize reorder 排序 task 任务 divider 分割线',
  },
  {
    id: 'cjk',
    label: '中文排版专项',
    count: 4,
    keywords: 'cjk 中文 混排 tabular 对齐 数字 金额 行高 折行 表单 日期',
  },
] as const;

export function ComponentsView({ config, resolved, mode }: PreviewViewProps) {
  const componentCategory = useFormeStore((s) => s.componentCategory);
  const setViewState = useFormeStore((s) => s.setViewState);
  const [searchQuery, setSearchQuery] = useState('');
  const numCls = getNumericClass(config);

  const activeCategory = CATEGORIES.some((c) => c.id === componentCategory)
    ? componentCategory
    : 'all';

  const visibleSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATEGORIES.filter((c) => c.id !== 'all').filter((c) => {
      const matchCat = activeCategory === 'all' || activeCategory === c.id;
      const matchSearch =
        !q ||
        c.label.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div
      className="@container mx-auto flex w-full flex-col"
      style={{
        maxWidth: resolved.spacing.maxContentWidth,
        padding: 'var(--fm-page-padding)',
        gap: 'var(--fm-section-gap)',
      }}
    >
      {/* Header + Search + Category Pills */}
      <div className="space-y-3.5">
        <div className="flex flex-col justify-between gap-3 @3xl:flex-row @3xl:items-center">
          <div className="min-w-0 flex-1">
            <h2
              className="m-0"
              style={{
                fontSize: 'var(--fm-text-2xl)',
                fontWeight: 'var(--fm-heading-weight)',
                letterSpacing: 'var(--fm-heading-tracking)',
                color: 'var(--fm-fg)',
                lineHeight: 1.25,
              }}
            >
              交互组件全集 (46+ Primitives &amp; Patterns)
            </h2>
            <p
              className="mt-1 mb-0"
              style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
            >
              所有组件均由当前 7 大支柱配置驱动，支持实时搜索与分类筛选。
            </p>
          </div>

          <div className="w-full shrink-0 @3xl:w-72">
            <FmInput
              config={config}
              controlSize="sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索组件：ProTable、OTP、日期、中文..."
              prefixNode={<Search size={14} />}
              suffixNode={
                searchQuery ? (
                  <button
                    type="button"
                    aria-label="清除搜索"
                    onClick={() => setSearchQuery('')}
                    className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full opacity-75 transition-opacity hover:opacity-100"
                  >
                    <X size={13} />
                  </button>
                ) : null
              }
            />
          </div>
        </div>

        {/* 8 Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setViewState({ componentCategory: cat.id })}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 px-3 py-1.5 font-medium whitespace-nowrap transition-all ${getFocusRingClass(config)} ${getInteractiveMotionClass(config)}`}
                style={{
                  fontSize: 'var(--fm-text-xs)',
                  borderRadius:
                    config.surface.radius === 'none'
                      ? '0px'
                      : 'var(--fm-radius-pill)',
                  backgroundColor: active ? 'var(--fm-primary)' : 'var(--fm-surface)',
                  color: active ? 'var(--fm-primary-fg)' : 'var(--fm-fg)',
                  borderWidth: 'max(1px, var(--fm-border-width))',
                  borderStyle: 'solid',
                  borderColor: active ? 'var(--fm-primary)' : 'var(--fm-border)',
                  boxShadow: active ? 'var(--fm-shadow-sm)' : 'none',
                }}
              >
                <span className="leading-tight">{cat.label}</span>
                <span
                  className={`inline-flex h-[18px] min-w-[20px] shrink-0 items-center justify-center px-1.5 text-[10.5px] font-semibold leading-none ${numCls}`}
                  style={{
                    borderRadius:
                      config.surface.radius === 'none'
                        ? '0px'
                        : 'var(--fm-radius-pill)',
                    backgroundColor: active
                      ? 'color-mix(in srgb, var(--fm-primary-fg) 16%, transparent)'
                      : 'var(--fm-subtle)',
                    color: active ? 'var(--fm-primary-fg)' : 'var(--fm-fg-muted)',
                  }}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sections */}
      {visibleSections.length === 0 ? (
        <FmEmptyState
          config={config}
          title="未找到匹配的组件分类"
          description={`没有匹配“${searchQuery}”的组件，请尝试更换关键词或切回全部分类。`}
          actionLabel="重置搜索"
          onAction={() => {
            setSearchQuery('');
            setViewState({ componentCategory: 'all' });
          }}
        />
      ) : (
        <div className="flex flex-col" style={{ gap: 'var(--fm-section-gap)' }}>
          {visibleSections.map((sec) => (
            <section key={sec.id} className="space-y-3">
              <div className="flex items-center gap-2.5">
                <FmBadge tone="primary" variant="soft">
                  {sec.label}
                </FmBadge>
                <span
                  className={`shrink-0 text-[11px] font-medium ${numCls}`}
                  style={{ color: 'var(--fm-fg-muted)' }}
                >
                  {sec.count} 项
                </span>
                <div className="h-px flex-1" style={{ backgroundColor: 'var(--fm-border)' }} />
              </div>

              {sec.id === 'general' && (
                <GeneralSection config={config} resolved={resolved} />
              )}
              {sec.id === 'form' && (
                <FormSection config={config} resolved={resolved} mode={mode} />
              )}
              {sec.id === 'data' && (
                <DataSection config={config} resolved={resolved} mode={mode} />
              )}
              {sec.id === 'navigation' && (
                <NavigationSection config={config} resolved={resolved} />
              )}
              {sec.id === 'feedback' && (
                <FeedbackSection config={config} mode={mode} />
              )}
              {sec.id === 'layout' && <LayoutSection config={config} />}
              {sec.id === 'cjk' && <CjkSection config={config} />}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
