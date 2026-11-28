import {
  CJK_FONTS,
  LATIN_FONTS,
  MONO_FONTS,
  type BaseFontSize,
  type BodyLineHeight,
  type DeepPartialFormeConfig,
  type FormeConfig,
  type HeadingTracking,
  type HeadingWeight,
  type TypeScaleRatio,
} from '@/core';
import {
  StudioField,
  StudioSegmented,
  StudioSelect,
  StudioToggle,
} from '../components/StudioControls';

export interface TypographyPillarProps {
  config: FormeConfig;
  updateConfig: (patch: DeepPartialFormeConfig) => void;
  highlightSettingId?: string | null;
}

const LATIN_OPTIONS = Object.values(LATIN_FONTS).map((f) => ({
  value: f.id,
  label: `${f.name}${f.category === 'serif' ? ' (Serif)' : ''}`,
}));

const CJK_OPTIONS = Object.values(CJK_FONTS).map((f) => ({
  value: f.id,
  label: f.name,
}));

const MONO_OPTIONS = Object.values(MONO_FONTS).map((f) => ({
  value: f.id,
  label: f.name,
}));

const BASE_SIZE_OPTIONS: readonly { value: BaseFontSize; label: string }[] = [
  { value: 13, label: '13px 紧凑' },
  { value: 14, label: '14px 标准' },
  { value: 15, label: '15px 舒适' },
  { value: 16, label: '16px 阅读' },
];

const TYPE_SCALE_OPTIONS: readonly { value: TypeScaleRatio; label: string }[] = [
  { value: 1.125, label: '1.125' },
  { value: 1.2, label: '1.20' },
  { value: 1.25, label: '1.25' },
  { value: 1.333, label: '1.333' },
];

const HEADING_WEIGHT_OPTIONS: readonly { value: HeadingWeight; label: string }[] = [
  { value: 500, label: '500 中粗' },
  { value: 600, label: '600 半粗' },
  { value: 700, label: '700 粗体' },
  { value: 800, label: '800 特粗' },
];

const HEADING_TRACKING_OPTIONS: readonly { value: HeadingTracking; label: string }[] = [
  { value: 'tight', label: '紧凑 (-0.025em)' },
  { value: 'normal', label: '标准 (-0.005em)' },
  { value: 'wide', label: '疏朗 (+0.02em)' },
];

const LINE_HEIGHT_OPTIONS: readonly { value: BodyLineHeight; label: string }[] = [
  { value: 1.5, label: '1.5 紧凑' },
  { value: 1.65, label: '1.65 均衡' },
  { value: 1.75, label: '1.75 中文长文' },
];

