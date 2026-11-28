import { Switch } from 'radix-ui';
import type { FormeConfig } from '@/core';
import { getFocusRingClass } from './fmStyles';

export interface FmSwitchProps {
  config: FormeConfig;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
  'aria-label'?: string;
}

export function FmSwitch({
  config,
  checked,
  onCheckedChange,
  disabled = false,
  id,
  'aria-label': ariaLabel,
}: FmSwitchProps) {
  return (
    <Switch.Root
      id={id}
      aria-label={ariaLabel}
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      className={`relative inline-flex h-5.5 w-10 shrink-0 items-center transition-colors ${
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
      } ${getFocusRingClass(config)}`}
      style={{
        borderRadius:
          config.surface.radius === 'none' ? '0px' : 'var(--fm-radius-pill)',
        backgroundColor: checked ? 'var(--fm-primary)' : 'var(--fm-border-strong)',
        borderWidth: 'var(--fm-border-width)',
        borderStyle: 'solid',
        borderColor: checked ? 'var(--fm-primary)' : 'var(--fm-border-strong)',
        transitionDuration: 'var(--fm-duration-fast)',
      }}
    >
      <Switch.Thumb
        className="block h-4 w-4 transition-transform"
        style={{
          borderRadius:
            config.surface.radius === 'none' ? '0px' : 'var(--fm-radius-pill)',
          backgroundColor: 'var(--fm-primary-fg)',
          boxShadow: 'var(--fm-shadow-sm)',
          transform: checked ? 'translateX(20px)' : 'translateX(2px)',
          transitionDuration: 'var(--fm-duration-fast)',
          transitionTimingFunction: 'var(--fm-ease-spring)',
        }}
      />
    </Switch.Root>
  );
}
