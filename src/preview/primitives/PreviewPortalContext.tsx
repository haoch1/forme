import { createContext, useContext } from 'react';

export const PreviewPortalContext = createContext<HTMLElement | null>(null);

export function usePreviewPortal(): HTMLElement | null {
  return useContext(PreviewPortalContext);
}
