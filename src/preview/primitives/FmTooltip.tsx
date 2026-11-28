import type { ReactNode } from 'react';
import { Tooltip } from 'radix-ui';
import type { FormeConfig } from '@/core';
import { usePreviewPortal } from './PreviewPortalContext';

export interface FmTooltipProps {
  config: FormeConfig;
  content: ReactNode;
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
}

export function FmTooltip({
  config,
  content,
  children,
  side = 'top',
}: FmTooltipProps) {
  const portalContainer = usePreviewPortal();

  return (
    <Tooltip.Provider delayDuration={150}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        <Tooltip.Portal container={portalContainer ?? undefined}>
          <Tooltip.Content
            side={side}
            sideOffset={6}
            className="z-50 max-w-64 px-2.5 py-1.5"
            style={{
              backgroundColor: 'var(--fm-fg)',
              color: 'var(--fm-canvas)',
              borderRadius: 'var(--fm-radius-badge)',
              boxShadow: 'var(--fm-shadow-md)',
              fontSize: 'var(--fm-text-xs)',
              fontFamily: 'var(--fm-font-sans)',
              transition: `opacity var(--fm-duration-fast) var(--fm-ease)`,
              border:
                config.surface.paradigm === 'brutalist'
                  ? '1px solid var(--fm-border-strong)'
                  : undefined,
            }}
          >
            {content}
            <Tooltip.Arrow style={{ fill: 'var(--fm-fg)' }} />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
