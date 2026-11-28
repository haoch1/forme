import type { CSSProperties } from 'react';
import type {
  ColorMode,
  FormeConfig,
  ResolvedDesignSystem,
  ResolvedModePalette,
} from '@/core';

export function getModePalette(
  resolved: ResolvedDesignSystem,
  mode: ColorMode,
): ResolvedModePalette {
  return mode === 'dark' ? resolved.dark : resolved.light;
}

export function getNumericClass(config: FormeConfig): string {
  return config.typography.tabularNums ? 'fm-tabular' : '';
}

export function getCjkClass(config: FormeConfig): string {
  return config.typography.cjkOpticalSpacing ? 'fm-cjk-text' : '';
}

export function getFocusRingClass(config: FormeConfig): string {
  switch (config.surface.focusRing) {
    case 'glow':
      return 'fm-focus focus-visible:outline-none focus-visible:[box-shadow:var(--fm-focus-shadow)]';
    case 'double':
      return 'fm-focus focus-visible:outline-none focus-visible:[box-shadow:0_0_0_2px_var(--fm-surface),0_0_0_4px_var(--fm-focus-ring)]';
    default:
      return 'fm-focus focus-visible:outline-none focus-visible:[box-shadow:var(--fm-focus-shadow)]';
  }
}

export function getInteractiveMotionClass(config: FormeConfig): string {
  if (config.iconMotion.motionProfile === 'none') return '';
  if (config.iconMotion.activeScale || config.iconMotion.hoverLift) {
    return 'fm-interactive';
  }
  return '';
}

export function getModalBackdropStyle(
  config: FormeConfig,
  mode: ColorMode,
): CSSProperties {
  switch (config.components.modalBackdrop) {
    case 'blurred':
      return {
        backgroundColor:
          mode === 'dark' ? 'rgba(2, 6, 23, 0.56)' : 'rgba(15, 23, 42, 0.34)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      };
    case 'light':
      return {
        backgroundColor:
          mode === 'dark'
            ? 'rgba(15, 23, 42, 0.28)'
            : 'rgba(255, 255, 255, 0.55)',
        backdropFilter: 'blur(2px)',
        WebkitBackdropFilter: 'blur(2px)',
      };
    default:
      return {
        backgroundColor:
          mode === 'dark' ? 'rgba(0, 0, 0, 0.68)' : 'rgba(15, 23, 42, 0.48)',
      };
  }
}

export function getControlSurfaceStyle(
  config: FormeConfig,
  hasError?: boolean,
): CSSProperties {
  const variant = config.components.inputVariant;
  const borderColor = hasError ? 'var(--fm-danger)' : 'var(--fm-border-strong)';

  if (variant === 'underlined') {
    return {
      backgroundColor: 'transparent',
      color: 'var(--fm-fg)',
      borderWidth: 0,
      borderBottomWidth: 'max(1.5px, var(--fm-border-width))',
      borderStyle: 'solid',
      borderBottomColor: borderColor,
      borderRadius: 0,
      paddingLeft: '2px',
      paddingRight: '2px',
    };
  }

  if (variant === 'filled') {
    return {
      backgroundColor: 'var(--fm-subtle)',
      color: 'var(--fm-fg)',
      borderWidth: hasError ? 'max(1px, var(--fm-border-width))' : 'var(--fm-border-width)',
      borderStyle: 'solid',
      borderColor: hasError ? 'var(--fm-danger)' : 'transparent',
      borderRadius: 'var(--fm-radius-control)',
    };
  }

  return {
    backgroundColor: 'var(--fm-surface)',
    color: 'var(--fm-fg)',
    borderWidth: 'max(1px, var(--fm-border-width))',
    borderStyle: 'solid',
    borderColor,
    borderRadius: 'var(--fm-radius-control)',
  };
}

export function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => false);
  }
  return Promise.resolve(false);
}
