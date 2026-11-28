import { describe, expect, it } from 'vitest';
import {
  BRAND_SWATCHES,
  PRESETS,
  auditThemeContrast,
  autoFixContrast,
  deriveSecondarySeed,
  formatOklch,
  formatRgb,
  generateChartPalette,
  generateNeutralScale,
  generateScale,
  generateSemanticScales,
  getApcaContrast,
  getDefaultConfig,
  getPresetById,
  getRelativeLuminance,
  getWcagContrast,
  getWcagRating,
  hexToOklch,
  hexToRgb,
  linearRgbToOklab,
  mergeConfig,
  oklabToLinearRgb,
  oklabToOklch,
  oklchToOklab,
  oklchToSrgbHex,
  pickAccessibleTextColor,
  resolveDesignSystem,
  rgbToHex,
  rgbToLinear,
  linearToRgb,
  scale12To10,
  scale12ToTailwind,
} from '@/core';

describe('OKLCH color math & gamut mapping', () => {
  it('round-trips sRGB hex through linearRGB, Oklab, and OKLCH accurately', () => {
    const samples = [
      '#4f46e5',
      '#1677ff',
      '#059669',
      '#dc2626',
      '#d97706',
      '#000000',
      '#ffffff',
    ];

    for (const hex of samples) {
      const rgb = hexToRgb(hex);
      expect(rgbToHex(rgb)).toBe(hex);

      const linear = {
        r: rgbToLinear(rgb.r),
        g: rgbToLinear(rgb.g),
        b: rgbToLinear(rgb.b),
      };
      expect(linearToRgb(linear.r)).toBe(rgb.r);
      expect(linearToRgb(linear.g)).toBe(rgb.g);
      expect(linearToRgb(linear.b)).toBe(rgb.b);

      const lab = linearRgbToOklab(linear);
      const backLinear = oklabToLinearRgb(lab);
      expect(backLinear.r).toBeCloseTo(linear.r, 5);
      expect(backLinear.g).toBeCloseTo(linear.g, 5);
      expect(backLinear.b).toBeCloseTo(linear.b, 5);

      const lch = oklabToOklch(lab);
      const backLab = oklchToOklab(lch);
      expect(backLab.L).toBeCloseTo(lab.L, 5);
      expect(backLab.a).toBeCloseTo(lab.a, 5);
      expect(backLab.b).toBeCloseTo(lab.b, 5);

      const directLch = hexToOklch(hex);
      const roundTripped = oklchToSrgbHex(directLch);
      const r2 = hexToRgb(roundTripped);
      expect(Math.abs(r2.r - rgb.r)).toBeLessThanOrEqual(1);
      expect(Math.abs(r2.g - rgb.g)).toBeLessThanOrEqual(1);
      expect(Math.abs(r2.b - rgb.b)).toBeLessThanOrEqual(1);
    }
  });

  it('maps out-of-gamut chroma into sRGB while preserving L and H', () => {
    const outOfGamut = { l: 0.65, c: 0.36, h: 145 };
    const hex = oklchToSrgbHex(outOfGamut);
    expect(hex).toMatch(/^#[0-9a-f]{6}$/);
    const mapped = hexToOklch(hex);
    expect(mapped.l).toBeCloseTo(outOfGamut.l, 2);
    expect(Math.abs(mapped.h - outOfGamut.h)).toBeLessThan(2);
  });

  it('formats OKLCH and RGB strings cleanly', () => {
    expect(formatOklch({ l: 0.56, c: 0.22, h: 262 })).toBe('oklch(0.56 0.22 262)');
    expect(formatRgb('#0f172a')).toBe('rgb(15, 23, 42)');
  });

  it('generates perceptual 12-step, 10-step, and Tailwind 50..950 scales', () => {
    const seed = { l: 0.54, c: 0.2, h: 256 };
    const light = generateScale(seed, 'light');
    const dark = generateScale(seed, 'dark');

    expect(Object.keys(light.steps)).toHaveLength(12);
    expect(Object.keys(dark.steps)).toHaveLength(12);
    expect(getRelativeLuminance(light.steps[1])).toBeGreaterThan(
      getRelativeLuminance(light.steps[9]),
    );
    expect(getRelativeLuminance(light.steps[9])).toBeGreaterThan(
      getRelativeLuminance(light.steps[12]),
    );
    expect(getRelativeLuminance(dark.steps[1])).toBeLessThan(
      getRelativeLuminance(dark.steps[12]),
    );

    const scale10 = scale12To10(light);
    expect(Object.keys(scale10)).toHaveLength(10);
    expect(scale10[6]).toBe(light.steps[9]);

    const twFromLight = scale12ToTailwind(light);
    const twFromDark = scale12ToTailwind(dark);
    expect(Object.keys(twFromLight)).toHaveLength(11);
    expect(getRelativeLuminance(twFromLight[50])).toBeGreaterThan(
      getRelativeLuminance(twFromLight[950]),
    );
    expect(getRelativeLuminance(twFromDark[50])).toBeGreaterThan(
      getRelativeLuminance(twFromDark[950]),
    );
  });

  it('supports all neutral tints, dark strategies, harmonies, semantics, and chart palettes', () => {
    const oled = generateNeutralScale('pure', 250, 'dark', 'oled');
    expect(oled.steps[1]).toBe('#000000');

    const tinted = generateNeutralScale('brand-rich', 160, 'light', 'tinted');
    expect(tinted.oklch[6].h).toBeCloseTo(160, 0);

    const harmonies = [
      'monochrome',
      'analogous',
      'complementary',
      'split-complementary',
      'triadic',
    ] as const;
    for (const h of harmonies) {
      const sec = deriveSecondarySeed({ l: 0.55, c: 0.2, h: 260 }, h);
      expect(sec.l).toBeGreaterThan(0);
      expect(sec.h).toBeGreaterThanOrEqual(0);
      expect(sec.h).toBeLessThan(360);
    }

    const sem = generateSemanticScales('high-contrast', 'light');
    expect(Object.keys(sem.success.steps)).toHaveLength(12);
    expect(Object.keys(sem.danger.steps)).toHaveLength(12);

    const styles = [
      'brand-derived',
      'enterprise',
      'okabe-ito',
      'editorial',
      'telemetry',
    ] as const;
    for (const style of styles) {
      for (const mode of ['light', 'dark'] as const) {
        const chromaPalette = generateChartPalette({ l: 0.55, c: 0.2, h: 260 }, style, mode);
        expect(chromaPalette).toHaveLength(8);
        expect(new Set(chromaPalette).size).toBe(8);

        const inkPalette = generateChartPalette({ l: 0.22, c: 0.008, h: 260 }, style, mode);
        expect(inkPalette).toHaveLength(8);
        expect(new Set(inkPalette).size).toBe(8);
      }
    }

    // Verify chromatic brand-derived chart palette stays strictly 8 unique colors across hue wheel
    for (let hue = 0; hue < 360; hue += 30) {
      for (const mode of ['light', 'dark'] as const) {
        const p = generateChartPalette({ l: 0.48, c: 0.12, h: hue }, 'brand-derived', mode);
        expect(new Set(p).size).toBe(8);
      }
    }
  });

  it('supports refined graphite ink primary seeds with light/dark inversion', () => {
    const inkSeed = { l: 0.22, c: 0.008, h: 260 };
    const light = generateScale(inkSeed, 'light');
    const dark = generateScale(inkSeed, 'dark');

    expect(getRelativeLuminance(light.steps[1])).toBeGreaterThan(
      getRelativeLuminance(light.steps[9]),
    );
    expect(getRelativeLuminance(light.steps[9])).toBeGreaterThan(
      getRelativeLuminance(light.steps[12]),
    );
    // Hover step 10 is slightly softer charcoal than step 9 in light mode
    expect(getRelativeLuminance(light.steps[10])).toBeGreaterThan(
      getRelativeLuminance(light.steps[9]),
    );
    expect(pickAccessibleTextColor(light.steps[9])).toBe('#ffffff');

    // Dark mode cleanly inverts to luminous zinc with ink text
    expect(getRelativeLuminance(dark.steps[1])).toBeLessThan(
      getRelativeLuminance(dark.steps[12]),
    );
    expect(pickAccessibleTextColor(dark.steps[9])).toBe('#09090b');

    expect(BRAND_SWATCHES).toHaveLength(18);
    expect(BRAND_SWATCHES[0].hex).toBe('#18181b');
    expect(new Set(BRAND_SWATCHES.map((s) => s.hex)).size).toBe(18);
  });
});

describe('WCAG 2.1, APCA SAPC, contrast audit, and autoFixContrast', () => {
  it('computes exact WCAG 2.1 ratios and ratings', () => {
    expect(getWcagContrast('#000000', '#ffffff')).toBe(21);
    expect(getWcagContrast('#334155', '#334155')).toBe(1);
    expect(getWcagRating(7.0)).toBe('AAA');
    expect(getWcagRating(4.5)).toBe('AA');
    expect(getWcagRating(3.1)).toBe('AA-Large');
    expect(getWcagRating(2.4)).toBe('Fail');
  });

  it('computes APCA SAPC 0.0.98G-4g with correct polarity', () => {
    const bow = getApcaContrast('#000000', '#ffffff');
    const wob = getApcaContrast('#ffffff', '#000000');
    expect(bow).toBeGreaterThan(100);
    expect(wob).toBeLessThan(-100);
    expect(getApcaContrast('#4f46e5', '#4f46e5')).toBe(0);
  });

  it('picks readable text colors against light and dark backgrounds', () => {
    expect(pickAccessibleTextColor('#facc15')).toBe('#09090b');
    expect(pickAccessibleTextColor('#1e1b4b')).toBe('#ffffff');
  });

  it('audits swiss-linear at AA and emerald-fintech at AAA cleanly and auto-fixes failing AA/AAA configs', () => {
    const swiss = getPresetById('swiss-linear')!;
    const swissAudit = auditThemeContrast(
      resolveDesignSystem(swiss.config),
      'AA',
    );
    expect(swissAudit.lightPairs).toHaveLength(15);
    expect(swissAudit.darkPairs).toHaveLength(15);
    expect(swissAudit.failedCount).toBe(0);
    expect(swissAudit.score).toBe(100);

    const fintech = getPresetById('emerald-fintech')!;
    const fintechAudit = auditThemeContrast(
      resolveDesignSystem(fintech.config),
      'AAA',
    );
    expect(fintechAudit.lightPairs).toHaveLength(15);
    expect(fintechAudit.darkPairs).toHaveLength(15);
    expect(fintechAudit.failedCount).toBe(0);
    expect(fintechAudit.score).toBe(100);

    // Intentionally construct a problematic mid-lightness cyan & subtle border for AAA
    const base = getDefaultConfig();
    const brokenAaa = mergeConfig(base, {
      color: {
        primary: { l: 0.56, c: 0.19, h: 195 },
        surfaceContrast: 'low',
      },
      surface: {
        borderContrast: 'subtle',
      },
      engineering: {
        wcagTarget: 'AAA',
      },
    });

    const beforeAudit = auditThemeContrast(resolveDesignSystem(brokenAaa), 'AAA');
    expect(beforeAudit.failedCount).toBeGreaterThan(0);

    const fixedAaa = autoFixContrast(brokenAaa);
    const afterAudit = auditThemeContrast(resolveDesignSystem(fixedAaa), 'AAA');
    expect(fixedAaa.color.primary.h).toBe(brokenAaa.color.primary.h);
    expect(afterAudit.failedCount).toBe(0);
    expect(afterAudit.score).toBe(100);

    // Verify AA and AAA auto-fix across all 12 presets
    for (const preset of PRESETS) {
      const fixedAa = autoFixContrast(
        mergeConfig(preset.config, { engineering: { wcagTarget: 'AA' } }),
      );
      const reportAa = auditThemeContrast(resolveDesignSystem(fixedAa), 'AA');
      expect(reportAa.failedCount).toBe(0);

      const fixedAaa = autoFixContrast(
        mergeConfig(preset.config, { engineering: { wcagTarget: 'AAA' } }),
      );
      const reportAaa = auditThemeContrast(resolveDesignSystem(fixedAaa), 'AAA');
      expect(reportAaa.failedCount).toBe(0);
    }
  });
});
