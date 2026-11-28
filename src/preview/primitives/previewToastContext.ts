import { createContext, useContext } from 'react';

export type PreviewToastVariant = 'info' | 'success' | 'warning' | 'danger';

export interface PreviewToastOptions {
  title: string;
  description?: string;
  variant?: PreviewToastVariant;
  actionLabel?: string;
  onAction?: () => void;
}

export interface PreviewToastItem extends PreviewToastOptions {
  id: string;
  variant: PreviewToastVariant;
}

export interface PreviewToastContextValue {
  toast: (opts: PreviewToastOptions) => void;
  dismissAll: () => void;
}

const noopContext: PreviewToastContextValue = {
  toast: () => {},
  dismissAll: () => {},
};

export const PreviewToastContext =
  createContext<PreviewToastContextValue>(noopContext);

export function usePreviewToast(): PreviewToastContextValue {
  return useContext(PreviewToastContext);
}
