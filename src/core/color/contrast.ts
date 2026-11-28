/**
 * Dual-mode WCAG 2.1 + APCA SAPC 0.0.98G-4g contrast audit and minimal
 * hue-preserving auto-fix engine.
 */

import { clamp, type ColorMode } from '../color/oklch';
import {
  ensureWcagContrast,
  getApcaContrast,
  getRelativeLuminance,
  getWcagContrast,
  getWcagRating,
  pickAccessibleTextColor,
  type WcagRating,
  type WcagTarget,
} from './wcag';
import { mergeConfig, type FormeConfig } from '../schema/config';
import {
  resolveDesignSystem,
  type ResolvedDesignSystem,
} from '../tokens/resolver';

export {
  ensureWcagContrast,
  getApcaContrast,
  getRelativeLuminance,
  getWcagContrast,
  getWcagRating,
  pickAccessibleTextColor,
  type WcagRating,
};

export interface ContrastAuditPair {
  id: string;
  mode: ColorMode;
  label: string;
  category: 'text' | 'ui';
  fg: string;
  bg: string;
  wcagRatio: number;
  wcagRating: WcagRating;
  apcaLc: number;
  requiredRatio: number;
  passed: boolean;
}

export interface ContrastAuditReport {
  target: WcagTarget;
  pairs: ContrastAuditPair[];
  lightPairs: ContrastAuditPair[];
  darkPairs: ContrastAuditPair[];
  totalCount: number;
  passedCount: number;
  failedCount: number;
  passRate: number;
  score: number;
}

function evaluateModePairs(
  resolved: ResolvedDesignSystem,
  mode: ColorMode,
  target: WcagTarget,
): ContrastAuditPair[] {
  const s = mode === 'light' ? resolved.light.semantic : resolved.dark.semantic;
  const textMin = target === 'AAA' ? 7 : 4.5;
  const uiMin = 3;

  const specs: Array<{
    id: string;
    label: string;
    category: 'text' | 'ui';
    fg: string;
    bg: string;
    requiredRatio: number;
  }> = [
    {
      id: 'canvas-text',
      label: '画布主文本 / 画布背景',
      category: 'text',
      fg: s.fg,
      bg: s.canvas,
      requiredRatio: textMin,
    },
    {
      id: 'muted-text',
      label: '次级说明文本 / 画布背景',
      category: 'text',
      fg: s.fgMuted,
      bg: s.canvas,
      requiredRatio: textMin,
    },
    {
      id: 'card-text',
      label: '卡片正文 / 卡片表面',
      category: 'text',
      fg: s.fg,
      bg: s.surface,
      requiredRatio: textMin,
    },
    {
      id: 'brand-solid',
      label: '主色实心按钮文字 / 主色背景',
      category: 'text',
      fg: s.primaryFg,
      bg: s.primary,
      requiredRatio: textMin,
    },
    {
      id: 'brand-soft',
      label: '主色柔和徽章文字 / 柔和背景',
      category: 'text',
      fg: s.primarySoftFg,
      bg: s.primarySoft,
      requiredRatio: textMin,
    },
    {
      id: 'secondary-solid',
      label: '辅色按钮文字 / 辅色背景',
      category: 'text',
      fg: s.secondaryFg,
      bg: s.secondary,
      requiredRatio: textMin,
    },
    {
      id: 'success-soft',
      label: '成功柔和标签文字 / 背景',
      category: 'text',
      fg: s.success.softFg,
      bg: s.success.soft,
      requiredRatio: textMin,
    },
    {
      id: 'success-solid',
      label: '成功实心按钮文字 / 背景',
      category: 'text',
      fg: s.success.fg,
      bg: s.success.solid,
      requiredRatio: textMin,
    },
    {
      id: 'warning-soft',
      label: '警告柔和标签文字 / 背景',
      category: 'text',
      fg: s.warning.softFg,
      bg: s.warning.soft,
      requiredRatio: textMin,
    },
    {
      id: 'warning-solid',
      label: '警告实心按钮文字 / 背景',
      category: 'text',
      fg: s.warning.fg,
      bg: s.warning.solid,
      requiredRatio: textMin,
    },
    {
      id: 'danger-soft',
      label: '危险柔和标签文字 / 背景',
      category: 'text',
      fg: s.danger.softFg,
      bg: s.danger.soft,
      requiredRatio: textMin,
    },
    {
      id: 'danger-solid',
      label: '危险实心按钮文字 / 背景',
      category: 'text',
      fg: s.danger.fg,
      bg: s.danger.solid,
      requiredRatio: textMin,
    },
    {
      id: 'info-soft',
      label: '信息柔和标签文字 / 背景',
      category: 'text',
      fg: s.info.softFg,
      bg: s.info.soft,
      requiredRatio: textMin,
    },
    {
      id: 'info-solid',
      label: '信息实心按钮文字 / 背景',
      category: 'text',
      fg: s.info.fg,
      bg: s.info.solid,
      requiredRatio: textMin,
    },
    {
      id: 'input-border',
      label: '输入框强边框 / 卡片表面',
      category: 'ui',
      fg: s.borderStrong,
      bg: s.surface,
      requiredRatio: uiMin,
    },
  ];

  return specs.map((spec) => {
    const wcagRatio = getWcagContrast(spec.fg, spec.bg);
    const wcagRating = getWcagRating(wcagRatio);
    const apcaLc = getApcaContrast(spec.fg, spec.bg);
    return {
      ...spec,
      mode,
      wcagRatio,
      wcagRating,
      apcaLc,
      passed: wcagRatio >= spec.requiredRatio,
    };
  });
}

