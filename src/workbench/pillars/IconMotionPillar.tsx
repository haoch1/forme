import {
  ICON_LIBRARIES,
  type DeepPartialFormeConfig,
  type FormeConfig,
  type IconSize,
  type IconStroke,
  type MotionProfile,
  type SkeletonStyle,
} from '@/core';
import {
  StudioChipGroup,
  StudioField,
  StudioSegmented,
  StudioToggle,
} from '../components/StudioControls';

export interface IconMotionPillarProps {
  config: FormeConfig;
  updateConfig: (patch: DeepPartialFormeConfig) => void;
  highlightSettingId?: string | null;
}

const ICON_LIB_OPTIONS = Object.values(ICON_LIBRARIES).map((lib) => ({
  value: lib.id,
  label: lib.name.replace(' Icons', ''),
  sublabel: lib.packageName,
  title: lib.description,
}));

const ICON_STROKE_OPTIONS: readonly { value: IconStroke; label: string }[] = [
  { value: 1.25, label: '1.25px' },
  { value: 1.5, label: '1.5px' },
  { value: 1.75, label: '1.75px' },
  { value: 2, label: '2.0px' },
];

const ICON_SIZE_OPTIONS: readonly { value: IconSize; label: string }[] = [
  { value: 14, label: '14px' },
  { value: 16, label: '16px' },
  { value: 18, label: '18px' },
  { value: 20, label: '20px' },
];

const MOTION_PROFILE_OPTIONS: readonly {
  value: MotionProfile;
  label: string;
  sublabel: string;
}[] = [
  { value: 'snappy', label: '利落 Snappy', sublabel: '110~240ms' },
  { value: 'smooth', label: '顺滑 Smooth', sublabel: '160~340ms' },
  { value: 'spring', label: '弹性 Spring', sublabel: '过冲弹性曲线' },
  { value: 'calm', label: '沉稳 Calm', sublabel: '220~480ms' },
  { value: 'none', label: '无动效 None', sublabel: '0ms 即时切换' },
];

const SKELETON_OPTIONS: readonly { value: SkeletonStyle; label: string }[] = [
  { value: 'shimmer', label: '流光扫过 Shimmer' },
  { value: 'pulse', label: '呼吸脉冲 Pulse' },
  { value: 'static', label: '静态占位 Static' },
];

export function IconMotionPillar({
  config,
  updateConfig,
  highlightSettingId,
}: IconMotionPillarProps) {
  const activeLib = ICON_LIBRARIES[config.iconMotion.iconLibrary];

  return (
    <div className="space-y-4">
      <StudioField
        settingId="iconMotion.iconLibrary"
        highlighted={highlightSettingId === 'iconMotion.iconLibrary'}
        label="推荐图标库体系"
        english="Icon Library"
        hint={`${activeLib.style} — ${activeLib.description}`}
      >
        <StudioChipGroup
          columns={2}
          value={config.iconMotion.iconLibrary}
          options={ICON_LIB_OPTIONS}
          onChange={(iconLibrary) => updateConfig({ iconMotion: { iconLibrary } })}
        />
      </StudioField>

      <StudioField
        settingId="iconMotion.iconStroke"
        highlighted={highlightSettingId === 'iconMotion.iconStroke'}
        label="图标描边粗细"
        english="Icon Stroke"
      >
        <StudioSegmented
          ariaLabel="图标描边粗细"
          value={config.iconMotion.iconStroke}
          options={ICON_STROKE_OPTIONS}
          onChange={(iconStroke) => updateConfig({ iconMotion: { iconStroke } })}
        />
      </StudioField>

      <StudioField
        settingId="iconMotion.iconSize"
        highlighted={highlightSettingId === 'iconMotion.iconSize'}
        label="默认图标尺寸"
        english="Icon Size"
      >
        <StudioSegmented
          ariaLabel="默认图标尺寸"
          value={config.iconMotion.iconSize}
          options={ICON_SIZE_OPTIONS}
          onChange={(iconSize) => updateConfig({ iconMotion: { iconSize } })}
        />
      </StudioField>

      <StudioField
        settingId="iconMotion.motionProfile"
        highlighted={highlightSettingId === 'iconMotion.motionProfile'}
        label="动效曲线特征"
        english="Motion Profile"
      >
        <StudioChipGroup
          columns={2}
          value={config.iconMotion.motionProfile}
          options={MOTION_PROFILE_OPTIONS}
          onChange={(motionProfile) => updateConfig({ iconMotion: { motionProfile } })}
        />
      </StudioField>

      <div className="space-y-2">
        <StudioToggle
          settingId="iconMotion.activeScale"
          highlighted={highlightSettingId === 'iconMotion.activeScale'}
          checked={config.iconMotion.activeScale}
          label="按压微缩反馈 (scale 0.97)"
          hint="按钮或交互卡片在按下瞬间产生细腻物理下沉感。"
          onChange={(activeScale) => updateConfig({ iconMotion: { activeScale } })}
        />

        <StudioToggle
          settingId="iconMotion.hoverLift"
          highlighted={highlightSettingId === 'iconMotion.hoverLift'}
          checked={config.iconMotion.hoverLift}
          label="悬浮轻浮起反馈 (-2px)"
          hint="鼠标悬停可交互容器时微幅上移并加强层次。"
          onChange={(hoverLift) => updateConfig({ iconMotion: { hoverLift } })}
        />

        <StudioToggle
          settingId="engineering.respectReducedMotion"
          highlighted={highlightSettingId === 'engineering.respectReducedMotion'}
          checked={config.engineering.respectReducedMotion}
          label="遵循系统减弱动态偏好"
          hint="导出的 CSS 自动生成 prefers-reduced-motion: reduce 回退规则。"
          onChange={(respectReducedMotion) =>
            updateConfig({ engineering: { respectReducedMotion } })
          }
        />
      </div>

      <StudioField
        settingId="iconMotion.skeletonStyle"
        highlighted={highlightSettingId === 'iconMotion.skeletonStyle'}
        label="骨架屏加载风格"
        english="Skeleton Style"
      >
        <StudioSegmented
          ariaLabel="骨架屏加载风格"
          value={config.iconMotion.skeletonStyle}
          options={SKELETON_OPTIONS}
          onChange={(skeletonStyle) => updateConfig({ iconMotion: { skeletonStyle } })}
        />
      </StudioField>
    </div>
  );
}
