import { useEffect, useMemo } from 'react';
import { Dialog } from 'radix-ui';
import { auditThemeContrast, resolveDesignSystem } from '@/core';
import { useFormeStore } from '@/store/useFormeStore';
import { WorkbenchHeader } from '@/workbench/WorkbenchHeader';
import { InspectorPanel } from '@/workbench/InspectorPanel';
import { PreviewStage } from '@/workbench/PreviewStage';
import { CommandPalette } from '@/workbench/CommandPalette';
import { AboutModal } from '@/workbench/AboutModal';

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

export default function App() {
  const config = useFormeStore((s) => s.config);
  const studioTheme = useFormeStore((s) => s.studioTheme);
  const inspectorOpenMobile = useFormeStore((s) => s.inspectorOpenMobile);

  const hydrateFromStorageOrUrl = useFormeStore((s) => s.hydrateFromStorageOrUrl);
  const setViewState = useFormeStore((s) => s.setViewState);
  const undo = useFormeStore((s) => s.undo);
  const redo = useFormeStore((s) => s.redo);

  useEffect(() => {
    hydrateFromStorageOrUrl();
  }, [hydrateFromStorageOrUrl]);

  useEffect(() => {
    document.documentElement.setAttribute('data-studio-theme', studioTheme);
  }, [studioTheme]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      if (!mod) return;

      const key = event.key.toLowerCase();
      if (key === 'k') {
        event.preventDefault();
        const isOpen = useFormeStore.getState().commandOpen;
        setViewState({ commandOpen: !isOpen });
        return;
      }

      if (isEditableElement(event.target)) {
        return;
      }

      if (key === 'z') {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if (key === 'y' && event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [redo, setViewState, undo]);

  const resolved = useMemo(() => resolveDesignSystem(config), [config]);
  const audit = useMemo(
    () => auditThemeContrast(resolved, config.engineering.wcagTarget),
    [resolved, config.engineering.wcagTarget],
  );

  return (
    <div
      data-studio-theme={studioTheme}
      className="flex h-screen flex-col overflow-hidden bg-[var(--studio-canvas)] text-[var(--studio-fg)] text-[13px]"
    >
      <WorkbenchHeader config={config} resolved={resolved} audit={audit} />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Desktop Sticky / Scrollable Inspector */}
        <div className="hidden lg:flex w-[320px] xl:w-[336px] shrink-0 border-r border-[var(--studio-border)] bg-[var(--studio-surface)] h-full overflow-hidden">
          <InspectorPanel config={config} resolved={resolved} audit={audit} />
        </div>

        {/* Mobile Slide-Over Inspector Drawer */}
        <Dialog.Root
          open={inspectorOpenMobile}
          onOpenChange={(open) => setViewState({ inspectorOpenMobile: open })}
        >
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] studio-fade-in lg:hidden" />
            <Dialog.Content
              aria-label="移动端属性配置面板"
              className="fixed inset-y-0 left-0 z-50 w-[min(90vw,336px)] border-r border-[var(--studio-border)] bg-[var(--studio-surface)] shadow-[var(--studio-shadow-lg)] focus:outline-none lg:hidden"
            >
              <Dialog.Title className="sr-only">设计系统属性配置面板</Dialog.Title>
              <Dialog.Description className="sr-only">
                调整色彩、排版、材质、布局与组件规范。
              </Dialog.Description>
              <InspectorPanel
                config={config}
                resolved={resolved}
                audit={audit}
                onCloseMobile={() => setViewState({ inspectorOpenMobile: false })}
              />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>

        {/* Live Scoped Preview Stage */}
        <PreviewStage config={config} resolved={resolved} />
      </div>

      <CommandPalette config={config} resolved={resolved} audit={audit} />
      <AboutModal config={config} resolved={resolved} />
    </div>
  );
}
