import type {
  ChartPaletteStyle,
  ColorMode,
  DarkStrategy,
  DeepPartialFormeConfig,
  FormeConfig,
  HarmonyMode,
  NeutralTint,
  ResolvedDesignSystem,
  SemanticStyle,
} from '@/core';
import {
  OklchColorPicker,
  StudioChipGroup,
  StudioField,
  StudioSegmented,
} from '../components/StudioControls';

export interface ColorPillarProps {
  config: FormeConfig;
  resolved: ResolvedDesignSystem;
  updateConfig: (patch: DeepPartialFormeConfig) => void;
  highlightSettingId?: string | null;
}

const MODE_OPTIONS: readonly { value: ColorMode; label: string }[] = [
  { value: 'light', label: '亮色模式 Light' },
  { value: 'dark', label: '暗色模式 Dark' },
];

const DARK_STRATEGY_OPTIONS: readonly {
  value: DarkStrategy;
  label: string;
  sublabel: string;
}[] = [
  { value: 'slate', label: '岩灰 Slate', sublabel: '冷调深灰基底' },
  { value: 'tinted', label: '品牌微染', sublabel: '融合品牌色相' },
  { value: 'oled', label: '纯黑 OLED', sublabel: '极致纯黑对比' },
  { value: 'warm', label: '暖炭 Warm', sublabel: '护眼暖调炭黑' },
  { value: 'midnight', label: '午夜深蓝', sublabel: '深邃开发夜色' },
];

const HARMONY_OPTIONS: readonly {
  value: HarmonyMode;
  label: string;
  sublabel: string;
}[] = [
  { value: 'monochrome', label: '单色同源', sublabel: '明暗彩度层次' },
  { value: 'analogous', label: '邻近和声', sublabel: '+32° 温润过渡' },
  { value: 'complementary', label: '互补撞色', sublabel: '+180° 强视觉焦点' },
  { value: 'split-complementary', label: '分裂互补', sublabel: '+150° 灵动均衡' },
  { value: 'triadic', label: '三元均分', sublabel: '+120° 活力多彩' },
];

const NEUTRAL_TINT_OPTIONS: readonly {
  value: NeutralTint;
  label: string;
  sublabel: string;
}[] = [
  { value: 'pure', label: '纯粹中性', sublabel: '零色相灰度' },
  { value: 'slate', label: 'Slate 青灰', sublabel: '现代科技感' },
  { value: 'zinc', label: 'Zinc 锌灰', sublabel: '微冷中立' },
  { value: 'stone', label: 'Stone 暖石', sublabel: '纸张阅读感' },
  { value: 'mauve', label: 'Mauve 紫灰', sublabel: '优雅柔润' },
  { value: 'brand-subtle', label: '微染品牌', sublabel: '1% 品牌浸润' },
  { value: 'brand-rich', label: '浓郁品牌', sublabel: '强品牌氛围' },
];

const SURFACE_CONTRAST_OPTIONS: readonly {
  value: FormeConfig['color']['surfaceContrast'];
  label: string;
}[] = [
  { value: 'low', label: '低对比柔和' },
  { value: 'balanced', label: '均衡层次' },
  { value: 'high', label: '高对比锐利' },
];

const SEMANTIC_STYLE_OPTIONS: readonly {
  value: SemanticStyle;
  label: string;
  sublabel: string;
}[] = [
  { value: 'standard', label: '标准语义', sublabel: '通用识别度' },
  { value: 'vivid', label: '鲜明活力', sublabel: '高饱和提示' },
  { value: 'soft', label: '柔和克制', sublabel: '低视觉噪点' },
  { value: 'high-contrast', label: '高对比合规', sublabel: '适配 AAA' },
];

const CHART_PALETTE_OPTIONS: readonly {
  value: ChartPaletteStyle;
  label: string;
  sublabel: string;
}[] = [
  { value: 'brand-derived', label: '品牌衍生', sublabel: '随主色相旋转' },
  { value: 'enterprise', label: '企业报表', sublabel: '均衡区分度' },
  { value: 'okabe-ito', label: 'Okabe-Ito', sublabel: '色觉障碍友好' },
  { value: 'editorial', label: '人文出版', sublabel: '低饱和质感' },
  { value: 'telemetry', label: '高密监控', sublabel: '高频指标区分' },
];

