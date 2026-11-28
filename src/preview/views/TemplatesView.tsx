import {
  BarChart3,
  Bot,
  KanbanSquare,
  Settings,
  Table2,
} from 'lucide-react';
import { useFormeStore } from '@/store/useFormeStore';
import type { PreviewViewProps } from '../types';
import { FmIcon, FmTooltip } from '../primitives';
import { AnalyticsScreen } from './templates/AnalyticsScreen';
import { CrudScreen } from './templates/CrudScreen';
import { SettingsScreen } from './templates/SettingsScreen';
import { KanbanScreen } from './templates/KanbanScreen';
import { AiStudioScreen } from './templates/AiStudioScreen';

type TemplateId = 'analytics' | 'crud' | 'settings' | 'kanban' | 'ai-studio';

const TEMPLATES: Array<{
  id: TemplateId;
  label: string;
  desc: string;
  icon: typeof BarChart3;
}> = [
  { id: 'analytics', label: '企业数据分析台', desc: 'KPI + 图表 + 订单', icon: BarChart3 },
  { id: 'crud', label: '高密数据管理', desc: '筛选 + 批量 + 抽屉', icon: Table2 },
  { id: 'settings', label: '系统设置中心', desc: '资料 + 密钥 + 危险区', icon: Settings },
  { id: 'kanban', label: '敏捷协作看板', desc: '三列流转 + 新建弹窗', icon: KanbanSquare },
  { id: 'ai-studio', label: 'AI 对话工作区', desc: '提示词 + 代码 + 引用', icon: Bot },
];