/**
 * Audit 15 critical foreground/background & UI border pairs across BOTH light
 * and dark modes (30 checks total) against WCAG 2.1 and APCA SAPC 0.0.98G-4g.
 */
export function auditThemeContrast(
  resolved: ResolvedDesignSystem,
  wcagTarget: WcagTarget = resolved.config.engineering.wcagTarget,
): ContrastAuditReport {
  const lightPairs = evaluateModePairs(resolved, 'light', wcagTarget);
  const darkPairs = evaluateModePairs(resolved, 'dark', wcagTarget);
  const pairs = [...lightPairs, ...darkPairs];

  const totalCount = pairs.length;
  const passedCount = pairs.filter((pair) => pair.passed).length;
  const failedCount = totalCount - passedCount;
  const passRate = Math.round((passedCount / totalCount) * 100);

  // Score rewards pass rate heavily plus margin on failing pairs.
  const pairScores = pairs.map((pair) =>
    pair.passed ? 1 : clamp(pair.wcagRatio / pair.requiredRatio, 0, 0.95),
  );
  const score = Math.round(
    (pairScores.reduce((acc, v) => acc + v, 0) / totalCount) * 100,
  );

  return {
    target: wcagTarget,
    pairs,
    lightPairs,
    darkPairs,
    totalCount,
    passedCount,
    failedCount,
    passRate,
    score,
  };
}

/**
 * Minimally adjust primary lightness/chroma, surface contrast, border contrast,
 * or semantic style to satisfy `config.engineering.wcagTarget` (AA or AAA) in
 * both light and dark modes while preserving the brand hue.
 */
export function autoFixContrast(config: FormeConfig): FormeConfig {
  const target = config.engineering.wcagTarget;
  const initialResolved = resolveDesignSystem(config);
  const initialAudit = auditThemeContrast(initialResolved, target);
  if (initialAudit.failedCount === 0) {
    return config;
  }

  let candidate = mergeConfig(config, {});

  // 1. Ensure border contrast passes WCAG 1.4.11 >= 3.0 if needed.
  if (
    initialAudit.pairs.some((pair) => pair.id === 'input-border' && !pair.passed)
  ) {
    const nextBorder =
      candidate.surface.borderContrast === 'subtle' ? 'standard' : 'strong';
    candidate = mergeConfig(candidate, {
      surface: { borderContrast: nextBorder },
    });
  }

  // 2. Ensure canvas/muted text passes target.
  if (
    target === 'AAA' ||
    initialAudit.pairs.some(
      (pair) =>
        (pair.id === 'canvas-text' ||
          pair.id === 'muted-text' ||
          pair.id === 'card-text') &&
        !pair.passed,
    )
  ) {
    candidate = mergeConfig(candidate, {
      color: { surfaceContrast: 'high' },
    });
  }

  // 3. Ensure semantic tokens pass target.
  const semanticIds = new Set([
    'success-soft',
    'success-solid',
    'warning-soft',
    'warning-solid',
    'danger-soft',
    'danger-solid',
    'info-soft',
    'info-solid',
  ]);
  if (
    initialAudit.pairs.some((pair) => semanticIds.has(pair.id) && !pair.passed)
  ) {
    candidate = mergeConfig(candidate, {
      color: { semanticStyle: 'high-contrast' },
    });
  }

  // 4. Search minimal hue-preserving (L, C) adjustment on primary so solid & soft pass in both modes.
  let currentAudit = auditThemeContrast(resolveDesignSystem(candidate), target);
  if (currentAudit.failedCount === 0) {
    return candidate;
  }

  const orig = candidate.color.primary;
  let bestConfig = candidate;
  let bestFailed = currentAudit.failedCount;
  let bestDistance = Number.POSITIVE_INFINITY;

  const chromaFactors = [1, 0.92, 0.84, 0.72];
  for (const cFactor of chromaFactors) {
    for (let delta = 0.01; delta <= 0.45; delta += 0.01) {
      const candidatesL = [
        clamp(orig.l - delta, 0.24, 0.88),
        clamp(orig.l + delta, 0.24, 0.88),
      ];
      for (const nextL of candidatesL) {
        const nextPrimary = {
          l: Math.round(nextL * 1000) / 1000,
          c: Math.round(orig.c * cFactor * 1000) / 1000,
          h: orig.h,
        };
        const trial = mergeConfig(candidate, {
          color: { primary: nextPrimary },
        });
        const report = auditThemeContrast(resolveDesignSystem(trial), target);
        const distance =
          Math.abs(nextPrimary.l - orig.l) +
          Math.abs(nextPrimary.c - orig.c) * 0.5;

        if (
          report.failedCount < bestFailed ||
          (report.failedCount === bestFailed && distance < bestDistance)
        ) {
          bestFailed = report.failedCount;
          bestDistance = distance;
          bestConfig = trial;
        }
        if (report.failedCount === 0) {
          return trial;
        }
      }
    }
  }

  // Re-check border one more time on best candidate.
  currentAudit = auditThemeContrast(resolveDesignSystem(bestConfig), target);
  if (currentAudit.pairs.some((p) => p.id === 'input-border' && !p.passed)) {
    bestConfig = mergeConfig(bestConfig, {
      surface: { borderContrast: 'strong' },
    });
  }

  return bestConfig;
}
