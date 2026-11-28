import { useMemo, useRef, useState } from 'react';
import { Checkbox, Popover, RadioGroup, Slider } from 'radix-ui';
import {
  AlertCircle,
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Minus,
  Plus,
  Search,
  Star,
  Upload,
  X,
} from 'lucide-react';
import type { ColorMode, FormeConfig, ResolvedDesignSystem } from '@/core';
import {
  FmBadge,
  FmButton,
  FmCard,
  FmCardDescription,
  FmCardHeader,
  FmCardTitle,
  FmField,
  FmIcon,
  FmInput,
  FmSwitch,
  FmTextarea,
  getControlSurfaceStyle,
  getFocusRingClass,
  getNumericClass,
  usePreviewPortal,
  usePreviewToast,
} from '../../primitives';

interface FormSectionProps {
  config: FormeConfig;
  resolved: ResolvedDesignSystem;
  mode: ColorMode;
}

const CITY_OPTIONS = [
  { value: 'shanghai', label: '上海 · Shanghai', region: '华东' },
  { value: 'beijing', label: '北京 · Beijing', region: '华北' },
  { value: 'hangzhou', label: '杭州 · Hangzhou', region: '华东' },
  { value: 'shenzhen', label: '深圳 · Shenzhen', region: '华南' },
  { value: 'chengdu', label: '成都 · Chengdu', region: '西南' },
  { value: 'singapore', label: '新加坡 · Singapore', region: '亚太' },
];

const FRAMEWORK_TAGS = [
  'Tailwind v4',
  'Ant Design',
  'Arco Design',
  'Semi Design',
  'TDesign',
  'Naive UI',
  'Mantine',
  'Element Plus',
];

