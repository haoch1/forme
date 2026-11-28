import type { ReactNode } from 'react';
import { Dialog } from 'radix-ui';
import { X } from 'lucide-react';
import type { ColorMode, FormeConfig } from '@/core';
import { usePreviewPortal } from './PreviewPortalContext';
import { getFocusRingClass, getModalBackdropStyle } from './fmStyles';

export interface FmDialogProps {
  config: FormeConfig;
  mode?: ColorMode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  hideDescription?: boolean;
  trigger?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  maxWidthPx?: number;
}

export function FmDialog({
  config,
  mode = 'light',
  open,
  onOpenChange,
  title,
  description = '弹窗操作面板',
  hideDescription = false,
  trigger,
  footer,
  children,
  maxWidthPx = 480,
}: FmDialogProps) {
  const portalContainer = usePreviewPortal();
  const backdropStyle = getModalBackdropStyle(config, mode);
  const closeOnOutside = config.components.modalCloseOnBackdrop;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <Dialog.Portal container={portalContainer ?? undefined}>
        <Dialog.Overlay
          className="fixed inset-0 z-50"
          style={backdropStyle}
        />
        <Dialog.Content
          onPointerDownOutside={(e) => {
            if (!closeOnOutside) e.preventDefault();
          }}
          onInteractOutside={(e) => {
            if (!closeOnOutside) e.preventDefault();
          }}
          className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-32px)] -translate-x-1/2 -translate-y-1/2 outline-none"
          style={{
            maxWidth: `${maxWidthPx}px`,
            backgroundColor: 'var(--fm-elevated)',
            color: 'var(--fm-fg)',
            borderColor: 'var(--fm-border-strong)',
            borderWidth: 'max(1px, var(--fm-border-width))',
            borderStyle: 'solid',
            borderRadius: 'var(--fm-radius-card)',
            boxShadow: 'var(--fm-shadow-lg)',
            padding: 'var(--fm-card-padding)',
            fontFamily: 'var(--fm-font-sans)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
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
                className={hideDescription ? 'sr-only' : 'mt-1 mb-0'}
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
                aria-label="关闭对话框"
                className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md ${getFocusRingClass(config)}`}
                style={{
                  color: 'var(--fm-fg-muted)',
                  backgroundColor: 'var(--fm-subtle)',
                  borderRadius: 'var(--fm-radius-control)',
                }}
              >
                <X size={15} strokeWidth={config.iconMotion.iconStroke} />
              </button>
            </Dialog.Close>
          </div>

          <div className="mt-4">{children}</div>

          {footer && (
            <div
              className="mt-5 flex flex-wrap items-center justify-end gap-2 pt-3"
              style={{
                borderTopWidth: 'max(1px, var(--fm-border-width))',
                borderTopStyle: 'solid',
                borderTopColor: 'var(--fm-border)',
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
