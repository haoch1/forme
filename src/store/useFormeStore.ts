/**
 * Zustand store managing FormeConfig v2, 50-step undo/redo history,
 * workbench view state, URL hash hydration, and localStorage persistence.
 */

import { create } from 'zustand';
import {
  autoFixContrast,
  decodeConfigFromHash,
  generateRandomHarmoniousConfig,
  getDefaultConfig,
  getPresetById,
  mergeConfig,
  normalizeConfig,
  type DeepPartialFormeConfig,
  type FormeConfig,
} from '@/core';

export const STORAGE_CONFIG_KEY = 'forme.v2.config';
export const STORAGE_STUDIO_THEME_KEY = 'forme.v2.studioTheme';
const MAX_HISTORY = 50;

export type WorkbenchTab =
  | 'overview'
  | 'components'
  | 'templates'
  | 'tokens'
  | 'export';

export type ViewportMode = 'fluid' | 'desktop' | 'tablet' | 'mobile';

export type StudioTheme = 'light' | 'dark';

export type InspectorMode = 'quick' | 'expert';

export type InspectorPillar =
  | 'presets'
  | 'color'
  | 'typography'
  | 'surface'
  | 'layout'
  | 'iconMotion'
  | 'components';

export interface FormeViewState {
  activeTab: WorkbenchTab;
  viewport: ViewportMode;
  splitCompare: boolean;
  studioTheme: StudioTheme;
  inspectorMode: InspectorMode;
  activePillar: InspectorPillar;
  inspectorOpenMobile: boolean;
  commandOpen: boolean;
  aboutOpen: boolean;
  componentCategory: string;
  templateId: string;
  exportFormat: string;
}

export interface FormeStoreState extends FormeViewState {
  config: FormeConfig;
  historyPast: FormeConfig[];
  historyFuture: FormeConfig[];
  updateConfig: (
    patchOrUpdater:
      | DeepPartialFormeConfig
      | ((prev: FormeConfig) => FormeConfig),
  ) => void;
  applyPreset: (presetId: string) => void;
  randomize: () => void;
  autoFixAccessibility: () => void;
  undo: () => void;
  redo: () => void;
  resetToPreset: () => void;
  importConfigJson: (jsonText: string) => { ok: boolean; error?: string };
  hydrateFromStorageOrUrl: () => void;
  setViewState: (partial: Partial<FormeViewState>) => void;
}

function safeStorageGet(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore quota/private-mode storage errors.
  }
}

function persistConfig(config: FormeConfig): void {
  safeStorageSet(STORAGE_CONFIG_KEY, JSON.stringify(config));
}

function commitConfigTransition(
  state: FormeStoreState,
  nextConfig: FormeConfig,
  extra?: Partial<FormeViewState>,
): Partial<FormeStoreState> {
  if (JSON.stringify(nextConfig) === JSON.stringify(state.config)) {
    return extra ? { ...extra } : {};
  }
  persistConfig(nextConfig);
  return {
    config: nextConfig,
    historyPast: [...state.historyPast, state.config].slice(-MAX_HISTORY),
    historyFuture: [],
    ...extra,
  };
}

const initialConfig = getDefaultConfig();

