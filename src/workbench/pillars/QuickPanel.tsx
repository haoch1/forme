import { Shuffle } from 'lucide-react';
import {
  CJK_FONTS,
  ECOSYSTEM_META,
  LATIN_FONTS,
  SURFACE_PARADIGMS,
  type BaseFontSize,
  type ColorMode,
  type DeepPartialFormeConfig,
  type DensityLevel,
  type EcosystemId,
  type FormeConfig,
  type RadiusToken,
} from '@/core';
import {
  OklchColorPicker,
  PresetCardsGrid,
  StudioChipGroup,
  StudioField,
  StudioSegmented,
  StudioSelect,
} from '../components/StudioControls';

export interface QuickPanelProps {
  config: FormeConfig;
  updateConfig: (patch: DeepPartialFormeConfig) => void;
  applyPreset: (presetId: string) => void;
  onRandomize?: () => void;
  onEcosystemSelect?: (ecosystem: EcosystemId) => void;
  onSwitchToExpert: () => void;
}

const ECOSYSTEM_OPTIONS = Object.values(ECOSYSTEM_META).map((eco) => ({
  value: eco.id,
  label: eco.id === 'universal' ? '通用 CSS 变量 (Universal)' : eco.name,
}));

const MODE_OPTIONS: readonly { value: ColorMode; label: string }[] = [
  { value: 'light', label: '亮色 Light' },
  { value: 'dark', label: '暗色 Dark' },
];

const LATIN_OPTIONS = Object.values(LATIN_FONTS).map((f) => ({
  value: f.id,
  label: f.name,
}));

const CJK_OPTIONS = Object.values(CJK_FONTS).map((f) => ({
  value: f.id,
  label: f.name,
}));

const BASE_SIZE_OPTIONS: readonly { value: BaseFontSize; label: string }[] = [
  { value: 13, label: '13px' },
  { value: 14, label: '14px' },
  { value: 15, label: '15px' },
  { value: 16, label: '16px' },
];

const PARADIGM_OPTIONS = Object.values(SURFACE_PARADIGMS).map((p) => ({
  value: p.id,
  label: p.name,
  sublabel: p.englishName,
}));

const RADIUS_OPTIONS: readonly { value: RadiusToken; label: string }[] = [
  { value: 'none', label: '0' },
  { value: 'xs', label: '4' },
  { value: 'sm', label: '6' },
  { value: 'md', label: '8' },
  { value: 'lg', label: '12' },
  { value: 'xl', label: '16' },
  { value: 'pill', label: '胶囊' },
];

const DENSITY_OPTIONS: readonly { value: DensityLevel; label: string }[] = [
  { value: 'compact', label: '紧凑' },
  { value: 'comfortable', label: '舒适' },
  { value: 'spacious', label: '宽松' },
];