export function TypographyPillar({
  config,
  updateConfig,
  highlightSettingId,
}: TypographyPillarProps) {
  const latinMeta = LATIN_FONTS[config.typography.latinFont];
  const cjkMeta = CJK_FONTS[config.typography.cjkFont];
  const monoMeta = MONO_FONTS[config.typography.monoFont];

  return (
    <div className="space-y-4">
      <StudioField
        settingId="typography.latinFont"
        highlighted={highlightSettingId === 'typography.latinFont'}
        label="西文 / 英文数字字体"
        english="Latin Font"
        hint={latinMeta.description}
      >
        <StudioSelect
          ariaLabel="西文字体"
          value={config.typography.latinFont}
          options={LATIN_OPTIONS}
          onChange={(latinFont) => updateConfig({ typography: { latinFont } })}
        />
      </StudioField>

      <StudioField
        settingId="typography.cjkFont"
        highlighted={highlightSettingId === 'typography.cjkFont'}
        label="中文正文字体栈"
        english="CJK Font"
        hint={cjkMeta.description}
      >
        <StudioSelect
          ariaLabel="中文字体栈"
          value={config.typography.cjkFont}
          options={CJK_OPTIONS}
          onChange={(cjkFont) => updateConfig({ typography: { cjkFont } })}
        />
      </StudioField>

      <StudioField
        settingId="typography.monoFont"
        highlighted={highlightSettingId === 'typography.monoFont'}
        label="等宽代码字体"
        english="Mono Font"
        hint={monoMeta.description}
      >
        <StudioSelect
          ariaLabel="等宽代码字体"
          value={config.typography.monoFont}
          options={MONO_OPTIONS}
          onChange={(monoFont) => updateConfig({ typography: { monoFont } })}
        />
      </StudioField>

      <StudioField
        settingId="typography.baseSize"
        highlighted={highlightSettingId === 'typography.baseSize'}
        label="基准正文字号"
        english="Base Size"
      >
        <StudioSegmented
          ariaLabel="基准正文字号"
          value={config.typography.baseSize}
          options={BASE_SIZE_OPTIONS}
          onChange={(baseSize) => updateConfig({ typography: { baseSize } })}
        />
      </StudioField>

      <StudioField
        settingId="typography.typeScale"
        highlighted={highlightSettingId === 'typography.typeScale'}
        label="字阶比例尺"
        english="Type Scale"
        hint="控制 xs 到 4xl 标题阶梯的放大倍率。"
      >
        <StudioSegmented
          ariaLabel="字阶比例尺"
          value={config.typography.typeScale}
          options={TYPE_SCALE_OPTIONS}
          onChange={(typeScale) => updateConfig({ typography: { typeScale } })}
        />
      </StudioField>

      <StudioField
        settingId="typography.headingWeight"
        highlighted={highlightSettingId === 'typography.headingWeight'}
        label="标题字重"
        english="Heading Weight"
      >
        <StudioSegmented
          ariaLabel="标题字重"
          value={config.typography.headingWeight}
          options={HEADING_WEIGHT_OPTIONS}
          onChange={(headingWeight) => updateConfig({ typography: { headingWeight } })}
        />
      </StudioField>

      <StudioField
        settingId="typography.headingTracking"
        highlighted={highlightSettingId === 'typography.headingTracking'}
        label="标题字距"
        english="Heading Tracking"
      >
        <StudioSegmented
          ariaLabel="标题字距"
          value={config.typography.headingTracking}
          options={HEADING_TRACKING_OPTIONS}
          onChange={(headingTracking) => updateConfig({ typography: { headingTracking } })}
        />
      </StudioField>

      <StudioField
        settingId="typography.bodyLineHeight"
        highlighted={highlightSettingId === 'typography.bodyLineHeight'}
        label="正文行高"
        english="Body Line Height"
        hint="中文密度较高，1.65~1.75 可显著降低长段阅读疲劳。"
      >
        <StudioSegmented
          ariaLabel="正文行高"
          value={config.typography.bodyLineHeight}
          options={LINE_HEIGHT_OPTIONS}
          onChange={(bodyLineHeight) => updateConfig({ typography: { bodyLineHeight } })}
        />
      </StudioField>

      <div className="space-y-2 pt-1">
        <StudioToggle
          settingId="typography.tabularNums"
          highlighted={highlightSettingId === 'typography.tabularNums'}
          checked={config.typography.tabularNums}
          label="等宽数字对齐 (tabular-nums)"
          hint="确保表格金额、KPI 指标与百分比数值纵向列对齐。"
          onChange={(tabularNums) => updateConfig({ typography: { tabularNums } })}
        />

        <StudioToggle
          settingId="typography.cjkOpticalSpacing"
          highlighted={highlightSettingId === 'typography.cjkOpticalSpacing'}
          checked={config.typography.cjkOpticalSpacing}
          label="中英混排光学优化"
          hint="启用严格换行 (line-break: strict) 与中英文自动呼吸间距。"
          onChange={(cjkOpticalSpacing) =>
            updateConfig({ typography: { cjkOpticalSpacing } })
          }
        />
      </div>
    </div>
  );
}
