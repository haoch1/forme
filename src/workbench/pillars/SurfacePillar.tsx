import {
  SURFACE_PARADIGMS,
  type BorderContrast,
  type BorderWidth,
  type CardRadiusMode,
  type DeepPartialFormeConfig,
  type ElevationLevel,
  type FocusRingStyle,
  type FormeConfig,
  type RadiusToken,
} from '@/core';
import {
  StudioChipGroup,
  StudioField,
  StudioSegmented,
} from '../components/StudioControls';

export interface SurfacePillarProps {
  config: FormeConfig;
  updateConfig: (patch: DeepPartialFormeConfig) => void;
  highlightSettingId?: string | null;
}

const PARADIGM_OPTIONS = Object.values(SURFACE_PARADIGMS).map((p) => ({
  value: p.id,
  label: p.name,
  sublabel: p.englishName,
  title: p.description,
}));

const RADIUS_OPTIONS: readonly {
  value: RadiusToken;
  label: string;
  sublabel: string;
}[] = [
  { value: 'none', label: '直角', sublabel: '0px' },
  { value: 'xs', label: '极小', sublabel: '4px' },
  { value: 'sm', label: '小号', sublabel: '6px' },
  { value: 'md', label: '标准', sublabel: '8px' },
  { value: 'lg', label: '大号', sublabel: '12px' },
  { value: 'xl', label: '特大', sublabel: '16px' },
  { value: 'pill', label: '全胶囊', sublabel: '9999' },
];

const CARD_RADIUS_OPTIONS: readonly { value: CardRadiusMode; label: string }[] = [
  { value: 'sync', label: '与控件同步' },
  { value: 'larger', label: '外框放大 (+6px)' },
  { value: 'sharp', label: '卡片收锐' },
];

const BORDER_WIDTH_OPTIONS: readonly { value: BorderWidth; label: string }[] = [
  { value: 0, label: '0px' },
  { value: 1, label: '1px' },
  { value: 1.5, label: '1.5px' },
  { value: 2, label: '2px' },
];

const BORDER_CONTRAST_OPTIONS: readonly { value: BorderContrast; label: string }[] = [
  { value: 'subtle', label: '轻柔' },
  { value: 'standard', label: '标准' },
  { value: 'strong', label: '强对比' },
];

const ELEVATION_OPTIONS: readonly {
  value: ElevationLevel;
  label: string;
  sublabel: string;
}[] = [
  { value: 'none', label: '无阴影', sublabel: '扁平纯粹' },
  { value: 'subtle', label: '克制微影', sublabel: '1-2px 轻压' },
  { value: 'balanced', label: '均衡层次', sublabel: '卡片常规浮起' },
  { value: 'deep', label: '深层浮空', sublabel: '高空间立体感' },
  { value: 'colored', label: '品牌溢彩', sublabel: '主色弥散光晕' },
  { value: 'hard', label: '硬偏移', sublabel: '无模糊粗野投影' },
];

const FOCUS_RING_OPTIONS: readonly { value: FocusRingStyle; label: string }[] = [
  { value: 'offset', label: '外偏移实线' },
  { value: 'glow', label: '柔和光晕' },
  { value: 'double', label: '双环高显' },
];

export function SurfacePillar({
  config,
  updateConfig,
  highlightSettingId,
}: SurfacePillarProps) {
  const activeParadigm = SURFACE_PARADIGMS[config.surface.paradigm];

  return (
    <div className="space-y-4">
      <StudioField
        settingId="surface.paradigm"
        highlighted={highlightSettingId === 'surface.paradigm'}
        label="表面材质范式"
        english="Surface Paradigm"
        hint={`${activeParadigm.description}（适用：${activeParadigm.recommendedFor}）`}
      >
        <StudioChipGroup
          columns={2}
          value={config.surface.paradigm}
          options={PARADIGM_OPTIONS}
          onChange={(paradigm) => updateConfig({ surface: { paradigm } })}
        />
      </StudioField>

      <StudioField
        settingId="surface.radius"
        highlighted={highlightSettingId === 'surface.radius'}
        label="全局圆角基准"
        english="Border Radius"
      >
        <StudioChipGroup
          columns={4}
          value={config.surface.radius}
          options={RADIUS_OPTIONS}
          onChange={(radius) => updateConfig({ surface: { radius } })}
        />
      </StudioField>

      <StudioField
        settingId="surface.cardRadiusMode"
        highlighted={highlightSettingId === 'surface.cardRadiusMode'}
        label="卡片圆角联动模式"
        english="Card Radius Mode"
        hint="控制容器卡片相对于按钮与输入框圆角的嵌套比例。"
      >
        <StudioSegmented
          ariaLabel="卡片圆角联动模式"
          value={config.surface.cardRadiusMode}
          options={CARD_RADIUS_OPTIONS}
          onChange={(cardRadiusMode) => updateConfig({ surface: { cardRadiusMode } })}
        />
      </StudioField>

      <StudioField
        settingId="surface.borderWidth"
        highlighted={highlightSettingId === 'surface.borderWidth'}
        label="边框线宽"
        english="Border Width"
      >
        <StudioSegmented
          ariaLabel="边框线宽"
          value={config.surface.borderWidth}
          options={BORDER_WIDTH_OPTIONS}
          onChange={(borderWidth) => updateConfig({ surface: { borderWidth } })}
        />
      </StudioField>

      <StudioField
        settingId="surface.borderContrast"
        highlighted={highlightSettingId === 'surface.borderContrast'}
        label="边框对比强度"
        english="Border Contrast"
        hint="WCAG 1.4.11 建议交互表单边框维持 3:1 以上明暗差。"
      >
        <StudioSegmented
          ariaLabel="边框对比强度"
          value={config.surface.borderContrast}
          options={BORDER_CONTRAST_OPTIONS}
          onChange={(borderContrast) => updateConfig({ surface: { borderContrast } })}
        />
      </StudioField>

      <StudioField
        settingId="surface.elevation"
        highlighted={highlightSettingId === 'surface.elevation'}
        label="投影层次强度"
        english="Elevation"
      >
        <StudioChipGroup
          columns={2}
          value={config.surface.elevation}
          options={ELEVATION_OPTIONS}
          onChange={(elevation) => updateConfig({ surface: { elevation } })}
        />
      </StudioField>

      <StudioField
        settingId="surface.focusRing"
        highlighted={highlightSettingId === 'surface.focusRing'}
        label="键盘聚焦环风格"
        english="Focus Ring"
        hint="在预览画布中使用 Tab 键聚焦按钮或输入框可实时体验。"
      >
        <StudioSegmented
          ariaLabel="键盘聚焦环风格"
          value={config.surface.focusRing}
          options={FOCUS_RING_OPTIONS}
          onChange={(focusRing) => updateConfig({ surface: { focusRing } })}
        />
      </StudioField>
    </div>
  );
}
