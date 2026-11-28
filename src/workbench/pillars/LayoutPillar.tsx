import type {
  CardPaddingLevel,
  DeepPartialFormeConfig,
  DensityLevel,
  FormeConfig,
  MaxContentWidth,
  PagePaddingLevel,
  ShellLayout,
  SidebarWidth,
  SpacingUnit,
} from '@/core';
import {
  StudioChipGroup,
  StudioField,
  StudioSegmented,
} from '../components/StudioControls';

export interface LayoutPillarProps {
  config: FormeConfig;
  updateConfig: (patch: DeepPartialFormeConfig) => void;
  highlightSettingId?: string | null;
}

const DENSITY_OPTIONS: readonly { value: DensityLevel; label: string }[] = [
  { value: 'compact', label: '紧凑 (0.85×)' },
  { value: 'comfortable', label: '舒适 (1.0×)' },
  { value: 'spacious', label: '宽松 (1.2×)' },
];

const SPACING_UNIT_OPTIONS: readonly { value: SpacingUnit; label: string }[] = [
  { value: 3, label: '3px 精密' },
  { value: 4, label: '4px 标准' },
  { value: 5, label: '5px 宽裕' },
];

const SHELL_OPTIONS: readonly {
  value: ShellLayout;
  label: string;
  sublabel: string;
}[] = [
  { value: 'sidebar', label: '经典侧边栏', sublabel: 'Sidebar' },
  { value: 'topnav', label: '顶部导航', sublabel: 'Top Navigation' },
  { value: 'hybrid', label: '顶栏+侧栏混合', sublabel: 'Hybrid Shell' },
  { value: 'rail', label: '极窄图标轨', sublabel: 'Compact Rail' },
  { value: 'centered', label: '居中阅读流', sublabel: 'Centered' },
];

const SIDEBAR_WIDTH_OPTIONS: readonly { value: SidebarWidth; label: string }[] = [
  { value: 220, label: '220px' },
  { value: 240, label: '240px' },
  { value: 260, label: '260px' },
  { value: 280, label: '280px' },
];

const MAX_WIDTH_OPTIONS: readonly {
  value: MaxContentWidth;
  label: string;
  sublabel: string;
}[] = [
  { value: 1024, label: '1024px', sublabel: '阅读窄版' },
  { value: 1200, label: '1200px', sublabel: '经典容器' },
  { value: 1280, label: '1280px', sublabel: '现代后台' },
  { value: 1440, label: '1440px', sublabel: '宽屏驾驶舱' },
  { value: 'fluid', label: '100%', sublabel: '全幅流式' },
];

const PAGE_PADDING_OPTIONS: readonly { value: PagePaddingLevel; label: string }[] = [
  { value: 'compact', label: '紧凑 16px' },
  { value: 'standard', label: '标准 24px' },
  { value: 'generous', label: '充裕 36px' },
];

const CARD_PADDING_OPTIONS: readonly { value: CardPaddingLevel; label: string }[] = [
  { value: 'compact', label: '紧凑 14px' },
  { value: 'balanced', label: '均衡 20px' },
  { value: 'airy', label: '通透 28px' },
];

export function LayoutPillar({
  config,
  updateConfig,
  highlightSettingId,
}: LayoutPillarProps) {
  return (
    <div className="space-y-4">
      <StudioField
        settingId="layout.density"
        highlighted={highlightSettingId === 'layout.density'}
        label="全局空间密度"
        english="Density"
        hint="联动控件高度 (28~48px)、页边距与卡片内部呼吸空间。"
      >
        <StudioSegmented
          ariaLabel="全局空间密度"
          value={config.layout.density}
          options={DENSITY_OPTIONS}
          onChange={(density) => updateConfig({ layout: { density } })}
        />
      </StudioField>

      <StudioField
        settingId="layout.spacingUnit"
        highlighted={highlightSettingId === 'layout.spacingUnit'}
        label="原子间距基准单位"
        english="Spacing Unit"
      >
        <StudioSegmented
          ariaLabel="原子间距基准单位"
          value={config.layout.spacingUnit}
          options={SPACING_UNIT_OPTIONS}
          onChange={(spacingUnit) => updateConfig({ layout: { spacingUnit } })}
        />
      </StudioField>

      <StudioField
        settingId="layout.shell"
        highlighted={highlightSettingId === 'layout.shell'}
        label="应用壳层结构"
        english="App Shell"
        hint="影响总览画布与应用样板中的导航架构呈现方式。"
      >
        <StudioChipGroup
          columns={2}
          value={config.layout.shell}
          options={SHELL_OPTIONS}
          onChange={(shell) => updateConfig({ layout: { shell } })}
        />
      </StudioField>

      <StudioField
        settingId="layout.sidebarWidth"
        highlighted={highlightSettingId === 'layout.sidebarWidth'}
        label="侧边栏宽度"
        english="Sidebar Width"
      >
        <StudioSegmented
          ariaLabel="侧边栏宽度"
          value={config.layout.sidebarWidth}
          options={SIDEBAR_WIDTH_OPTIONS}
          onChange={(sidebarWidth) => updateConfig({ layout: { sidebarWidth } })}
        />
      </StudioField>

      <StudioField
        settingId="layout.maxContentWidth"
        highlighted={highlightSettingId === 'layout.maxContentWidth'}
        label="内容区最大宽度"
        english="Max Content Width"
      >
        <StudioChipGroup
          columns={3}
          value={config.layout.maxContentWidth}
          options={MAX_WIDTH_OPTIONS}
          onChange={(maxContentWidth) => updateConfig({ layout: { maxContentWidth } })}
        />
      </StudioField>

      <StudioField
        settingId="layout.pagePadding"
        highlighted={highlightSettingId === 'layout.pagePadding'}
        label="页面外边距规格"
        english="Page Padding"
      >
        <StudioSegmented
          ariaLabel="页面外边距规格"
          value={config.layout.pagePadding}
          options={PAGE_PADDING_OPTIONS}
          onChange={(pagePadding) => updateConfig({ layout: { pagePadding } })}
        />
      </StudioField>

      <StudioField
        settingId="layout.cardPadding"
        highlighted={highlightSettingId === 'layout.cardPadding'}
        label="卡片内边距规格"
        english="Card Padding"
      >
        <StudioSegmented
          ariaLabel="卡片内边距规格"
          value={config.layout.cardPadding}
          options={CARD_PADDING_OPTIONS}
          onChange={(cardPadding) => updateConfig({ layout: { cardPadding } })}
        />
      </StudioField>
    </div>
  );
}
