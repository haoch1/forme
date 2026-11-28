import type { ReactNode } from 'react';
import { FolderOpen } from 'lucide-react';
import type { FormeConfig } from '@/core';
import { FmButton } from './FmButton';
import { FmIcon } from './FmIcon';

export interface FmEmptyStateProps {
  config: FormeConfig;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  extra?: ReactNode;
}

export function FmEmptyState({
  config,
  title = '暂无匹配数据',
  description = '尝试调整筛选条件，或创建一条全新的设计系统记录。',
  actionLabel = '新建项目',
  onAction,
  extra,
}: FmEmptyStateProps) {
  const styleMode = config.components.emptyStateStyle;

  return (
    <div
      className="flex flex-col items-center justify-center px-6 py-8 text-center"
      style={{
        backgroundColor:
          styleMode === 'action-card' ? 'var(--fm-subtle)' : 'transparent',
        borderWidth:
          styleMode === 'action-card'
            ? 'max(1px, var(--fm-border-width))'
            : 0,
        borderStyle: styleMode === 'action-card' ? 'dashed' : undefined,
        borderColor:
          styleMode === 'action-card' ? 'var(--fm-border-strong)' : undefined,
        borderRadius: 'var(--fm-radius-card)',
      }}
    >
      {styleMode === 'illustrated' && (
        <svg
          width="88"
          height="64"
          viewBox="0 0 88 64"
          fill="none"
          className="mb-3"
          aria-hidden="true"
        >
          <rect
            x="12"
            y="10"
            width="64"
            height="44"
            rx="10"
            fill="var(--fm-subtle)"
            stroke="var(--fm-border-strong)"
            strokeWidth="1.5"
          />
          <rect
            x="22"
            y="20"
            width="28"
            height="6"
            rx="3"
            fill="var(--fm-primary-soft)"
          />
          <rect
            x="22"
            y="31"
            width="44"
            height="5"
            rx="2.5"
            fill="var(--fm-border)"
          />
          <rect
            x="22"
            y="40"
            width="32"
            height="5"
            rx="2.5"
            fill="var(--fm-border)"
          />
          <circle cx="65" cy="18" r="7" fill="var(--fm-primary)" />
          <path
            d="M62 18L64.2 20.2L68.5 16"
            stroke="var(--fm-primary-fg)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {styleMode === 'action-card' && (
        <div
          className="mb-3 flex h-11 w-11 items-center justify-center"
          style={{
            backgroundColor: 'var(--fm-primary-soft)',
            color: 'var(--fm-primary-soft-fg)',
            borderRadius: 'var(--fm-radius-control)',
          }}
        >
          <FmIcon icon={FolderOpen} config={config} sizeOffset={4} />
        </div>
      )}

      <div
        className="font-semibold"
        style={{
          fontSize: 'var(--fm-text-base)',
          color: 'var(--fm-fg)',
        }}
      >
        {title}
      </div>
      <p
        className="mt-1 mb-0 max-w-sm"
        style={{
          fontSize: 'var(--fm-text-xs)',
          color: 'var(--fm-fg-muted)',
        }}
      >
        {description}
      </p>

      {(onAction || extra) && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {onAction && (
            <FmButton config={config} size="sm" onClick={onAction}>
              {actionLabel}
            </FmButton>
          )}
          {extra}
        </div>
      )}
    </div>
  );
}