export function TemplatesView({ config, resolved, mode }: PreviewViewProps) {
  const storeTemplateId = useFormeStore((s) => s.templateId);
  const setViewState = useFormeStore((s) => s.setViewState);

  const activeTemplate: TemplateId =
    storeTemplateId === 'crud' ||
    storeTemplateId === 'settings' ||
    storeTemplateId === 'kanban' ||
    storeTemplateId === 'ai-studio' ||
    storeTemplateId === 'analytics'
      ? storeTemplateId
      : 'analytics';

  const shell = config.layout.shell;
  const sidebarW = Math.min(260, resolved.spacing.sidebarWidthPx);

  const renderTemplateContent = () => {
    switch (activeTemplate) {
      case 'crud':
        return <CrudScreen config={config} mode={mode} />;
      case 'settings':
        return <SettingsScreen config={config} mode={mode} />;
      case 'kanban':
        return <KanbanScreen config={config} mode={mode} />;
      case 'ai-studio':
        return <AiStudioScreen config={config} resolved={resolved} />;
      default:
        return <AnalyticsScreen config={config} resolved={resolved} mode={mode} />;
    }
  };

  const navItems = TEMPLATES.map((t) => {
    const active = t.id === activeTemplate;
    return (
      <button
        key={t.id}
        type="button"
        onClick={() => setViewState({ templateId: t.id })}
        className="flex w-full cursor-pointer items-center gap-2.5 px-2.5 py-2 text-left transition-colors"
        style={{
          fontSize: 'var(--fm-text-xs)',
          borderRadius: 'var(--fm-radius-control)',
          backgroundColor: active ? 'var(--fm-subtle)' : 'transparent',
          color: active ? 'var(--fm-fg)' : 'var(--fm-fg-muted)',
          fontWeight: active ? 600 : 500,
        }}
      >
        <FmIcon icon={t.icon} config={config} sizeOffset={-2} />
        <span className="truncate">{t.label}</span>
      </button>
    );
  });

  const topPills = (
    <div
      className="inline-flex flex-wrap items-center gap-1 p-0.5"
      style={{
        backgroundColor: 'var(--fm-subtle)',
        borderRadius: 'var(--fm-radius-control)',
        border: '1px solid var(--fm-border)',
      }}
    >
      {TEMPLATES.map((t) => {
        const active = t.id === activeTemplate;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => setViewState({ templateId: t.id })}
            className="inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1 font-medium transition-all"
            style={{
              fontSize: 'var(--fm-text-xs)',
              borderRadius: 'calc(var(--fm-radius-control) - 2px)',
              backgroundColor: active ? 'var(--fm-surface)' : 'transparent',
              color: active ? 'var(--fm-fg)' : 'var(--fm-fg-muted)',
              boxShadow: active ? 'var(--fm-shadow-sm)' : 'none',
            }}
          >
            <FmIcon icon={t.icon} config={config} sizeOffset={-2} />
            <span>{t.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      className="mx-auto w-full"
      style={{
        maxWidth: resolved.spacing.maxContentWidth,
        padding: 'var(--fm-page-padding)',
      }}
    >
      {/* Template Sub-Switcher Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            className="m-0"
            style={{
              fontSize: 'var(--fm-text-xl)',
              fontWeight: 'var(--fm-heading-weight)',
              color: 'var(--fm-fg)',
            }}
          >
            应用级样板画布 (App Templates)
          </h2>
          <p
            className="mt-0.5 mb-0"
            style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
          >
            壳层架构：{shell} · 侧栏 {resolved.spacing.sidebarWidthPx}px · 最大宽度{' '}
            {resolved.spacing.maxContentWidth}
          </p>
        </div>

        <div
          className="flex items-center gap-2 font-mono"
          style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}
        >
          <span>Shell: {shell}</span>
          <span>·</span>
          <span>密度: {config.layout.density}</span>
        </div>
      </div>

      {/* Adaptive App Shell Frame */}
      <div
        className="@container overflow-hidden"
        style={{
          backgroundColor: 'var(--fm-canvas)',
          border: 'max(1px, var(--fm-border-width)) solid var(--fm-border-strong)',
          borderRadius: 'var(--fm-radius-card)',
          boxShadow: 'var(--fm-shadow-md)',
        }}
      >
        {/* Top bar for topnav / hybrid / centered / mobile */}
        {(shell === 'topnav' || shell === 'hybrid' || shell === 'centered') && (
          <header
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            style={{
              backgroundColor: 'var(--fm-surface)',
              borderBottom: '1px solid var(--fm-border)',
            }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="inline-block h-3 w-3 rounded-sm"
                style={{ backgroundColor: 'var(--fm-primary)' }}
              />
              <span className="font-semibold" style={{ fontSize: 'var(--fm-text-sm)' }}>
                {config.meta.projectName}
              </span>
            </div>
            {topPills}
          </header>
        )}

        <div className="flex min-h-[520px]">
          {/* Sidebar (for sidebar & hybrid) */}
          {(shell === 'sidebar' || shell === 'hybrid') && (
            <aside
              className="hidden shrink-0 flex-col justify-between p-3 @3xl:flex"
              style={{
                width: `${sidebarW}px`,
                backgroundColor: 'var(--fm-surface)',
                borderRight: '1px solid var(--fm-border)',
              }}
            >
              <div className="space-y-3">
                {shell === 'sidebar' && (
                  <div className="flex items-center gap-2 px-2 py-1">
                    <span
                      className="inline-block h-3 w-3 rounded-sm"
                      style={{ backgroundColor: 'var(--fm-primary)' }}
                    />
                    <span className="truncate font-semibold" style={{ fontSize: 'var(--fm-text-sm)' }}>
                      {config.meta.projectName}
                    </span>
                  </div>
                )}
                <nav className="space-y-1">{navItems}</nav>
              </div>
              <div
                className="p-2.5"
                style={{
                  backgroundColor: 'var(--fm-subtle)',
                  borderRadius: 'var(--fm-radius-control)',
                  fontSize: '11px',
                  color: 'var(--fm-fg-muted)',
                }}
              >
                生态目标：{config.meta.ecosystem}
              </div>
            </aside>
          )}

          {/* Compact Rail (for rail) */}
          {shell === 'rail' && (
            <aside
              className="hidden w-[60px] shrink-0 flex-col items-center gap-2 py-3 @3xl:flex"
              style={{
                backgroundColor: 'var(--fm-surface)',
                borderRight: '1px solid var(--fm-border)',
              }}
            >
              {TEMPLATES.map((t) => {
                const active = t.id === activeTemplate;
                return (
                  <FmTooltip key={t.id} config={config} content={t.label} side="right">
                    <button
                      type="button"
                      aria-label={t.label}
                      onClick={() => setViewState({ templateId: t.id })}
                      className="flex h-10 w-10 cursor-pointer items-center justify-center transition-colors"
                      style={{
                        borderRadius: 'var(--fm-radius-control)',
                        backgroundColor: active ? 'var(--fm-subtle)' : 'transparent',
                        color: active ? 'var(--fm-fg)' : 'var(--fm-fg-muted)',
                        border: active
                          ? '1px solid var(--fm-border-strong)'
                          : '1px solid transparent',
                      }}
                    >
                      <FmIcon icon={t.icon} config={config} />
                    </button>
                  </FmTooltip>
                );
              })}
            </aside>
          )}

          {/* Main Content */}
          <div className="@container min-w-0 flex-1">
            {(shell === 'sidebar' || shell === 'rail') && (
              <div
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 @3xl:hidden"
                style={{
                  backgroundColor: 'var(--fm-surface)',
                  borderBottom: '1px solid var(--fm-border)',
                }}
              >
                {topPills}
              </div>
            )}

            <div
              className={shell === 'centered' ? 'mx-auto max-w-4xl' : ''}
              style={{ padding: 'var(--fm-page-padding)' }}
            >
              {renderTemplateContent()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
