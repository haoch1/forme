import { describe, expect, it } from 'vitest';
import {
  decodeConfigFromHash,
  diffConfigFromPreset,
  encodeConfigToHash,
  getDefaultConfig,
  mergeConfig,
} from '@/core';
import { useFormeStore } from '@/store/useFormeStore';

describe('URL Hash State, Diffs, and Zustand Store', () => {
  it('round-trips FormeConfig cleanly via compressed URL hash', () => {
    const custom = mergeConfig(getDefaultConfig(), {
      meta: {
        projectName: 'Hash Sync Test',
        ecosystem: 'tdesign',
      },
      color: {
        mode: 'dark',
        darkStrategy: 'oled',
        primary: { l: 0.64, c: 0.18, h: 172 },
      },
      surface: {
        paradigm: 'glass',
        radius: 'xl',
      },
      components: {
        tableZebra: true,
        toastPosition: 'bottom-right',
      },
    });

    const hash = encodeConfigToHash(custom);
    expect(hash.startsWith('#forme=z:')).toBe(true);

    const decoded = decodeConfigFromHash(hash);
    expect(decoded).not.toBeNull();
    expect(decoded).toEqual(custom);
  });

  it('safely handles invalid or empty URL hashes and supports legacy base64url JSON', () => {
    expect(decodeConfigFromHash('')).toBeNull();
    expect(decodeConfigFromHash('#other=123')).toBeNull();
    expect(decodeConfigFromHash('#forme=z:not-valid-base64!!!')).toBeNull();

    const json = JSON.stringify({ meta: { projectName: 'Legacy Share' } });
    const legacyPayload = btoa(json)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '');
    const decodedLegacy = decodeConfigFromHash(`#forme=${legacyPayload}`);
    expect(decodedLegacy?.meta.projectName).toBe('Legacy Share');
  });

  it('computes accurate diffs against the baseline preset', () => {
    const base = getDefaultConfig();
    expect(diffConfigFromPreset(base)).toHaveLength(0);

    const edited = mergeConfig(base, {
      color: { mode: 'dark' },
      surface: { radius: 'xl' },
    });
    const diffs = diffConfigFromPreset(edited);
    expect(diffs.map((d) => d.path)).toEqual([
      'color.mode',
      'surface.radius',
    ]);
  });

  it('supports undo/redo (capped at 50), preset switching, import, and autoFix in Zustand store', () => {
    const store = useFormeStore.getState();
    store.applyPreset('swiss-linear');

    useFormeStore.getState().updateConfig({
      meta: { projectName: 'Edited Name' },
    });
    expect(useFormeStore.getState().config.meta.projectName).toBe('Edited Name');
    expect(useFormeStore.getState().historyPast.length).toBeGreaterThan(0);

    useFormeStore.getState().undo();
    expect(useFormeStore.getState().config.meta.projectName).toBe('Linear Precision');

    useFormeStore.getState().redo();
    expect(useFormeStore.getState().config.meta.projectName).toBe('Edited Name');

    // Verify 50-item undo cap
    for (let i = 0; i < 60; i += 1) {
      useFormeStore.getState().updateConfig({
        meta: { projectName: `Project ${i}` },
      });
    }
    expect(useFormeStore.getState().historyPast.length).toBeLessThanOrEqual(50);

    const badImport = useFormeStore.getState().importConfigJson('{bad json');
    expect(badImport.ok).toBe(false);

    const goodImport = useFormeStore
      .getState()
      .importConfigJson(JSON.stringify({ meta: { projectName: 'Imported App' } }));
    expect(goodImport.ok).toBe(true);
    expect(useFormeStore.getState().config.meta.projectName).toBe('Imported App');

    useFormeStore.getState().setViewState({
      activeTab: 'tokens',
      splitCompare: true,
      studioTheme: 'dark',
    });
    expect(useFormeStore.getState().activeTab).toBe('tokens');
    expect(useFormeStore.getState().splitCompare).toBe(true);
    expect(useFormeStore.getState().studioTheme).toBe('dark');

    useFormeStore.getState().randomize();
    expect(useFormeStore.getState().config.schemaVersion).toBe(2);

    useFormeStore.getState().resetToPreset();
    expect(useFormeStore.getState().config.meta.presetId).toBe('swiss-linear');

    useFormeStore.getState().autoFixAccessibility();
    expect(useFormeStore.getState().config.schemaVersion).toBe(2);

    // Safe no-op in Node environment without window
    useFormeStore.getState().hydrateFromStorageOrUrl();
  });
});
