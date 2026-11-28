import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { FormeConfig } from '@/core';
import { getInteractiveMotionClass } from './fmStyles';

export interface FmCardProps extends HTMLAttributes<HTMLDivElement> {
  config?: FormeConfig;
  interactive?: boolean;
  noPadding?: boolean;
}

export function FmCard({
  config,
  interactive = false,
  noPadding = false,
  className,
  style,
  children,
  ...rest
}: FmCardProps) {
  return (
    <div
      data-fm-surface=""
      className={clsx(
        'fm-surface-card',
        interactive && config ? getInteractiveMotionClass(config) : undefined,
        className,
      )}
      style={{
        padding: noPadding ? 0 : 'var(--fm-card-padding)',
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export function FmCardHeader({
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx('mb-3 flex items-start justify-between gap-3', className)}
      {...rest}
    />
  );
}

export function FmCardTitle({
  className,
  style,
  ...rest
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={clsx('m-0', className)}
      style={{
        fontSize: 'var(--fm-text-lg)',
        fontWeight: 'var(--fm-heading-weight)',
        letterSpacing: 'var(--fm-heading-tracking)',
        color: 'var(--fm-fg)',
        lineHeight: 1.35,
        ...style,
      }}
      {...rest}
    />
  );
}

export function FmCardDescription({
  className,
  style,
  ...rest
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={clsx('mt-1 mb-0', className)}
      style={{
        fontSize: 'var(--fm-text-xs)',
        color: 'var(--fm-fg-muted)',
        ...style,
      }}
      {...rest}
    />
  );
}
