import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { X } from 'lucide-react';

export type FmBadgeTone =
  | 'primary'
  | 'secondary'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

export type FmBadgeVariant = 'soft' | 'solid' | 'outline';

export interface FmBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: FmBadgeTone;
  variant?: FmBadgeVariant;
  onRemove?: () => void;
}

export function FmBadge({
  tone = 'primary',
  variant = 'soft',
  onRemove,
  className,
  style,
  children,
  ...rest
}: FmBadgeProps) {
  let colorStyle: React.CSSProperties;

  if (tone === 'neutral') {
    colorStyle =
      variant === 'solid'
        ? {
            backgroundColor: 'var(--fm-fg)',
            color: 'var(--fm-canvas)',
            borderColor: 'var(--fm-fg)',
          }
        : variant === 'outline'
          ? {
              backgroundColor: 'transparent',
              color: 'var(--fm-fg-muted)',
              borderColor: 'var(--fm-border-strong)',
            }
          : {
              backgroundColor: 'var(--fm-subtle)',
              color: 'var(--fm-fg-muted)',
              borderColor: 'var(--fm-border)',
            };
  } else if (tone === 'primary' || tone === 'secondary') {
    colorStyle =
      variant === 'solid'
        ? {
            backgroundColor: `var(--fm-${tone})`,
            color: `var(--fm-${tone}-fg)`,
            borderColor: `var(--fm-${tone})`,
          }
        : variant === 'outline'
          ? {
              backgroundColor: 'transparent',
              color: `var(--fm-${tone}-soft-fg)`,
              borderColor: `var(--fm-${tone})`,
            }
          : {
              backgroundColor: `var(--fm-${tone}-soft)`,
              color: `var(--fm-${tone}-soft-fg)`,
              borderColor: `color-mix(in srgb, var(--fm-${tone}) 24%, transparent)`,
            };
  } else {
    colorStyle =
      variant === 'solid'
        ? {
            backgroundColor: `var(--fm-${tone})`,
            color: `var(--fm-${tone}-fg)`,
            borderColor: `var(--fm-${tone})`,
          }
        : variant === 'outline'
          ? {
              backgroundColor: 'transparent',
              color: `var(--fm-${tone}-soft-fg)`,
              borderColor: `var(--fm-${tone}-border)`,
            }
          : {
              backgroundColor: `var(--fm-${tone}-soft)`,
              color: `var(--fm-${tone}-soft-fg)`,
              borderColor: `var(--fm-${tone}-border)`,
            };
  }

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 px-2 py-0.5 font-medium whitespace-nowrap',
        className,
      )}
      style={{
        fontSize: 'var(--fm-text-xs)',
        lineHeight: 1.35,
        borderRadius: 'var(--fm-radius-badge)',
        borderWidth: 'max(1px, var(--fm-border-width))',
        borderStyle: 'solid',
        ...colorStyle,
        ...style,
      }}
      {...rest}
    >
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="移除标签"
          className="ml-0.5 inline-flex cursor-pointer items-center justify-center rounded-full opacity-70 hover:opacity-100"
        >
          <X size={11} />
        </button>
      )}
    </span>
  );
}
