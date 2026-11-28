import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';
import type { FormeConfig } from '@/core';
import {
  PreviewToastContext,
  type PreviewToastItem,
  type PreviewToastOptions,
  type PreviewToastVariant,
} from './previewToastContext';

// eslint-disable-next-line react-refresh/only-export-components
export { usePreviewToast } from './previewToastContext';
export type {
  PreviewToastContextValue,
  PreviewToastItem,
  PreviewToastOptions,
  PreviewToastVariant,
} from './previewToastContext';

interface PreviewToastProviderProps {
  config: FormeConfig;
  children: React.ReactNode;
}

function getVariantStyle(
  variant: PreviewToastVariant,
  toastStyle: FormeConfig['components']['toastStyle'],
): React.CSSProperties {
  const tokenPrefix =
    variant === 'success'
      ? 'success'
      : variant === 'warning'
        ? 'warning'
        : variant === 'danger'
          ? 'danger'
          : 'info';

  if (toastStyle === 'rich') {
    return {
      backgroundColor: `var(--fm-${tokenPrefix}-soft)`,
      color: `var(--fm-${tokenPrefix}-soft-fg)`,
      borderColor: `var(--fm-${tokenPrefix}-border)`,
      borderWidth: 'var(--fm-border-width)',
      borderStyle: 'solid',
    };
  }

  if (toastStyle === 'accent-bar') {
    return {
      backgroundColor: 'var(--fm-elevated)',
      color: 'var(--fm-fg)',
      borderColor: 'var(--fm-border)',
      borderWidth: 'var(--fm-border-width)',
      borderStyle: 'solid',
      borderLeftWidth: '4px',
      borderLeftColor: `var(--fm-${tokenPrefix})`,
    };
  }

  return {
    backgroundColor: 'var(--fm-elevated)',
    color: 'var(--fm-fg)',
    borderColor: 'var(--fm-border-strong)',
    borderWidth: 'var(--fm-border-width)',
    borderStyle: 'solid',
  };
}

function ToastIcon({
  variant,
  strokeWidth,
}: {
  variant: PreviewToastVariant;
  strokeWidth: number;
}) {
  const color = `var(--fm-${variant})`;
  const props = {
    size: 16,
    strokeWidth,
    style: { color, flexShrink: 0, marginTop: 2 },
  };
  switch (variant) {
    case 'success':
      return <CheckCircle2 {...props} />;
    case 'warning':
      return <AlertTriangle {...props} />;
    case 'danger':
      return <AlertOctagon {...props} />;
    default:
      return <Info {...props} />;
  }
}

export function PreviewToastProvider({
  config,
  children,
}: PreviewToastProviderProps) {
  const [items, setItems] = useState<PreviewToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());
  const seqRef = useRef(0);

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current.clear();
    setItems([]);
  }, []);

  const toast = useCallback(
    (opts: PreviewToastOptions) => {
      seqRef.current += 1;
      const id = `fm-toast-${seqRef.current}-${Date.now()}`;
      const next: PreviewToastItem = {
        ...opts,
        id,
        variant: opts.variant ?? 'info',
      };
      setItems((prev) => [...prev.slice(-3), next]);
      const timer = window.setTimeout(() => {
        dismiss(id);
      }, 4200);
      timersRef.current.set(id, timer);
    },
    [dismiss],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const contextValue = useMemo(
    () => ({ toast, dismissAll }),
    [toast, dismissAll],
  );

  const pos = config.components.toastPosition;
  const isTop = pos.startsWith('top');
  const isCenter = pos.endsWith('center');

  const stackNode = items.length > 0 && (
    <div
      className={
        isTop
          ? 'pointer-events-none sticky top-3 z-50 h-0 w-full overflow-visible'
          : 'pointer-events-none sticky bottom-3 z-50 h-0 w-full overflow-visible'
      }
      aria-live="polite"
    >
      <div
        className="pointer-events-none flex flex-col gap-2 px-3"
        style={{
          position: 'absolute',
          left: isCenter ? '50%' : undefined,
          right: isCenter ? undefined : 0,
          top: isTop ? 0 : undefined,
          bottom: isTop ? undefined : 0,
          transform: isCenter ? 'translateX(-50%)' : undefined,
          width: 'min(360px, calc(100% - 16px))',
          flexDirection: isTop ? 'column' : 'column-reverse',
        }}
      >
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className="pointer-events-auto flex items-start gap-2.5 px-3.5 py-2.5"
            style={{
              ...getVariantStyle(item.variant, config.components.toastStyle),
              borderRadius: 'var(--fm-radius-card)',
              boxShadow: 'var(--fm-shadow-lg)',
              transition:
                'transform var(--fm-duration-fast) var(--fm-ease), opacity var(--fm-duration-fast) var(--fm-ease)',
            }}
          >
            <ToastIcon
              variant={item.variant}
              strokeWidth={config.iconMotion.iconStroke}
            />
            <div className="min-w-0 flex-1">
              <div
                className="font-medium"
                style={{ fontSize: 'var(--fm-text-sm)' }}
              >
                {item.title}
              </div>
              {item.description && (
                <div
                  className="mt-0.5 opacity-85"
                  style={{ fontSize: 'var(--fm-text-xs)' }}
                >
                  {item.description}
                </div>
              )}
              {item.actionLabel && (
                <button
                  type="button"
                  onClick={() => {
                    item.onAction?.();
                    dismiss(item.id);
                  }}
                  className="mt-1.5 inline-flex cursor-pointer items-center font-medium underline underline-offset-2"
                  style={{
                    fontSize: 'var(--fm-text-xs)',
                    color: `var(--fm-${item.variant === 'info' ? 'primary' : item.variant})`,
                  }}
                >
                  {item.actionLabel}
                </button>
              )}
            </div>
            <button
              type="button"
              aria-label="关闭通知"
              onClick={() => dismiss(item.id)}
              className="cursor-pointer rounded p-0.5 opacity-65 transition-opacity hover:opacity-100"
            >
              <X size={14} strokeWidth={config.iconMotion.iconStroke} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <PreviewToastContext.Provider value={contextValue}>
      <div className="relative min-h-full w-full">
        {isTop && stackNode}
        {children}
        {!isTop && stackNode}
      </div>
    </PreviewToastContext.Provider>
  );
}