export function FormSection({ config }: FormSectionProps) {
  const portalContainer = usePreviewPortal();
  const { toast } = usePreviewToast();
  const numCls = getNumericClass(config);

  // Inputs
  const [searchText, setSearchText] = useState('Forme Design');
  const [password, setPassword] = useState('forme-oklch-2026');
  const [showPwd, setShowPwd] = useState(false);
  const [stepper, setStepper] = useState(24);
  const [notes, setNotes] = useState('支持自动字符计数与三种输入框变体切换。');

  // Searchable select & Multi-select
  const [cityQuery, setCityQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('shanghai');
  const [multiOpen, setMultiOpen] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([
    'Tailwind v4',
    'Ant Design',
  ]);

  // Checkbox group + Indeterminate
  const [perms, setPerms] = useState({ read: true, write: true, deploy: false });
  const permValues = Object.values(perms);
  const allChecked = permValues.every(Boolean);
  const someChecked = permValues.some(Boolean) && !allChecked;

  // Radio & Cards & Segmented
  const [radioVal, setRadioVal] = useState('oklch');
  const [radioCard, setRadioCard] = useState('enterprise');
  const [segment, setSegment] = useState('tokens');

  // Switch & Sliders
  const [enabledSwitch, setEnabledSwitch] = useState(true);
  const [singleSlider, setSingleSlider] = useState([68]);
  const [rangeSlider, setRangeSlider] = useState([22, 78]);

  // Date picker popover
  const [selectedDay, setSelectedDay] = useState(18);
  const [dateOpen, setDateOpen] = useState(false);

  // File dropzone mock
  const [dragOver, setDragOver] = useState(false);
  const [files, setFiles] = useState([
    { name: 'tokens.dtcg.json', size: '42.6 KB' },
    { name: 'antd-theme.ts', size: '8.4 KB' },
  ]);

  // Tag Input
  const [customTags, setCustomTags] = useState(['OKLCH', 'WCAG-AA', 'CJK']);
  const [tagDraft, setTagDraft] = useState('');

  // 6-digit OTP
  const [otp, setOtp] = useState(['4', '0', '9', '', '', '']);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Rating
  const [rating, setRating] = useState(4);
  const [hoverRating, setHoverRating] = useState(0);

  // Live Validated Form
  const [formState, setFormState] = useState({
    owner: '林致远',
    email: 'design-ops@forme.dev',
    prefix: 'fm',
  });
  const [formTouched, setFormTouched] = useState<Record<string, boolean>>({});
  const [formSubmitted, setFormSubmitted] = useState(false);

  const formErrors = {
    owner: formState.owner.trim().length < 2 ? '负责人姓名不少于 2 个字符。' : '',
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email)
      ? '请输入合法的企业邮箱地址。'
      : '',
    prefix: !/^[a-z][a-z0-9-]{1,12}$/.test(formState.prefix)
      ? '前缀仅支持小写字母与连字符（2-12位）。'
      : '',
  };

  const shouldShowErr = (key: keyof typeof formErrors) => {
    if (!formErrors[key]) return false;
    if (config.components.validationTiming === 'change') return true;
    if (formSubmitted) return true;
    return config.components.validationTiming === 'blur' && Boolean(formTouched[key]);
  };

  const activeErrors = (Object.keys(formErrors) as Array<keyof typeof formErrors>)
    .filter((k) => shouldShowErr(k))
    .map((k) => formErrors[k]);

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    return q
      ? CITY_OPTIONS.filter(
          (c) =>
            c.label.toLowerCase().includes(q) ||
            c.region.toLowerCase().includes(q),
        )
      : CITY_OPTIONS;
  }, [cityQuery]);

  const handleOtpChange = (idx: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[idx] = digit;
    setOtp(next);
    if (digit && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = Array.from({ length: 6 }, (_, i) => pasted[i] ?? '');
    setOtp(next);
    const focusIdx = Math.min(5, pasted.length);
    otpRefs.current[focusIdx]?.focus();
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Text, Password, Number Stepper, Textarea */}
      <FmCard config={config} className="lg:col-span-6">
        <FmCardHeader>
          <div>
            <FmCardTitle>基础输入框、密码与步进器</FmCardTitle>
            <FmCardDescription>
              输入变体：{config.components.inputVariant} · 焦点环：
              {config.surface.focusRing}
            </FmCardDescription>
          </div>
        </FmCardHeader>

        <div className="space-y-3">
          <FmField config={config} label="关键词检索">
            <FmInput
              config={config}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              prefixNode={<FmIcon icon={Search} config={config} sizeOffset={-2} />}
              suffixNode={
                searchText ? (
                  <button
                    type="button"
                    aria-label="清空"
                    onClick={() => setSearchText('')}
                    className="cursor-pointer opacity-70 hover:opacity-100"
                  >
                    <X size={13} />
                  </button>
                ) : (
                  <span className={numCls} style={{ fontSize: 11 }}>
                    0/40
                  </span>
                )
              }
              maxLength={40}
            />
          </FmField>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FmField config={config} label="密钥输入">
              <FmInput
                config={config}
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                suffixNode={
                  <button
                    type="button"
                    aria-label={showPwd ? '隐藏密码' : '显示密码'}
                    onClick={() => setShowPwd((v) => !v)}
                    className="cursor-pointer opacity-75 hover:opacity-100"
                  >
                    {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                }
              />
            </FmField>

            <FmField config={config} label="数量步进器">
              <div
                className="flex items-center overflow-hidden"
                style={{
                  height: 'var(--fm-control-md)',
                  ...getControlSurfaceStyle(config),
                  paddingLeft: 0,
                  paddingRight: 0,
                }}
              >
                <button
                  type="button"
                  aria-label="减少"
                  onClick={() => setStepper((v) => Math.max(0, v - 1))}
                  className="flex h-full w-9 cursor-pointer items-center justify-center hover:bg-(--fm-subtle)"
                >
                  <Minus size={14} />
                </button>
                <span
                  className={`flex-1 text-center font-medium ${numCls}`}
                  style={{ fontSize: 'var(--fm-text-sm)' }}
                >
                  {stepper}
                </span>
                <button
                  type="button"
                  aria-label="增加"
                  onClick={() => setStepper((v) => Math.min(100, v + 1))}
                  className="flex h-full w-9 cursor-pointer items-center justify-center hover:bg-(--fm-subtle)"
                >
                  <Plus size={14} />
                </button>
              </div>
            </FmField>
          </div>

          <FmField config={config} label="多行备注">
            <div>
              <FmTextarea
                config={config}
                rows={3}
                maxLength={120}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <div
                className={`mt-1 text-right ${numCls}`}
                style={{ fontSize: '11px', color: 'var(--fm-fg-subtle)' }}
              >
                {notes.length} / 120
              </div>
            </div>
          </FmField>
        </div>
      </FmCard>

      {/* Searchable Select, Multi-Select, Date Picker & OTP */}
      <FmCard config={config} className="lg:col-span-6">
        <FmCardHeader>
          <div>
            <FmCardTitle>可搜索选择器、日期与 OTP 验证</FmCardTitle>
            <FmCardDescription>支持 Portal 主题隔离与键盘焦点流转</FmCardDescription>
          </div>
        </FmCardHeader>

        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Searchable Select Popover */}
            <FmField config={config} label="部署节点 (可搜索)">
              <Popover.Root>
                <Popover.Trigger asChild>
                  <button
                    type="button"
                    className={`flex w-full cursor-pointer items-center justify-between px-3 text-left ${getFocusRingClass(config)}`}
                    style={{
                      height: 'var(--fm-control-md)',
                      fontSize: 'var(--fm-text-sm)',
                      ...getControlSurfaceStyle(config),
                    }}
                  >
                    <span className="truncate">
                      {CITY_OPTIONS.find((c) => c.value === selectedCity)?.label}
                    </span>
                    <ChevronDown size={14} style={{ color: 'var(--fm-fg-muted)' }} />
                  </button>
                </Popover.Trigger>
                <Popover.Portal container={portalContainer ?? undefined}>
                  <Popover.Content
                    sideOffset={6}
                    align="start"
                    className="z-50 w-64 p-2"
                    style={{
                      backgroundColor: 'var(--fm-elevated)',
                      color: 'var(--fm-fg)',
                      border: 'max(1px, var(--fm-border-width)) solid var(--fm-border-strong)',
                      borderRadius: 'var(--fm-radius-card)',
                      boxShadow: 'var(--fm-shadow-lg)',
                    }}
                  >
                    <FmInput
                      config={config}
                      controlSize="sm"
                      value={cityQuery}
                      onChange={(e) => setCityQuery(e.target.value)}
                      placeholder="搜索城市或区域..."
                      prefixNode={<Search size={13} />}
                    />
                    <div className="mt-1.5 max-h-40 space-y-0.5 overflow-y-auto">
                      {filteredCities.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() => setSelectedCity(c.value)}
                          className="flex w-full cursor-pointer items-center justify-between px-2 py-1.5 text-left hover:bg-(--fm-primary-soft)"
                          style={{
                            borderRadius: 'var(--fm-radius-control)',
                            fontSize: 'var(--fm-text-xs)',
                            color:
                              selectedCity === c.value
                                ? 'var(--fm-primary)'
                                : 'var(--fm-fg)',
                          }}
                        >
                          <span>{c.label}</span>
                          {selectedCity === c.value && <Check size={13} />}
                        </button>
                      ))}
                    </div>
                  </Popover.Content>
                </Popover.Portal>
              </Popover.Root>
            </FmField>

            {/* Date Picker Popover */}
            <FmField config={config} label="发布排期日期">
              <Popover.Root open={dateOpen} onOpenChange={setDateOpen}>
                <Popover.Trigger asChild>
                  <button
                    type="button"
                    className={`flex w-full cursor-pointer items-center justify-between px-3 ${getFocusRingClass(config)}`}
                    style={{
                      height: 'var(--fm-control-md)',
                      fontSize: 'var(--fm-text-sm)',
                      ...getControlSurfaceStyle(config),
                    }}
                  >
                    <span className={numCls}>2026 年 11 月 {selectedDay} 日</span>
                    <CalendarIcon size={14} style={{ color: 'var(--fm-fg-muted)' }} />
                  </button>
                </Popover.Trigger>
                <Popover.Portal container={portalContainer ?? undefined}>
                  <Popover.Content
                    sideOffset={6}
                    align="start"
                    className="z-50 w-64 p-3"
                    style={{
                      backgroundColor: 'var(--fm-elevated)',
                      color: 'var(--fm-fg)',
                      border: 'max(1px, var(--fm-border-width)) solid var(--fm-border-strong)',
                      borderRadius: 'var(--fm-radius-card)',
                      boxShadow: 'var(--fm-shadow-lg)',
                    }}
                  >
                    <div
                      className="mb-2 flex items-center justify-between font-semibold"
                      style={{ fontSize: 'var(--fm-text-xs)' }}
                    >
                      <span>2026 年 11 月</span>
                      <FmBadge tone="primary" variant="soft">
                        今日
                      </FmBadge>
                    </div>
                    <div
                      className="grid grid-cols-7 gap-1 text-center"
                      style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}
                    >
                      {['日', '一', '二', '三', '四', '五', '六'].map((w) => (
                        <span key={w} className="py-0.5">
                          {w}
                        </span>
                      ))}
                      {Array.from({ length: 30 }, (_, idx) => idx + 1).map((day) => {
                        const active = day === selectedDay;
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => {
                              setSelectedDay(day);
                              setDateOpen(false);
                            }}
                            className={`h-7 cursor-pointer font-medium ${numCls}`}
                            style={{
                              borderRadius: 'var(--fm-radius-control)',
                              backgroundColor: active
                                ? 'var(--fm-primary)'
                                : 'transparent',
                              color: active ? 'var(--fm-primary-fg)' : 'var(--fm-fg)',
                            }}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </Popover.Content>
                </Popover.Portal>
              </Popover.Root>
            </FmField>
          </div>

          {/* Multi-select Tag Combobox */}
          <FmField config={config} label="目标适配生态 (多选)">
            <Popover.Root open={multiOpen} onOpenChange={setMultiOpen}>
              <Popover.Trigger asChild>
                <div
                  role="button"
                  tabIndex={0}
                  className={`flex min-h-9 w-full cursor-pointer flex-wrap items-center gap-1.5 px-2.5 py-1.5 ${getFocusRingClass(config)}`}
                  style={getControlSurfaceStyle(config)}
                >
                  {selectedTags.length === 0 ? (
                    <span
                      style={{
                        fontSize: 'var(--fm-text-xs)',
                        color: 'var(--fm-fg-subtle)',
                      }}
                    >
                      选择需要生成的组件库适配器...
                    </span>
                  ) : (
                    selectedTags.map((tag) => (
                      <FmBadge
                        key={tag}
                        tone="primary"
                        variant="soft"
                        onRemove={() =>
                          setSelectedTags((prev) => prev.filter((t) => t !== tag))
                        }
                      >
                        {tag}
                      </FmBadge>
                    ))
                  )}
                </div>
              </Popover.Trigger>
              <Popover.Portal container={portalContainer ?? undefined}>
                <Popover.Content
                  sideOffset={6}
                  align="start"
                  className="z-50 w-64 p-1.5"
                  style={{
                    backgroundColor: 'var(--fm-elevated)',
                    color: 'var(--fm-fg)',
                    border: 'max(1px, var(--fm-border-width)) solid var(--fm-border-strong)',
                    borderRadius: 'var(--fm-radius-card)',
                    boxShadow: 'var(--fm-shadow-lg)',
                  }}
                >
                  {FRAMEWORK_TAGS.map((fw) => {
                    const checked = selectedTags.includes(fw);
                    return (
                      <button
                        key={fw}
                        type="button"
                        onClick={() =>
                          setSelectedTags((prev) =>
                            checked ? prev.filter((x) => x !== fw) : [...prev, fw],
                          )
                        }
                        className="flex w-full cursor-pointer items-center justify-between px-2.5 py-1.5 text-left hover:bg-(--fm-subtle)"
                        style={{
                          borderRadius: 'var(--fm-radius-control)',
                          fontSize: 'var(--fm-text-xs)',
                        }}
                      >
                        <span>{fw}</span>
                        {checked && (
                          <Check size={13} style={{ color: 'var(--fm-primary)' }} />
                        )}
                      </button>
                    );
                  })}
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
          </FmField>

          {/* 6-digit OTP Input */}
          <FmField config={config} label="6 位安全验证码 (OTP)">
            <div className="flex flex-wrap items-center gap-2">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  aria-label={`验证码第 ${idx + 1} 位`}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  onPaste={handleOtpPaste}
                  className={`h-10 w-9 text-center font-mono font-semibold outline-none ${numCls} ${getFocusRingClass(config)}`}
                  style={{
                    ...getControlSurfaceStyle(config),
                    fontSize: 'var(--fm-text-base)',
                  }}
                />
              ))}
            </div>
          </FmField>
        </div>
      </FmCard>

      {/* Checkbox Indeterminate, Radio Cards, Segmented Control, Switch & Sliders */}
      <FmCard config={config} className="lg:col-span-6">
        <FmCardHeader>
          <div>
            <FmCardTitle>选择控件、分段与滑块 (Selection & Range)</FmCardTitle>
            <FmCardDescription>支持半选状态 (Indeterminate) 与双滑块区间</FmCardDescription>
          </div>
        </FmCardHeader>

        <div className="space-y-4">
          {/* Indeterminate Checkbox Group */}
          <div
            className="p-3"
            style={{
              backgroundColor: 'var(--fm-subtle)',
              borderRadius: 'var(--fm-radius-control)',
            }}
          >
            <label className="flex cursor-pointer items-center gap-2 font-medium">
              <Checkbox.Root
                checked={allChecked ? true : someChecked ? 'indeterminate' : false}
                onCheckedChange={(checked) => {
                  const val = Boolean(checked);
                  setPerms({ read: val, write: val, deploy: val });
                }}
                className={`flex h-4.5 w-4.5 items-center justify-center ${getFocusRingClass(config)}`}
                style={{
                  backgroundColor:
                    allChecked || someChecked ? 'var(--fm-primary)' : 'var(--fm-surface)',
                  color: 'var(--fm-primary-fg)',
                  border: '1.5px solid var(--fm-border-strong)',
                  borderRadius: 'var(--fm-radius-badge)',
                }}
              >
                <Checkbox.Indicator>
                  {someChecked ? <Minus size={12} /> : <Check size={12} />}
                </Checkbox.Indicator>
              </Checkbox.Root>
              <span style={{ fontSize: 'var(--fm-text-xs)' }}>全选令牌操作权限</span>
            </label>
            <div className="mt-2.5 flex flex-wrap gap-4 pl-6">
              {(
                [
                  ['read', '读取令牌'],
                  ['write', '修改配置'],
                  ['deploy', '生产发布'],
                ] as const
              ).map(([k, label]) => (
                <label
                  key={k}
                  className="flex cursor-pointer items-center gap-1.5"
                  style={{ fontSize: 'var(--fm-text-xs)' }}
                >
                  <Checkbox.Root
                    checked={perms[k]}
                    onCheckedChange={(v) =>
                      setPerms((p) => ({ ...p, [k]: Boolean(v) }))
                    }
                    className="flex h-4 w-4 items-center justify-center"
                    style={{
                      backgroundColor: perms[k]
                        ? 'var(--fm-primary)'
                        : 'var(--fm-surface)',
                      color: 'var(--fm-primary-fg)',
                      border: '1px solid var(--fm-border-strong)',
                      borderRadius: 'var(--fm-radius-badge)',
                    }}
                  >
                    <Checkbox.Indicator>
                      <Check size={11} />
                    </Checkbox.Indicator>
                  </Checkbox.Root>
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Radio + Segmented */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <RadioGroup.Root
              value={radioVal}
              onValueChange={setRadioVal}
              className="flex items-center gap-4"
            >
              {[
                { val: 'oklch', label: 'OKLCH 感知空间' },
                { val: 'srgb', label: '传统 sRGB' },
              ].map((r) => (
                <label
                  key={r.val}
                  className="flex cursor-pointer items-center gap-1.5"
                  style={{ fontSize: 'var(--fm-text-xs)' }}
                >
                  <RadioGroup.Item
                    value={r.val}
                    className="flex h-4 w-4 items-center justify-center rounded-full"
                    style={{
                      border: '1.5px solid var(--fm-primary)',
                      backgroundColor: 'var(--fm-surface)',
                    }}
                  >
                    <RadioGroup.Indicator
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: 'var(--fm-primary)' }}
                    />
                  </RadioGroup.Item>
                  <span>{r.label}</span>
                </label>
              ))}
            </RadioGroup.Root>

            <div
              className="inline-flex p-0.5"
              style={{
                backgroundColor: 'var(--fm-subtle)',
                borderRadius: 'var(--fm-radius-control)',
              }}
            >
              {[
                { id: 'tokens', label: '令牌' },
                { id: 'theme', label: '主题' },
                { id: 'spec', label: '文档' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSegment(s.id)}
                  className="cursor-pointer px-2.5 py-1 font-medium"
                  style={{
                    fontSize: 'var(--fm-text-xs)',
                    backgroundColor:
                      segment === s.id ? 'var(--fm-surface)' : 'transparent',
                    color: segment === s.id ? 'var(--fm-fg)' : 'var(--fm-fg-muted)',
                    borderRadius: 'calc(var(--fm-radius-control) - 2px)',
                    boxShadow: segment === s.id ? 'var(--fm-shadow-sm)' : 'none',
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Radio Cards */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              { id: 'enterprise', title: '企业标准版', desc: '全量组件适配器与审计' },
              { id: 'headless', title: '无头原子版', desc: '仅导出 CSS 与 DTCG 令牌' },
            ].map((card) => {
              const active = radioCard === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setRadioCard(card.id)}
                  className="cursor-pointer p-2.5 text-left transition-all"
                  style={{
                    backgroundColor: active
                      ? 'var(--fm-primary-soft)'
                      : 'var(--fm-surface)',
                    borderWidth: 'max(1px, var(--fm-border-width))',
                    borderStyle: 'solid',
                    borderColor: active ? 'var(--fm-primary)' : 'var(--fm-border)',
                    borderRadius: 'var(--fm-radius-control)',
                  }}
                >
                  <div
                    className="font-medium"
                    style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg)' }}
                  >
                    {card.title}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}>
                    {card.desc}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sliders & Switch & Rating */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <FmSwitch
                  config={config}
                  checked={enabledSwitch}
                  onCheckedChange={setEnabledSwitch}
                  aria-label="启用实时预览"
                />
                <span style={{ fontSize: 'var(--fm-text-xs)' }}>
                  {enabledSwitch ? '自动增量编译开启' : '手动触发编译'}
                </span>
              </div>

              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => {
                  const filled = star <= (hoverRating || rating);
                  return (
                    <button
                      key={star}
                      type="button"
                      aria-label={`评分 ${star} 星`}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      className="cursor-pointer p-0.5"
                    >
                      <Star
                        size={16}
                        fill={filled ? 'var(--fm-warning)' : 'none'}
                        style={{
                          color: filled ? 'var(--fm-warning)' : 'var(--fm-fg-subtle)',
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div
                className={`mb-1.5 flex justify-between ${numCls}`}
                style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
              >
                <span>单滑块精度权重</span>
                <span>{singleSlider[0]}%</span>
              </div>
              <Slider.Root
                value={singleSlider}
                onValueChange={setSingleSlider}
                max={100}
                step={1}
                className="relative flex h-5 w-full touch-none items-center select-none"
              >
                <Slider.Track
                  className="relative h-1.5 grow overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--fm-subtle)' }}
                >
                  <Slider.Range
                    className="absolute h-full rounded-full"
                    style={{ backgroundColor: 'var(--fm-primary)' }}
                  />
                </Slider.Track>
                <Slider.Thumb
                  aria-label="单滑块"
                  className="block h-4 w-4 cursor-pointer rounded-full outline-none"
                  style={{
                    backgroundColor: 'var(--fm-surface)',
                    border: '2px solid var(--fm-primary)',
                    boxShadow: 'var(--fm-shadow-sm)',
                  }}
                />
              </Slider.Root>
            </div>

            <div>
              <div
                className={`mb-1.5 flex justify-between ${numCls}`}
                style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
              >
                <span>双端区间阈值 (Range)</span>
                <span>
                  {rangeSlider[0]} – {rangeSlider[1]}
                </span>
              </div>
              <Slider.Root
                value={rangeSlider}
                onValueChange={setRangeSlider}
                max={100}
                step={1}
                className="relative flex h-5 w-full touch-none items-center select-none"
              >
                <Slider.Track
                  className="relative h-1.5 grow overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--fm-subtle)' }}
                >
                  <Slider.Range
                    className="absolute h-full rounded-full"
                    style={{ backgroundColor: 'var(--fm-secondary)' }}
                  />
                </Slider.Track>
                <Slider.Thumb
                  aria-label="区间下限"
                  className="block h-4 w-4 cursor-pointer rounded-full outline-none"
                  style={{
                    backgroundColor: 'var(--fm-surface)',
                    border: '2px solid var(--fm-secondary)',
                    boxShadow: 'var(--fm-shadow-sm)',
                  }}
                />
                <Slider.Thumb
                  aria-label="区间上限"
                  className="block h-4 w-4 cursor-pointer rounded-full outline-none"
                  style={{
                    backgroundColor: 'var(--fm-surface)',
                    border: '2px solid var(--fm-secondary)',
                    boxShadow: 'var(--fm-shadow-sm)',
                  }}
                />
              </Slider.Root>
            </div>
          </div>
        </div>
      </FmCard>

      {/* File Dropzone, Tag Input & Live Validated Form */}
      <FmCard config={config} className="lg:col-span-6">
        <FmCardHeader>
          <div>
            <FmCardTitle>文件上传、标签录入与实时校验表单</FmCardTitle>
            <FmCardDescription>
              同步响应 labelPlacement ({config.components.labelPlacement}) /
              requiredIndicator ({config.components.requiredIndicator}) /
              validationTiming ({config.components.validationTiming})
            </FmCardDescription>
          </div>
        </FmCardHeader>

        <div className="space-y-4">
          {/* File Dropzone Mock */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              setFiles((prev) => [
                ...prev,
                { name: `custom-${prev.length + 1}.json`, size: '12.1 KB' },
              ]);
            }}
            onClick={() =>
              setFiles((prev) => [
                ...prev.slice(0, 2),
                { name: `brand-tokens-${prev.length + 1}.css`, size: '6.8 KB' },
              ])
            }
            className="flex cursor-pointer flex-col items-center justify-center px-4 py-4 text-center transition-colors"
            style={{
              backgroundColor: dragOver
                ? 'var(--fm-primary-soft)'
                : 'var(--fm-subtle)',
              border: `1.5px dashed ${dragOver ? 'var(--fm-primary)' : 'var(--fm-border-strong)'}`,
              borderRadius: 'var(--fm-radius-control)',
            }}
          >
            <FmIcon
              icon={Upload}
              config={config}
              sizeOffset={4}
              style={{ color: 'var(--fm-primary)' }}
            />
            <span
              className="mt-1.5 font-medium"
              style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg)' }}
            >
              拖拽 DTCG JSON / CSS 文件至此，或点击模拟上传
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {files.map((f) => (
              <FmBadge
                key={f.name}
                tone="neutral"
                variant="soft"
                onRemove={() =>
                  setFiles((prev) => prev.filter((item) => item.name !== f.name))
                }
              >
                <span>{f.name}</span>
                <span className={numCls} style={{ opacity: 0.7 }}>
                  ({f.size})
                </span>
              </FmBadge>
            ))}
          </div>

          {/* Tag Input */}
          <FmField config={config} label="关键词标签录入 (回车添加)">
            <div
              className="flex flex-wrap items-center gap-1.5 px-2.5 py-1.5"
              style={getControlSurfaceStyle(config)}
            >
              {customTags.map((t) => (
                <FmBadge
                  key={t}
                  tone="secondary"
                  variant="soft"
                  onRemove={() =>
                    setCustomTags((prev) => prev.filter((item) => item !== t))
                  }
                >
                  {t}
                </FmBadge>
              ))}
              <input
                type="text"
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && tagDraft.trim()) {
                    e.preventDefault();
                    const clean = tagDraft.trim();
                    if (!customTags.includes(clean)) {
                      setCustomTags((prev) => [...prev, clean]);
                    }
                    setTagDraft('');
                  } else if (e.key === 'Backspace' && !tagDraft && customTags.length > 0) {
                    setCustomTags((prev) => prev.slice(0, -1));
                  }
                }}
                placeholder="输入标签后按 Enter..."
                className="min-w-28 flex-1 bg-transparent outline-none"
                style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg)' }}
              />
            </div>
          </FmField>

          {/* Live Validated Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setFormSubmitted(true);
              if (formErrors.owner || formErrors.email || formErrors.prefix) {
                toast({ variant: 'danger', title: '请检查表单输入错误' });
                return;
              }
              toast({ variant: 'success', title: '表单校验通过并提交' });
            }}
            className="space-y-2.5 pt-2"
            style={{ borderTop: '1px solid var(--fm-border)' }}
          >
            {config.components.errorPlacement === 'summary' &&
              activeErrors.length > 0 && (
                <div
                  className="flex items-start gap-2 p-2.5"
                  style={{
                    backgroundColor: 'var(--fm-danger-soft)',
                    color: 'var(--fm-danger-soft-fg)',
                    borderRadius: 'var(--fm-radius-control)',
                    fontSize: 'var(--fm-text-xs)',
                  }}
                >
                  <AlertCircle size={14} className="mt-0.5 shrink-0" />
                  <div>{activeErrors.join('；')}</div>
                </div>
              )}

            <FmField
              config={config}
              label="系统负责人"
              required
              error={shouldShowErr('owner') ? formErrors.owner : undefined}
            >
              <FmInput
                config={config}
                controlSize="sm"
                value={formState.owner}
                hasError={shouldShowErr('owner')}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, owner: e.target.value }))
                }
                onBlur={() => setFormTouched((t) => ({ ...t, owner: true }))}
              />
            </FmField>

            <FmField
              config={config}
              label="通知邮箱"
              required
              error={shouldShowErr('email') ? formErrors.email : undefined}
            >
              <FmInput
                config={config}
                controlSize="sm"
                value={formState.email}
                hasError={shouldShowErr('email')}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, email: e.target.value }))
                }
                onBlur={() => setFormTouched((t) => ({ ...t, email: true }))}
              />
            </FmField>

            <FmField
              config={config}
              label="变量前缀"
              error={shouldShowErr('prefix') ? formErrors.prefix : undefined}
            >
              <FmInput
                config={config}
                controlSize="sm"
                value={formState.prefix}
                hasError={shouldShowErr('prefix')}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, prefix: e.target.value }))
                }
                onBlur={() => setFormTouched((t) => ({ ...t, prefix: true }))}
              />
            </FmField>

            <div className="flex justify-end">
              <FmButton config={config} size="sm" type="submit">
                提交校验表单
              </FmButton>
            </div>
          </form>
        </div>
      </FmCard>
    </div>
  );
}
