import type {
  ButtonVariant,
  DeepPartialFormeConfig,
  EmptyStateStyle,
  ErrorPlacement,
  FormeConfig,
  InputVariant,
  LabelPlacement,
  ModalBackdrop,
  RequiredIndicator,
  TabStyle,
  ToastPosition,
  ToastStyle,
  ValidationTiming,
} from '@/core';
import {
  StudioChipGroup,
  StudioField,
  StudioSegmented,
  StudioToggle,
} from '../components/StudioControls';

export interface ComponentsPillarProps {
  config: FormeConfig;
  updateConfig: (patch: DeepPartialFormeConfig) => void;
  highlightSettingId?: string | null;
}

const BUTTON_VARIANTS: readonly {
  value: ButtonVariant;
  label: string;
  sublabel: string;
}[] = [
  { value: 'solid', label: '实心填充', sublabel: 'Solid' },
  { value: 'soft', label: '柔和浅底', sublabel: 'Soft' },
  { value: 'gradient', label: '微渐变光泽', sublabel: 'Gradient' },
  { value: 'outline', label: '清晰描边', sublabel: 'Outline' },
  { value: 'shadowed', label: '投影浮起', sublabel: 'Shadowed' },
];

const INPUT_VARIANTS: readonly { value: InputVariant; label: string }[] = [
  { value: 'outlined', label: '全描边' },
  { value: 'filled', label: '柔底填充' },
  { value: 'underlined', label: '极简底线' },
];

const LABEL_PLACEMENT_OPTIONS: readonly { value: LabelPlacement; label: string }[] = [
  { value: 'top', label: '顶部垂直排列' },
  { value: 'left', label: '左侧水平对齐' },
];

const REQUIRED_OPTIONS: readonly { value: RequiredIndicator; label: string }[] = [
  { value: 'asterisk', label: '星号 *' },
  { value: 'optional-tag', label: '标注「选填」' },
  { value: 'dot', label: '色点提示' },
];

const VALIDATION_OPTIONS: readonly { value: ValidationTiming; label: string }[] = [
  { value: 'blur', label: '失焦校验' },
  { value: 'submit', label: '提交时校验' },
  { value: 'change', label: '实时输入校验' },
];

const ERROR_PLACEMENT_OPTIONS: readonly { value: ErrorPlacement; label: string }[] = [
  { value: 'inline', label: '行内下方' },
  { value: 'tooltip', label: '气泡浮层' },
  { value: 'summary', label: '顶部错误汇总' },
];

const TAB_STYLE_OPTIONS: readonly { value: TabStyle; label: string }[] = [
  { value: 'underline', label: '底划线' },
  { value: 'pill', label: '胶囊滑块' },
  { value: 'card', label: '卡片页签' },
  { value: 'ghost', label: '极简透明' },
];

const TOAST_POSITIONS: readonly {
  value: ToastPosition;
  label: string;
  sublabel: string;
}[] = [
  { value: 'top-right', label: '右上角', sublabel: 'Top Right' },
  { value: 'top-center', label: '顶部居中', sublabel: 'Top Center' },
  { value: 'bottom-right', label: '右下角', sublabel: 'Bottom Right' },
  { value: 'bottom-center', label: '底部居中', sublabel: 'Bottom Center' },
];

const TOAST_STYLES: readonly { value: ToastStyle; label: string }[] = [
  { value: 'rich', label: '全彩富样式' },
  { value: 'neutral', label: '中性极简' },
  { value: 'accent-bar', label: '左侧强调条' },
];

const MODAL_BACKDROPS: readonly { value: ModalBackdrop; label: string }[] = [
  { value: 'dimmed', label: '深暗遮罩' },
  { value: 'blurred', label: '毛玻璃模糊' },
  { value: 'light', label: '轻透遮罩' },
];

const EMPTY_STATES: readonly { value: EmptyStateStyle; label: string }[] = [
  { value: 'illustrated', label: '插画引导' },
  { value: 'minimal', label: '极简文案' },
  { value: 'action-card', label: '动作卡片' },
];

