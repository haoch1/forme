import { Select } from 'radix-ui';
import { Check, ChevronDown } from 'lucide-react';
import type { FormeConfig } from '@/core';
import { usePreviewPortal } from './PreviewPortalContext';
import { getControlSurfaceStyle, getFocusRingClass } from './fmStyles';

export interface FmSelectOption {
  value: string;
  label: string;
  description?: string;
}

export interface FmSelectProps {
  config: FormeConfig;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly FmSelectOption[];
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  'aria-label'?: string;
}

export function FmSelect({
  config,
  value,
  onValueChange,
  options,
  placeholder = '请选择...',
  size = 'md',
  disabled = false,
  'aria-label': ariaLabel,
}: FmSelectProps) {
  const portalContainer = usePreviewPortal();
  const surfaceStyle = getControlSurfaceStyle(config);
  const heightVar =
    size === 'sm'
      ? 'var(--fm-control-sm)'
      : size === 'lg'
        ? 'var(--fm-control-lg)'
        : 'var(--fm-control-md)';

  return (
    <Select.Root value={value} onValueChange={onValueChange} disabled={disabled}>
      <Select.Trigger
        aria-label={ariaLabel}
        className={`inline-flex w-full items-center justify-between gap-2 px-3 outline-none ${
          disabled ? 'cursor-not-allowed opacity-55' : 'cursor-pointer'
        } ${getFocusRingClass(config)}`}
        style={{
          height: heightVar,
          fontSize: 'var(--fm-text-sm)',
          ...surfaceStyle,
        }}
      >
        <Select.Value placeholder={placeholder} />
        <Select.Icon>
          <ChevronDown
            size={14}
            strokeWidth={config.iconMotion.iconStroke}
            style={{ color: 'var(--fm-fg-muted)' }}
          />
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal container={portalContainer ?? undefined}>
        <Select.Content
          position="popper"
          sideOffset={6}
          className="z-50 overflow-hidden p-1"
          style={{
            minWidth: 'var(--radix-select-trigger-width)',
            backgroundColor: 'var(--fm-elevated)',
            color: 'var(--fm-fg)',
            borderWidth: 'max(1px, var(--fm-border-width))',
            borderStyle: 'solid',
            borderColor: 'var(--fm-border-strong)',
            borderRadius: 'var(--fm-radius-card)',
            boxShadow: 'var(--fm-shadow-lg)',
            fontFamily: 'var(--fm-font-sans)',
          }}
        >
          <Select.Viewport className="max-h-60 overflow-y-auto">
            {options.map((opt) => (
              <Select.Item
                key={opt.value}
                value={opt.value}
                className="relative flex cursor-pointer items-center justify-between gap-2 px-2.5 py-1.5 outline-none select-none data-[highlighted]:bg-(--fm-primary-soft) data-[highlighted]:text-(--fm-primary-soft-fg)"
                style={{
                  borderRadius: 'var(--fm-radius-control)',
                  fontSize: 'var(--fm-text-xs)',
                }}
              >
                <div className="min-w-0">
                  <Select.ItemText>{opt.label}</Select.ItemText>
                  {opt.description && (
                    <div
                      className="truncate text-[11px]"
                      style={{ color: 'var(--fm-fg-muted)' }}
                    >
                      {opt.description}
                    </div>
                  )}
                </div>
                <Select.ItemIndicator>
                  <Check
                    size={13}
                    strokeWidth={config.iconMotion.iconStroke}
                    style={{ color: 'var(--fm-primary)' }}
                  />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
