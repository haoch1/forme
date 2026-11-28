import type { CSSProperties } from 'react';
import { clsx } from 'clsx';
import type { FormeConfig } from '@/core';

export interface FmSkeletonProps {
  config: FormeConfig;
  className?: string;
  style?: CSSProperties;
  circle?: boolean;
}

export function FmSkeleton({
  config,
  className,
  style,
  circle = false,
}: FmSkeletonProps) {
  const modeClass =
    config.iconMotion.skeletonStyle === 'shimmer'
      ? 'fm-skeleton-shimmer'
      : config.iconMotion.skeletonStyle === 'pulse'
        ? 'fm-skeleton-pulse'
        : '';

  return (
    <div
      aria-hidden="true"
      className={clsx(modeClass, className)}
      style={{
        backgroundColor:
          config.iconMotion.skeletonStyle === 'static'
            ? 'var(--fm-subtle)'
            : undefined,
        borderRadius: circle
          ? 'var(--fm-radius-pill)'
          : 'var(--fm-radius-control)',
        ...style,
      }}
    />
  );
}
