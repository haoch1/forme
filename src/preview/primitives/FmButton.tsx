import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Loader2 } from 'lucide-react';
import type { FormeConfig } from '@/core';
import { getFocusRingClass, getInteractiveMotionClass } from './fmStyles';

export type FmButtonVariant =
  | 'auto'
  | 'solid'
  | 'soft'
  | 'gradient'
  | 'outline'
  | 'ghost'
  | 'shadowed'
  | 'danger';

export interface FmButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  config: FormeConfig;
  variant?: FmButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  iconOnly?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const FmButton = forwardRef<HTMLButtonElement, FmButtonProps>(
  function FmButton(
    {
      config,
      variant = 'auto',
      size = 'md',
      loading = false,
      iconOnly = false,
      leftIcon,
      rightIcon,
      disabled,
      className,
      style,
      children,
      type = 'button',
      ...rest
    },
    ref,
  ) {
    const resolvedVariant =
      variant === 'auto' ? config.components.buttonVariant : variant;

    const heightVar =
      size === 'sm'
        ? 'var(--fm-control-sm)'
        : size === 'lg'
          ? 'var(--fm-control-lg)'
          : 'var(--fm-control-md)';

    const paddingX = iconOnly
      ? 0
      : size === 'sm'
        ? '10px'
        : size === 'lg'
          ? '18px'
          : '14px';

    let variantStyle: React.CSSProperties;
    switch (resolvedVariant) {
      case 'soft':
        variantStyle = {
          backgroundColor: 'var(--fm-primary-soft)',
          color: 'var(--fm-primary-soft-fg)',
          borderColor: 'color-mix(in srgb, var(--fm-primary) 22%, transparent)',
          borderWidth: 'var(--fm-border-width)',
          borderStyle: 'solid',
        };
        break;
      case 'gradient':
        variantStyle = {
          background:
            'linear-gradient(135deg, var(--fm-primary) 0%, var(--fm-secondary) 100%)',
          color: 'var(--fm-primary-fg)',
          borderColor: 'transparent',
          borderWidth: 'var(--fm-border-width)',
          borderStyle: 'solid',
          boxShadow: 'var(--fm-shadow-sm)',
        };
        break;
      case 'outline':
        variantStyle = {
          backgroundColor: 'var(--fm-surface)',
          color: 'var(--fm-fg)',
          borderColor: 'var(--fm-border-strong)',
          borderWidth: 'max(1px, var(--fm-border-width))',
          borderStyle: 'solid',
        };
        break;
      case 'ghost':
        variantStyle = {
          backgroundColor: 'transparent',
          color: 'var(--fm-fg)',
          borderColor: 'transparent',
          borderWidth: 'var(--fm-border-width)',
          borderStyle: 'solid',
        };
        break;
      case 'shadowed':
        variantStyle = {
          backgroundColor: 'var(--fm-primary)',
          color: 'var(--fm-primary-fg)',
          borderColor: 'var(--fm-primary)',
          borderWidth: 'var(--fm-border-width)',
          borderStyle: 'solid',
          boxShadow: 'var(--fm-shadow-md)',
        };
        break;
      case 'danger':
        variantStyle = {
          backgroundColor: 'var(--fm-danger)',
          color: 'var(--fm-danger-fg)',
          borderColor: 'var(--fm-danger)',
          borderWidth: 'var(--fm-border-width)',
          borderStyle: 'solid',
        };
        break;
      default:
        variantStyle = {
          backgroundColor: 'var(--fm-primary)',
          color: 'var(--fm-primary-fg)',
          borderColor: 'var(--fm-primary)',
          borderWidth: 'var(--fm-border-width)',
          borderStyle: 'solid',
          boxShadow:
            config.surface.paradigm === 'brutalist'
              ? 'var(--fm-shadow-sm)'
              : undefined,
        };
        break;
    }

    const isDisabled = Boolean(disabled || loading);

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={clsx(
          'inline-flex shrink-0 items-center justify-center gap-1.5 font-medium whitespace-nowrap select-none',
          getFocusRingClass(config),
          !isDisabled && getInteractiveMotionClass(config),
          isDisabled ? 'cursor-not-allowed opacity-55' : 'cursor-pointer',
          className,
        )}
        style={{
          height: heightVar,
          width: iconOnly ? heightVar : undefined,
          paddingLeft: paddingX,
          paddingRight: paddingX,
          borderRadius: 'var(--fm-radius-control)',
          fontSize:
            size === 'sm'
              ? 'var(--fm-text-xs)'
              : size === 'lg'
                ? 'var(--fm-text-base)'
                : 'var(--fm-text-sm)',
          transition:
            'transform var(--fm-duration-fast) var(--fm-ease), background-color var(--fm-duration-fast) var(--fm-ease), box-shadow var(--fm-duration-fast) var(--fm-ease), border-color var(--fm-duration-fast) var(--fm-ease)',
          ...variantStyle,
          ...style,
        }}
        {...rest}
      >
        {loading ? (
          <Loader2
            size={Math.max(13, config.iconMotion.iconSize - 1)}
            strokeWidth={config.iconMotion.iconStroke}
            className="fm-spin shrink-0"
          />
        ) : (
          leftIcon
        )}
        {children}
        {!loading && rightIcon}
      </button>
    );
  },
);
