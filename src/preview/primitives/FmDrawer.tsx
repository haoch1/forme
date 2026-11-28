import type { ReactNode } from 'react';
import { Dialog } from 'radix-ui';
import { X } from 'lucide-react';
import type { ColorMode, FormeConfig } from '@/core';
import { usePreviewPortal } from './PreviewPortalContext';
import { getFocusRingClass, getModalBackdropStyle } from './fmStyles';

export interface FmDrawerProps {
  config: FormeConfig;
  mode?: ColorMode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  side?: 'right' | 'left';
  footer?: ReactNode;
  children: ReactNode;
  widthPx?: number;
}

export function FmDrawer({
  config,
  mode = 'light',
  open,
  onOpenChange,
  title,
  description = '侧边抽屉面板',
  side = 'right',
  footer,
  children,
  widthPx = 420,
}: FmDrawerProps) {
  const portalContainer = usePreviewPortal();
  const backdropStyle = getModalBackdropStyle(config, mode);
  const closeOnOutside = config.components.modalCloseOnBackdrop;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal container={portalContainer ?? undefined}>
        <Dialog.Overlay className="fixed inset-0 z-50" style={backdropStyle} />
        <Dialog.Content
          onPointerDownOutside={(e) => {
            if (!closeOnOutside) e.preventDefault();
          }}
          onInteractOutside={(e) => {
            if (!closeOnOutside) e.preventDefault();
          }}
          className={`fixed top-0 bottom-0 z-50 flex w-full flex-col outline-none ${
            side === 'right' ? 'right-0' : 'left-0'
          }`}
          style={{
            maxWidth: `${widthPx}px`,
            backgroundColor: 'var(--fm-elevated)',
            color: 'var(--fm-fg)',
            borderLeft:
              side === 'right'
                ? 'max(1px, var(--fm-border-width)) solid var(--fm-border-strong)'
                : undefined,
            borderRight:
              side === 'left'
                ? 'max(1px, var(--fm-border-width)) solid var(--fm-border-strong)'
                : undefined,
            boxShadow: 'var(--fm-shadow-lg)',
            fontFamily: 'var(--fm-font-sans)',
          }}
        >
          <div
            className="flex items-start justify-between gap-3 px-5 py-4"
            style={{
              borderBottomWidth: 'max(1px, var(--fm-border-width))',
              borderBottomStyle: 'solid',
              borderBottomColor: 'var(--fm-border)',
            }}
          >
            <div>
              <Dialog.Title
                className="m-0"
                style={{
                  fontSize: 'var(--fm-text-lg)',
                  fontWeight: 'var(--fm-heading-weight)',
                  color: 'var(--fm-fg)',
                }}
              >
                {title}
              </Dialog.Title>
              <Dialog.Description
                className="mt-1 mb-0"
                style={{
                  fontSize: 'var(--fm-text-xs)',
                  color: 'var(--fm-fg-muted)',
                }}
              >
                {description}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="关闭抽屉"
                className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center ${getFocusRingClass(config)}`}
                style={{
                  backgroundColor: 'var(--fm-subtle)',
                  color: 'var(--fm-fg-muted)',
                  borderRadius: 'var(--fm-radius-control)',
                }}
              >
                <X size={15} strokeWidth={config.iconMotion.iconStroke} />
              </button>
            </Dialog.Close>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

          {footer && (
            <div
              className="flex items-center justify-end gap-2 px-5 py-3.5"
              style={{
                borderTopWidth: 'max(1px, var(--fm-border-width))',
                borderTopStyle: 'solid',
                borderTopColor: 'var(--fm-border)',
                backgroundColor: 'var(--fm-surface)',
              }}
            >
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
