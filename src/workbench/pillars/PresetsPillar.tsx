import { useState } from 'react';
import {
  ECOSYSTEM_META,
  sanitizeTokenPrefix,
  type CssStrategy,
  type DeepPartialFormeConfig,
  type EcosystemId,
  type FormeConfig,
  type FrameworkId,
  type WcagTarget,
} from '@/core';
import {
  PresetCardsGrid,
  StudioChipGroup,
  StudioField,
  StudioSegmented,
  StudioSelect,
  StudioTextInput,
} from '../components/StudioControls';

export interface PillarPanelProps {
  config: FormeConfig;
  updateConfig: (patch: DeepPartialFormeConfig) => void;
  applyPreset: (presetId: string) => void;
  onEcosystemSelect?: (ecosystem: EcosystemId) => void;
  highlightSettingId?: string | null;
}

const ECOSYSTEM_OPTIONS = Object.values(ECOSYSTEM_META).map((eco) => ({
  value: eco.id,
  label: eco.id === 'universal' ? '通用 CSS 变量 (Universal)' : eco.name,
}));

const FRAMEWORK_OPTIONS: readonly { value: FrameworkId; label: string }[] = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue 3' },
  { value: 'svelte', label: 'Svelte' },
  { value: 'solid', label: 'Solid' },
  { value: 'agnostic', label: '通用' },
];

const CSS_STRATEGY_OPTIONS: readonly {
  value: CssStrategy;
  label: string;
  sublabel: string;
}[] = [
  { value: 'tailwind-v4', label: 'Tailwind v4', sublabel: '@theme inline' },
  { value: 'css-vars', label: '原生 CSS 变量', sublabel: ':root + [data-theme]' },
  { value: 'css-modules', label: 'CSS Modules', sublabel: '局部作用域映射' },
  { value: 'unocss', label: 'UnoCSS', sublabel: '预设原子化主题' },
];

const WCAG_OPTIONS: readonly { value: WcagTarget; label: string }[] = [
  { value: 'AA', label: 'WCAG AA (≥ 4.5:1)' },
  { value: 'AAA', label: 'WCAG AAA (≥ 7.0:1)' },
];

export function PresetsPillar({
  config,
  updateConfig,
  applyPreset,
  onEcosystemSelect,
  highlightSettingId,
}: PillarPanelProps) {
  const [draftPrefix, setDraftPrefix] = useState<string | null>(null);
  const eco = ECOSYSTEM_META[config.meta.ecosystem];
  const prefixDisplay = draftPrefix ?? config.engineering.tokenPrefix;
  const sanitizedPreview = sanitizeTokenPrefix(prefixDisplay);

  return (
    <div className="space-y-4">
      <StudioField
        settingId="meta.presetId"
        highlighted={highlightSettingId === 'meta.presetId'}
        label="设计系统基底预设"
        english="12 Presets"
        hint="一键切换不同设计流派，所有令牌与组件行为将协同更新。"
      >
        <PresetCardsGrid
          activePresetId={config.meta.presetId}
          onSelect={applyPreset}
        />
      </StudioField>

      <StudioField
        settingId="meta.projectName"
        highlighted={highlightSettingId === 'meta.projectName'}
        label="项目名称"
        english="Project Name"
        hint="用于导出文档标题、package.json 包名及 Starter ZIP 文件名。"
      >
        <StudioTextInput
          ariaLabel="项目名称"
          value={config.meta.projectName}
          maxLength={64}
          placeholder="例如：Forme Workspace"
          onChange={(projectName) => updateConfig({ meta: { projectName } })}
        />
      </StudioField>

      <StudioField
        settingId="meta.ecosystem"
        highlighted={highlightSettingId === 'meta.ecosystem'}
        label="目标组件生态"
        english="Target Ecosystem"
        rightSlot={
          <span className="rounded border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] px-1.5 py-0.5 text-[10.5px] text-[var(--studio-fg-muted)]">
            {eco.badge}
          </span>
        }
        hint={`${eco.packageName} — ${eco.description}`}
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

      <StudioField
        settingId="meta.framework"
        highlighted={highlightSettingId === 'meta.framework'}
        label="目标前端框架"
        english="Framework"
        hint="约束文档指令与适配器模板的默认框架语法。"
      >
        <StudioSegmented
          ariaLabel="目标前端框架"
          value={config.meta.framework}
          options={FRAMEWORK_OPTIONS}
          onChange={(framework) => updateConfig({ meta: { framework } })}
        />
      </StudioField>

      <StudioField
        settingId="engineering.cssStrategy"
        highlighted={highlightSettingId === 'engineering.cssStrategy'}
        label="样式输出策略"
        english="CSS Strategy"
      >
        <StudioChipGroup
          columns={2}
          value={config.engineering.cssStrategy}
          options={CSS_STRATEGY_OPTIONS}
          onChange={(cssStrategy) => updateConfig({ engineering: { cssStrategy } })}
        />
      </StudioField>

      <StudioField
        settingId="engineering.tokenPrefix"
        highlighted={highlightSettingId === 'engineering.tokenPrefix'}
        label="CSS 变量前缀"
        english="Token Prefix"
        rightSlot={
          <code className="rounded bg-[var(--studio-surface-muted)] px-1.5 py-0.5 font-mono text-[10.5px] text-[var(--studio-fg-muted)]">
            --{sanitizedPreview}-*
          </code>
        }
        hint="仅允许小写字母、数字与短横线，避免与宿主样式冲突。"
      >
        <input
          type="text"
          aria-label="CSS 变量前缀"
          value={prefixDisplay}
          maxLength={24}
          onFocus={() => setDraftPrefix(config.engineering.tokenPrefix)}
          onChange={(e) => {
            const raw = e.target.value;
            setDraftPrefix(raw);
            if (!raw.endsWith('-')) {
              updateConfig({ engineering: { tokenPrefix: sanitizeTokenPrefix(raw) } });
            }
          }}
          onBlur={() => {
            if (draftPrefix !== null) {
              updateConfig({
                engineering: { tokenPrefix: sanitizeTokenPrefix(draftPrefix) },
              });
              setDraftPrefix(null);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && draftPrefix !== null) {
              updateConfig({
                engineering: { tokenPrefix: sanitizeTokenPrefix(draftPrefix) },
              });
              setDraftPrefix(null);
              e.currentTarget.blur();
            }
          }}
          className="h-8 w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 font-mono text-[12.5px] text-[var(--studio-fg)] hover:border-[var(--studio-border-strong)] focus:border-[var(--studio-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--studio-ring)]"
        />
      </StudioField>

      <StudioField
        settingId="engineering.wcagTarget"
        highlighted={highlightSettingId === 'engineering.wcagTarget'}
        label="WCAG 无障碍合规模板"
        english="WCAG Target"
        hint="AAA 级别会自动加深实心按钮与次级文字对比度至 7.0:1 以上。"
      >
        <StudioSegmented
          ariaLabel="WCAG 无障碍合规模板"
          value={config.engineering.wcagTarget}
          options={WCAG_OPTIONS}
          onChange={(wcagTarget) => updateConfig({ engineering: { wcagTarget } })}
        />
      </StudioField>
    </div>
  );
}