export function ColorPillar({
  config,
  resolved,
  updateConfig,
  highlightSettingId,
}: ColorPillarProps) {
  const activePalette = resolved[config.color.mode];

  return (
    <div className="space-y-4">
      <StudioField
        settingId="color.mode"
        highlighted={highlightSettingId === 'color.mode'}
        label="预览明暗模式"
        english="Color Mode"
      >
        <StudioSegmented
          ariaLabel="预览明暗模式"
          value={config.color.mode}
          options={MODE_OPTIONS}
          onChange={(mode) => updateConfig({ color: { mode } })}
        />
      </StudioField>

      <StudioField
        settingId="color.darkStrategy"
        highlighted={highlightSettingId === 'color.darkStrategy'}
        label="暗色背景策略"
        english="Dark Strategy"
        hint="独立控制暗色模式画布底色、层级明度与色相渗透。"
      >
        <StudioChipGroup
          columns={2}
          value={config.color.darkStrategy}
          options={DARK_STRATEGY_OPTIONS}
          onChange={(darkStrategy) => updateConfig({ color: { darkStrategy } })}
        />
      </StudioField>

      <StudioField
        settingId="color.primary"
        highlighted={highlightSettingId === 'color.primary'}
        label="品牌主色 (OKLCH)"
        english="Primary Seed"
        hint="在感知均匀的 OKLCH 空间中实时衍生 12 阶亮暗色板。"
      >
        <OklchColorPicker
          primary={config.color.primary}
          onChange={(primary) => updateConfig({ color: { primary } })}
        />
      </StudioField>

      <StudioField
        settingId="color.harmony"
        highlighted={highlightSettingId === 'color.harmony'}
        label="辅色和声规则"
        english="Color Harmony"
        rightSlot={
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--studio-fg-muted)]">
            <span
              className="h-3 w-3 rounded-full border border-black/15"
              style={{ backgroundColor: activePalette.semantic.secondary }}
            />
            {activePalette.semantic.secondary}
          </span>
        }
      >
        <StudioChipGroup
          columns={2}
          value={config.color.harmony}
          options={HARMONY_OPTIONS}
          onChange={(harmony) => updateConfig({ color: { harmony } })}
        />
      </StudioField>

      <StudioField
        settingId="color.neutralTint"
        highlighted={highlightSettingId === 'color.neutralTint'}
        label="中性灰倾向"
        english="Neutral Tint"
      >
        <StudioChipGroup
          columns={2}
          value={config.color.neutralTint}
          options={NEUTRAL_TINT_OPTIONS}
          onChange={(neutralTint) => updateConfig({ color: { neutralTint } })}
        />
      </StudioField>

      <StudioField
        settingId="color.surfaceContrast"
        highlighted={highlightSettingId === 'color.surfaceContrast'}
        label="表面层次对比度"
        english="Surface Contrast"
      >
        <StudioSegmented
          ariaLabel="表面层次对比度"
          value={config.color.surfaceContrast}
          options={SURFACE_CONTRAST_OPTIONS}
          onChange={(surfaceContrast) => updateConfig({ color: { surfaceContrast } })}
        />
      </StudioField>

      <StudioField
        settingId="color.semanticStyle"
        highlighted={highlightSettingId === 'color.semanticStyle'}
        label="功能状态色风格"
        english="Semantic Style"
        rightSlot={
          <div className="flex items-center gap-1">
            {[
              activePalette.semantic.success.solid,
              activePalette.semantic.warning.solid,
              activePalette.semantic.danger.solid,
              activePalette.semantic.info.solid,
            ].map((hex, idx) => (
              <span
                key={idx}
                className="h-2.5 w-2.5 rounded-full border border-black/15"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        }
      >
        <StudioChipGroup
          columns={2}
          value={config.color.semanticStyle}
          options={SEMANTIC_STYLE_OPTIONS}
          onChange={(semanticStyle) => updateConfig({ color: { semanticStyle } })}
        />
      </StudioField>

      <StudioField
        settingId="color.chartPalette"
        highlighted={highlightSettingId === 'color.chartPalette'}
        label="数据可视化色板"
        english="Chart Palette"
        rightSlot={
          <div className="flex items-center gap-0.5">
            {activePalette.semantic.chart.map((hex, idx) => (
              <span
                key={idx}
                title={hex}
                className="h-2.5 w-2.5 rounded-[2px] border border-black/10"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        }
      >
        <StudioChipGroup
          columns={2}
          value={config.color.chartPalette}
          options={CHART_PALETTE_OPTIONS}
          onChange={(chartPalette) => updateConfig({ color: { chartPalette } })}
        />
      </StudioField>
    </div>
  );
}