export const useFormeStore = create<FormeStoreState>((set) => ({
  config: initialConfig,
  historyPast: [],
  historyFuture: [],
  activeTab: 'overview',
  viewport: 'fluid',
  splitCompare: false,
  studioTheme: 'light',
  inspectorMode: 'quick',
  activePillar: 'presets',
  inspectorOpenMobile: false,
  commandOpen: false,
  aboutOpen: false,
  componentCategory: 'all',
  templateId: 'saas-analytics',
  exportFormat: initialConfig.meta.ecosystem,

  updateConfig: (patchOrUpdater) =>
    set((state) => {
      const nextRaw =
        typeof patchOrUpdater === 'function'
          ? patchOrUpdater(state.config)
          : mergeConfig(state.config, patchOrUpdater);
      const next = normalizeConfig(nextRaw, state.config);
      return commitConfigTransition(state, next);
    }),

  applyPreset: (presetId) =>
    set((state) => {
      const preset = getPresetById(presetId);
      if (!preset) return {};
      const next = structuredClone(preset.config);
      return commitConfigTransition(state, next, {
        exportFormat: next.meta.ecosystem,
      });
    }),

  randomize: () =>
    set((state) => {
      const next = generateRandomHarmoniousConfig(state.config);
      return commitConfigTransition(state, next);
    }),

  autoFixAccessibility: () =>
    set((state) => {
      const next = autoFixContrast(state.config);
      return commitConfigTransition(state, next);
    }),

  undo: () =>
    set((state) => {
      if (state.historyPast.length === 0) return {};
      const previous = state.historyPast[state.historyPast.length - 1];
      const nextPast = state.historyPast.slice(0, -1);
      persistConfig(previous);
      return {
        config: previous,
        historyPast: nextPast,
        historyFuture: [state.config, ...state.historyFuture].slice(0, MAX_HISTORY),
      };
    }),

  redo: () =>
    set((state) => {
      if (state.historyFuture.length === 0) return {};
      const [next, ...restFuture] = state.historyFuture;
      persistConfig(next);
      return {
        config: next,
        historyPast: [...state.historyPast, state.config].slice(-MAX_HISTORY),
        historyFuture: restFuture,
      };
    }),

  resetToPreset: () =>
    set((state) => {
      const preset = getPresetById(state.config.meta.presetId);
      const next = structuredClone(preset ? preset.config : getDefaultConfig());
      return commitConfigTransition(state, next);
    }),

  importConfigJson: (jsonText) => {
    try {
      const parsed: unknown = JSON.parse(jsonText);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        return { ok: false, error: '配置 JSON 必须为有效的对象结构。' };
      }
      const rawObj = parsed as Record<string, unknown>;
      const maybePresetId =
        typeof (rawObj.meta as { presetId?: unknown } | undefined)?.presetId ===
        'string'
          ? (rawObj.meta as { presetId: string }).presetId
          : undefined;
      const base =
        (maybePresetId && getPresetById(maybePresetId)?.config) ||
        getDefaultConfig();
      const next = normalizeConfig(rawObj, base);

      set((state) => commitConfigTransition(state, next));
      return { ok: true };
    } catch {
      return { ok: false, error: 'JSON 语法无效，请检查括号与引号格式。' };
    }
  },

  hydrateFromStorageOrUrl: () => {
    if (typeof window === 'undefined') return;

    const storedTheme = safeStorageGet(STORAGE_STUDIO_THEME_KEY);
    const studioTheme: StudioTheme | undefined =
      storedTheme === 'dark' || storedTheme === 'light' ? storedTheme : undefined;

    const fromHash = decodeConfigFromHash(window.location.hash);
    if (fromHash) {
      persistConfig(fromHash);
      set((state) => ({
        config: fromHash,
        exportFormat: fromHash.meta.ecosystem,
        studioTheme: studioTheme ?? state.studioTheme,
      }));
      return;
    }

    const storedJson = safeStorageGet(STORAGE_CONFIG_KEY);
    if (storedJson) {
      try {
        const parsed: unknown = JSON.parse(storedJson);
        if (
          typeof parsed === 'object' &&
          parsed !== null &&
          !Array.isArray(parsed)
        ) {
          const restored = normalizeConfig(parsed, getDefaultConfig());
          set((state) => ({
            config: restored,
            exportFormat: restored.meta.ecosystem,
            studioTheme: studioTheme ?? state.studioTheme,
          }));
          return;
        }
      } catch {
        // Fallback to default if stored JSON is corrupted.
      }
    }

    if (studioTheme) {
      set({ studioTheme });
    }
  },

  setViewState: (partial) =>
    set((state) => {
      if (partial.studioTheme && partial.studioTheme !== state.studioTheme) {
        safeStorageSet(STORAGE_STUDIO_THEME_KEY, partial.studioTheme);
      }
      return { ...partial };
    }),
}));