export function QuickPanel({
  config,
  updateConfig,
  applyPreset,
  onRandomize,
  onEcosystemSelect,
  onSwitchToExpert,
}: QuickPanelProps) {
  const eco = ECOSYSTEM_META[config.meta.ecosystem];

  return (
    <div className="space-y-3.5">
      {/* Section 1: Curated Presets + Quick Actions */}
      <StudioField
        label="设计风格预设"
        rightSlot={
          <div className="flex items-center gap-1.5">
            {onRandomize && (
              <button
                type="button"
                onClick={onRandomize}
                title="灵感随机生成和谐配色与材质"
                aria-label="灵感随机生成和谐配色与材质"
                className="inline-flex h-5.5 items-center gap-1 rounded px-1.5 text-[11px] font-medium text-[var(--studio-fg-muted)] transition-colors hover:bg-[var(--studio-hover)] hover:text-[var(--studio-fg)] cursor-pointer"
              >
                <Shuffle size={11.5} />
                <span>随机</span>
              </button>
            )}
            <button
              type="button"
              onClick={onSwitchToExpert}
              className="text-[11px] font-medium text-[var(--studio-fg-muted)] hover:text-[var(--studio-fg)] hover:underline cursor-pointer"
            >
              7 支柱 →
            </button>
          </div>
        }
      >
        <PresetCardsGrid
          compact
          activePresetId={config.meta.presetId}
          onSelect={applyPreset}
        />
      </StudioField>

      {/* Section 2: Stack, Mode & Primary Color */}
      <div className="space-y-3.5 border-t border-[var(--studio-border)] pt-3.5">
        <StudioField
          label="目标组件生态"
          rightSlot={
            <span className="text-[10.5px] font-medium text-[var(--studio-fg-subtle)]">
              {eco.badge}
            </span>
          }
          hint={eco.description}
        >
          <StudioSelect
            ariaLabel="目标组件生态"
            value={config.meta.ecosystem}
            options={ECOSYSTEM_OPTIONS}
            onChange={(ecosystem) => {
              updateConfig({ meta: { ecosystem } });
              onEcosystemSelect?.(ecosystem);
            }}
          />
        </StudioField>

        <StudioField label="预览明暗模式">
          <StudioSegmented
            ariaLabel="预览明暗模式"
            value={config.color.mode}
            options={MODE_OPTIONS}
            onChange={(mode) => updateConfig({ color: { mode } })}
          />
        </StudioField>

        <StudioField label="品牌主色" english="OKLCH">
          <OklchColorPicker
            compact
            primary={config.color.primary}
            onChange={(primary) => updateConfig({ color: { primary } })}
          />
        </StudioField>
      </div>

      {/* Section 3: Typography (Unboxed, Hairline Separated) */}
      <div className="space-y-2.5 border-t border-[var(--studio-border)] pt-3.5">
        <div className="flex items-baseline justify-between">
          <span className="text-[12.5px] font-medium text-[var(--studio-fg)]">
            中英混排字体
          </span>
          <span className="text-[11px] text-[var(--studio-fg-subtle)]">
            Typography
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <span className="text-[11px] text-[var(--studio-fg-subtle)]">西文字体</span>
            <StudioSelect
              ariaLabel="西文字体"
              value={config.typography.latinFont}
              options={LATIN_OPTIONS}
              onChange={(latinFont) => updateConfig({ typography: { latinFont } })}
            />
          </div>
          <div className="space-y-1">
            <span className="text-[11px] text-[var(--studio-fg-subtle)]">中文字体</span>
            <StudioSelect
              ariaLabel="中文字体"
              value={config.typography.cjkFont}
              options={CJK_OPTIONS}
              onChange={(cjkFont) => updateConfig({ typography: { cjkFont } })}
            />
          </div>
        </div>
        <div className="space-y-1">
          <span className="text-[11px] text-[var(--studio-fg-subtle)]">基准字号</span>
          <StudioSegmented
            ariaLabel="基准字号"
            value={config.typography.baseSize}
            options={BASE_SIZE_OPTIONS}
            onChange={(baseSize) => updateConfig({ typography: { baseSize } })}
          />
        </div>
      </div>

      {/* Section 4: Surface & Layout */}
      <div className="space-y-3.5 border-t border-[var(--studio-border)] pt-3.5">
        <StudioField label="表面材质范式" english="Paradigm">
          <StudioChipGroup
            columns={3}
            value={config.surface.paradigm}
            options={PARADIGM_OPTIONS}
            onChange={(paradigm) => updateConfig({ surface: { paradigm } })}
          />
        </StudioField>

        <StudioField label="圆角基准 (px)" english="Radius">
          <StudioSegmented
            ariaLabel="圆角基准"
            value={config.surface.radius}
            options={RADIUS_OPTIONS}
            onChange={(radius) => updateConfig({ surface: { radius } })}
          />
        </StudioField>

        <StudioField label="空间密度" english="Density">
          <StudioSegmented
            ariaLabel="空间密度"
            value={config.layout.density}
            options={DENSITY_OPTIONS}
            onChange={(density) => updateConfig({ layout: { density } })}
          />
        </StudioField>
      </div>
    </div>
  );
}
