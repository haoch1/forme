import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import { clsx } from 'clsx';
import { AlertCircle } from 'lucide-react';
import type { FormeConfig } from '@/core';
import { getControlSurfaceStyle, getFocusRingClass } from './fmStyles';

export interface FmInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  config: FormeConfig;
  controlSize?: 'sm' | 'md' | 'lg';
  hasError?: boolean;
  prefixNode?: ReactNode;
  suffixNode?: ReactNode;
}

export const FmInput = forwardRef<HTMLInputElement, FmInputProps>(
  function FmInput(
    {
      config,
      controlSize = 'md',
      hasError = false,
      prefixNode,
      suffixNode,
      className,
      style,
      disabled,
      ...rest
    },
    ref,
  ) {
    const heightVar =
      controlSize === 'sm'
        ? 'var(--fm-control-sm)'
        : controlSize === 'lg'
          ? 'var(--fm-control-lg)'
          : 'var(--fm-control-md)';

    const surfaceStyle = getControlSurfaceStyle(config, hasError);

    return (
      <div
        className={clsx(
          'relative flex w-full items-center gap-2 px-3 transition-colors',
          disabled && 'cursor-not-allowed opacity-55',
          className,
        )}
        style={{
          height: heightVar,
          ...surfaceStyle,
          ...style,
        }}
      >
        {prefixNode && (
          <span
            className="flex shrink-0 items-center"
            style={{ color: 'var(--fm-fg-subtle)' }}
          >
            {prefixNode}
          </span>
        )}
        <input
          ref={ref}
          disabled={disabled}
          className={clsx(
            'h-full w-full min-w-0 bg-transparent outline-none placeholder:text-(--fm-fg-subtle)',
            getFocusRingClass(config),
          )}
          style={{
            fontSize: 'var(--fm-text-sm)',
            color: 'var(--fm-fg)',
            borderRadius:
              config.components.inputVariant === 'underlined'
                ? 0
                : 'calc(var(--fm-radius-control) - 2px)',
          }}
          {...rest}
        />
        {suffixNode && (
          <span
            className="flex shrink-0 items-center"
            style={{ color: 'var(--fm-fg-subtle)' }}
          >
            {suffixNode}
          </span>
        )}
      </div>
    );
  },
);

export interface FmTextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  config: FormeConfig;
  hasError?: boolean;
}

export const FmTextarea = forwardRef<HTMLTextAreaElement, FmTextareaProps>(
  function FmTextarea(
    { config, hasError = false, className, style, ...rest },
    ref,
  ) {
    const surfaceStyle = getControlSurfaceStyle(config, hasError);
    return (
      <textarea
        ref={ref}
        className={clsx(
          'w-full px-3 py-2 outline-none placeholder:text-(--fm-fg-subtle)',
          getFocusRingClass(config),
          className,
        )}
        style={{
          fontSize: 'var(--fm-text-sm)',
          lineHeight: 'var(--fm-leading-body)',
          ...surfaceStyle,
          ...style,
        }}
        {...rest}
      />
    );
  },
);

export interface FmFieldProps {
  config: FormeConfig;
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}

export function FmField({
  config,
  label,
  htmlFor,
  required = false,
  hint,
  error,
  children,
  className,
}: FmFieldProps) {
  const isLeft = config.components.labelPlacement === 'left';
  const indicator = config.components.requiredIndicator;
  const errorPlacement = config.components.errorPlacement;

  const renderIndicator = () => {
    if (indicator === 'asterisk') {
      return required ? (
        <span style={{ color: 'var(--fm-danger)' }} aria-hidden="true">
          *
        </span>
      ) : null;
    }
    if (indicator === 'dot') {
      return required ? (
        <span
          className="inline-block h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: 'var(--fm-primary)' }}
          aria-hidden="true"
        />
      ) : null;
    }
    return (
      <span
        className="rounded px-1.5 py-0.5 text-[10px] font-medium"
        style={{
          backgroundColor: required
            ? 'var(--fm-primary-soft)'
            : 'var(--fm-subtle)',
          color: required ? 'var(--fm-primary-soft-fg)' : 'var(--fm-fg-muted)',
        }}
      >
        {required ? '必填' : '可选'}
      </span>
    );
  };

  return (
    <div
      className={clsx(
        isLeft
          ? 'grid grid-cols-1 items-start gap-2 sm:grid-cols-[112px_1fr] sm:gap-3'
          : 'flex flex-col gap-1.5',
        className,
      )}
    >
      <label
        htmlFor={htmlFor}
        className={clsx(
          'inline-flex items-center gap-1.5 font-medium',
          isLeft && 'sm:justify-end sm:pt-2 sm:text-right',
        )}
        style={{
          fontSize: 'var(--fm-text-xs)',
          color: 'var(--fm-fg)',
        }}
      >
        <span>{label}</span>
        {renderIndicator()}
      </label>

      <div className="relative min-w-0 flex-1">
        {children}
        {error && errorPlacement === 'inline' && (
          <p
            className="mt-1 mb-0 flex items-center gap-1"
            style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-danger)' }}
          >
            <AlertCircle size={12} />
            <span>{error}</span>
          </p>
        )}
        {error && errorPlacement === 'tooltip' && (
          <div
            className="mt-1 inline-flex items-center gap-1 px-2 py-0.5"
            style={{
              backgroundColor: 'var(--fm-danger)',
              color: 'var(--fm-danger-fg)',
              fontSize: 'var(--fm-text-xs)',
              borderRadius: 'var(--fm-radius-badge)',
              boxShadow: 'var(--fm-shadow-sm)',
            }}
          >
            <AlertCircle size={12} />
            <span>{error}</span>
          </div>
        )}
        {!error && hint && (
          <p
            className="mt-1 mb-0"
            style={{
              fontSize: 'var(--fm-text-xs)',
              color: 'var(--fm-fg-muted)',
            }}
          >
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}
