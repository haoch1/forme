import type { ReactNode } from 'react';
import { Tabs } from 'radix-ui';
import { clsx } from 'clsx';
import type { FormeConfig } from '@/core';
import { getFocusRingClass } from './fmStyles';

export interface FmTabItem {
  value: string;
  label: string;
  badge?: string | number;
  icon?: ReactNode;
  content?: ReactNode;
}

export interface FmTabsProps {
  config: FormeConfig;
  items: readonly FmTabItem[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
}

export function FmTabs({
  config,
  items,
  value,
  onValueChange,
  className,
}: FmTabsProps) {
  const tabStyle = config.components.tabStyle;

  const listStyle: React.CSSProperties =
    tabStyle === 'underline'
      ? {
          borderBottomWidth: 'max(1px, var(--fm-border-width))',
          borderBottomStyle: 'solid',
          borderBottomColor: 'var(--fm-border)',
          gap: '4px',
        }
      : tabStyle === 'pill'
        ? {
            backgroundColor: 'var(--fm-subtle)',
            padding: '4px',
            borderRadius: 'var(--fm-radius-control)',
            gap: '4px',
          }
        : tabStyle === 'card'
          ? {
              borderBottomWidth: 'max(1px, var(--fm-border-width))',
              borderBottomStyle: 'solid',
              borderBottomColor: 'var(--fm-border)',
              gap: '4px',
            }
          : {
              gap: '4px',
            };

  return (
    <Tabs.Root
      value={value}
      onValueChange={onValueChange}
      className={clsx('w-full', className)}
    >
      <Tabs.List className="flex flex-wrap items-center" style={listStyle}>
        {items.map((item) => {
          const active = item.value === value;
          let triggerStyle: React.CSSProperties;

          if (tabStyle === 'underline') {
            triggerStyle = {
              color: active ? 'var(--fm-primary)' : 'var(--fm-fg-muted)',
              borderBottom: active
                ? '2px solid var(--fm-primary)'
                : '2px solid transparent',
              marginBottom: '-1px',
              padding: '8px 12px',
              borderRadius: 0,
            };
          } else if (tabStyle === 'pill') {
            triggerStyle = {
              backgroundColor: active ? 'var(--fm-surface)' : 'transparent',
              color: active ? 'var(--fm-fg)' : 'var(--fm-fg-muted)',
              boxShadow: active ? 'var(--fm-shadow-sm)' : 'none',
              borderRadius: 'calc(var(--fm-radius-control) - 2px)',
              padding: '6px 12px',
            };
          } else if (tabStyle === 'card') {
            triggerStyle = {
              backgroundColor: active ? 'var(--fm-surface)' : 'var(--fm-subtle)',
              color: active ? 'var(--fm-fg)' : 'var(--fm-fg-muted)',
              borderWidth: 'max(1px, var(--fm-border-width))',
              borderStyle: 'solid',
              borderColor: active ? 'var(--fm-border)' : 'transparent',
              borderBottomColor: active ? 'var(--fm-surface)' : 'transparent',
              borderTopLeftRadius: 'var(--fm-radius-control)',
              borderTopRightRadius: 'var(--fm-radius-control)',
              marginBottom: '-1px',
              padding: '7px 12px',
            };
          } else {
            triggerStyle = {
              backgroundColor: active ? 'var(--fm-primary-soft)' : 'transparent',
              color: active ? 'var(--fm-primary-soft-fg)' : 'var(--fm-fg-muted)',
              borderRadius: 'var(--fm-radius-control)',
              padding: '6px 12px',
            };
          }

          return (
            <Tabs.Trigger
              key={item.value}
              value={item.value}
              className={clsx(
                'inline-flex cursor-pointer items-center gap-1.5 font-medium whitespace-nowrap transition-all',
                getFocusRingClass(config),
              )}
              style={{
                fontSize: 'var(--fm-text-xs)',
                transitionDuration: 'var(--fm-duration-fast)',
                ...triggerStyle,
              }}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className="rounded-full px-1.5 py-0.5 text-[10px]"
                  style={{
                    backgroundColor: active
                      ? 'var(--fm-primary-soft)'
                      : 'var(--fm-subtle)',
                    color: active
                      ? 'var(--fm-primary-soft-fg)'
                      : 'var(--fm-fg-muted)',
                  }}
                >
                  {item.badge}
                </span>
              )}
            </Tabs.Trigger>
          );
        })}
      </Tabs.List>

      {items.map(
        (item) =>
          item.content !== undefined && (
            <Tabs.Content key={item.value} value={item.value} className="pt-3">
              {item.content}
            </Tabs.Content>
          ),
      )}
    </Tabs.Root>
  );
}
