import type { FormeConfig, ResolvedDesignSystem } from '@/core';

export interface PreviewViewProps {
  config: FormeConfig;
  resolved: ResolvedDesignSystem;
  mode: 'light' | 'dark';
}