export function ComponentsPillar({
  config,
  updateConfig,
  highlightSettingId,
}: ComponentsPillarProps) {
  return (
    <div className="space-y-4">
      <StudioField
        settingId="components.buttonVariant"
        highlighted={highlightSettingId === 'components.buttonVariant'}
        label="主按钮默认变体"
        english="Button Variant"
      >
        <StudioChipGroup
          columns={2}
          value={config.components.buttonVariant}
          options={BUTTON_VARIANTS}
          onChange={(buttonVariant) => updateConfig({ components: { buttonVariant } })}
        />
      </StudioField>

      <StudioField
        settingId="components.inputVariant"
        highlighted={highlightSettingId === 'components.inputVariant'}
        label="输入框视觉样式"
        english="Input Variant"
      >
        <StudioSegmented
          ariaLabel="输入框视觉样式"
          value={config.components.inputVariant}
          options={INPUT_VARIANTS}
          onChange={(inputVariant) => updateConfig({ components: { inputVariant } })}
        />
      </StudioField>

      <StudioField
        settingId="components.labelPlacement"
        highlighted={highlightSettingId === 'components.labelPlacement'}
        label="表单标签布局"
        english="Label Placement"
      >
        <StudioSegmented
          ariaLabel="表单标签布局"
          value={config.components.labelPlacement}
          options={LABEL_PLACEMENT_OPTIONS}
          onChange={(labelPlacement) => updateConfig({ components: { labelPlacement } })}
        />
      </StudioField>

      <StudioField
        settingId="components.requiredIndicator"
        highlighted={highlightSettingId === 'components.requiredIndicator'}
        label="必填字段标识"
        english="Required Indicator"
      >
        <StudioSegmented
          ariaLabel="必填字段标识"
          value={config.components.requiredIndicator}
          options={REQUIRED_OPTIONS}
          onChange={(requiredIndicator) =>
            updateConfig({ components: { requiredIndicator } })
          }
        />
      </StudioField>

      <StudioField
        settingId="components.validationTiming"
        highlighted={highlightSettingId === 'components.validationTiming'}
        label="表单校验时机"
        english="Validation Timing"
      >
        <StudioSegmented
          ariaLabel="表单校验时机"
          value={config.components.validationTiming}
          options={VALIDATION_OPTIONS}
          onChange={(validationTiming) =>
            updateConfig({ components: { validationTiming } })
          }
        />
      </StudioField>

      <StudioField
        settingId="components.errorPlacement"
        highlighted={highlightSettingId === 'components.errorPlacement'}
        label="错误提示呈现方式"
        english="Error Placement"
      >
        <StudioSegmented
          ariaLabel="错误提示呈现方式"
          value={config.components.errorPlacement}
          options={ERROR_PLACEMENT_OPTIONS}
          onChange={(errorPlacement) => updateConfig({ components: { errorPlacement } })}
        />
      </StudioField>

      <StudioField
        settingId="components.tabStyle"
        highlighted={highlightSettingId === 'components.tabStyle'}
        label="选项卡样式"
        english="Tab Style"
      >
        <StudioSegmented
          ariaLabel="选项卡样式"
          value={config.components.tabStyle}
          options={TAB_STYLE_OPTIONS}
          onChange={(tabStyle) => updateConfig({ components: { tabStyle } })}
        />
      </StudioField>

      <div className="space-y-2">
        <StudioToggle
          settingId="components.tableZebra"
          highlighted={highlightSettingId === 'components.tableZebra'}
          checked={config.components.tableZebra}
          label="表格斑马条纹 (Zebra Stripes)"
          hint="奇数行叠加微弱底色，提升宽表格横向扫视准确性。"
          onChange={(tableZebra) => updateConfig({ components: { tableZebra } })}
        />

        <StudioToggle
          settingId="components.tableVerticalBorder"
          highlighted={highlightSettingId === 'components.tableVerticalBorder'}
          checked={config.components.tableVerticalBorder}
          label="表格垂直列分割线"
          hint="适合财务对账与高密度 B 端数据网格。"
          onChange={(tableVerticalBorder) =>
            updateConfig({ components: { tableVerticalBorder } })
          }
        />

        <StudioToggle
          settingId="components.tableStickyHeader"
          highlighted={highlightSettingId === 'components.tableStickyHeader'}
          checked={config.components.tableStickyHeader}
          label="表格吸顶表头 (Sticky Header)"
          hint="纵向滚动长列表时冻结表头字段名称。"
          onChange={(tableStickyHeader) =>
            updateConfig({ components: { tableStickyHeader } })
          }
        />
      </div>

      <StudioField
        settingId="components.toastPosition"
        highlighted={highlightSettingId === 'components.toastPosition'}
        label="Toast 通知位置"
        english="Toast Position"
      >
        <StudioChipGroup
          columns={2}
          value={config.components.toastPosition}
          options={TOAST_POSITIONS}
          onChange={(toastPosition) => updateConfig({ components: { toastPosition } })}
        />
      </StudioField>

      <StudioField
        settingId="components.toastStyle"
        highlighted={highlightSettingId === 'components.toastStyle'}
        label="Toast 通知样式"
        english="Toast Style"
      >
        <StudioSegmented
          ariaLabel="Toast 通知样式"
          value={config.components.toastStyle}
          options={TOAST_STYLES}
          onChange={(toastStyle) => updateConfig({ components: { toastStyle } })}
        />
      </StudioField>

      <StudioField
        settingId="components.modalBackdrop"
        highlighted={highlightSettingId === 'components.modalBackdrop'}
        label="弹窗遮罩风格"
        english="Modal Backdrop"
      >
        <StudioSegmented
          ariaLabel="弹窗遮罩风格"
          value={config.components.modalBackdrop}
          options={MODAL_BACKDROPS}
          onChange={(modalBackdrop) => updateConfig({ components: { modalBackdrop } })}
        />
      </StudioField>

      <StudioToggle
        settingId="components.modalCloseOnBackdrop"
        highlighted={highlightSettingId === 'components.modalCloseOnBackdrop'}
        checked={config.components.modalCloseOnBackdrop}
        label="点击遮罩允许关闭弹窗"
        hint="关闭后可防止复杂表单填写时误触丢失内容。"
        onChange={(modalCloseOnBackdrop) =>
          updateConfig({ components: { modalCloseOnBackdrop } })
        }
      />

      <StudioField
        settingId="components.emptyStateStyle"
        highlighted={highlightSettingId === 'components.emptyStateStyle'}
        label="空状态呈现模式"
        english="Empty State Style"
      >
        <StudioSegmented
          ariaLabel="空状态呈现模式"
          value={config.components.emptyStateStyle}
          options={EMPTY_STATES}
          onChange={(emptyStateStyle) => updateConfig({ components: { emptyStateStyle } })}
        />
      </StudioField>
    </div>
  );
}
