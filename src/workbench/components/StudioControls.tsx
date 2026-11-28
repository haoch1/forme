import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { ChevronDown, Check } from 'lucide-react';
import {
  BRAND_SWATCHES,
  PRESETS,
  formatOklch,
  hexToOklch,
  oklchToSrgbHex,
  type OklchColor,
} from '@/core';

export interface StudioFieldProps {
  settingId?: string;
  highlighted?: boolean;
  label: string;
  english?: string;
  hint?: string;
  rightSlot?: ReactNode;
  children: ReactNode;
}

export function StudioField({
  settingId,
  highlighted = false,
  label,
  english,
  hint,
  rightSlot,
  children,
}: StudioFieldProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (highlighted && containerRef.current) {
      containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [highlighted]);

  return (
    <div
      ref={containerRef}
      data-setting-id={settingId}
      className={clsx(
        'rounded-lg transition-colors duration-150',
        highlighted
          ? 'bg-[var(--studio-accent-soft)] p-2.5 ring-1 ring-[var(--studio-accent)]'
          : 'space-y-1.5',
      )}
    >
      <div className={clsx('flex items-center justify-between gap-2', highlighted && 'mb-1.5')}>
        <div className="min-w-0 flex items-baseline gap-1.5">
          <span className="text-[12.5px] font-medium text-[var(--studio-fg)] leading-snug">
            {label}
          </span>
          {english && (
            <span className="text-[11px] text-[var(--studio-fg-subtle)] truncate">
              {english}
            </span>
          )}
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
      {children}
      {hint && (
        <p
          className={clsx(
            'text-[11.5px] leading-relaxed text-[var(--studio-fg-subtle)]',
            highlighted && 'mt-1.5',
          )}
        >
          {hint}
        </p>
      )}
    </div>
  );
}

export interface SegmentedOption<T extends string | number> {
  value: T;
  label: string;
  title?: string;
}

export interface StudioSegmentedProps<T extends string | number> {
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  ariaLabel?: string;
}

export function StudioSegmented<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
}: StudioSegmentedProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="grid gap-1 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-0.5"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="radio"
            aria-checked={active}
            title={opt.title ?? opt.label}
            onClick={() => onChange(opt.value)}
            className={clsx(
              'h-7 rounded-[5px] px-1.5 text-[12px] font-medium transition-colors cursor-pointer truncate',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]',
              active
                ? 'bg-[var(--studio-surface)] text-[var(--studio-fg)] shadow-[var(--studio-shadow-sm)] border border-[var(--studio-border)]'
                : 'text-[var(--studio-fg-muted)] hover:text-[var(--studio-fg)] hover:bg-[var(--studio-hover)] border border-transparent',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export interface ChipOption<T extends string | number> {
  value: T;
  label: string;
  sublabel?: string;
  title?: string;
}

export interface StudioChipGroupProps<T extends string | number> {
  value: T;
  options: readonly ChipOption<T>[];
  onChange: (value: T) => void;
  columns?: 2 | 3 | 4;
}

export function StudioChipGroup<T extends string | number>({
  value,
  options,
  onChange,
  columns = 3,
}: StudioChipGroupProps<T>) {
  return (
    <div
      className={clsx(
        'grid gap-1.5',
        columns === 2 && 'grid-cols-2',
        columns === 3 && 'grid-cols-3',
        columns === 4 && 'grid-cols-4',
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            title={opt.title ?? opt.label}
            onClick={() => onChange(opt.value)}
            className={clsx(
              'flex flex-col items-start justify-center rounded-md border px-2.5 py-1.5 text-left transition-colors cursor-pointer',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]',
              active
                ? 'border-[var(--studio-accent)] bg-[var(--studio-accent-soft)] text-[var(--studio-accent-soft-fg)]'
                : 'border-[var(--studio-border)] bg-[var(--studio-surface)] text-[var(--studio-fg)] hover:border-[var(--studio-border-strong)] hover:bg-[var(--studio-hover)]',
            )}
          >
            <span className="text-[12px] font-medium leading-tight truncate w-full">
              {opt.label}
            </span>
            {opt.sublabel && (
              <span
                className={clsx(
                  'mt-0.5 text-[10.5px] leading-tight truncate w-full',
                  active
                    ? 'text-[var(--studio-accent-soft-fg)] opacity-85'
                    : 'text-[var(--studio-fg-subtle)]',
                )}
              >
                {opt.sublabel}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export interface SelectOption<T extends string | number> {
  value: T;
  label: string;
}

export interface StudioSelectProps<T extends string | number> {
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  ariaLabel?: string;
}

export function StudioSelect<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
}: StudioSelectProps<T>) {
  const id = useId();
  return (
    <div className="relative">
      <select
        id={id}
        aria-label={ariaLabel}
        value={String(value)}
        onChange={(e) => {
          const matched = options.find((opt) => String(opt.value) === e.target.value);
          if (matched) onChange(matched.value);
        }}
        className={clsx(
          'h-8 w-full appearance-none rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)]',
          'pl-2.5 pr-8 text-[12.5px] text-[var(--studio-fg)] transition-colors cursor-pointer',
          'hover:border-[var(--studio-border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]',
        )}
      >
        {options.map((opt) => (
          <option key={String(opt.value)} value={String(opt.value)}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--studio-fg-subtle)]"
      />
    </div>
  );
}

export interface StudioToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint?: string;
  settingId?: string;
  highlighted?: boolean;
}

export function StudioToggle({
  checked,
  onChange,
  label,
  hint,
  settingId,
  highlighted = false,
}: StudioToggleProps) {
  return (
    <div
      data-setting-id={settingId}
      className={clsx(
        'flex items-start justify-between gap-3 rounded-lg border px-3 py-2 transition-colors',
        highlighted
          ? 'border-[var(--studio-accent)] bg-[var(--studio-accent-soft)]'
          : 'border-[var(--studio-border)] bg-[var(--studio-surface)]',
      )}
    >
      <div className="min-w-0 space-y-0.5">
        <div className="text-[12.5px] font-medium text-[var(--studio-fg)] leading-snug">
          {label}
        </div>
        {hint && (
          <p className="text-[11px] leading-snug text-[var(--studio-fg-subtle)]">{hint}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={clsx(
          'relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors cursor-pointer',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]',
          checked
            ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]'
            : 'border-[var(--studio-border-strong)] bg-[var(--studio-surface-muted)]',
        )}
      >
        <span
          className={clsx(
            'inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform',
            checked ? 'translate-x-4' : 'translate-x-0.5',
          )}
        />
      </button>
    </div>
  );
}

export interface StudioTextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  mono?: boolean;
  ariaLabel?: string;
}

export function StudioTextInput({
  value,
  onChange,
  placeholder,
  maxLength,
  mono = false,
  ariaLabel,
}: StudioTextInputProps) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
      aria-label={ariaLabel}
      className={clsx(
        'h-8 w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 text-[12.5px] text-[var(--studio-fg)]',
        'placeholder:text-[var(--studio-fg-subtle)] transition-colors',
        'hover:border-[var(--studio-border-strong)] focus:border-[var(--studio-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--studio-ring)]',
        mono && 'font-mono',
      )}
    />
  );
}

interface GradientSliderProps {
  label: string;
  valueLabel: string;
  value: number;
  min: number;
  max: number;
  step: number;
  gradient: string;
  thumbColor: string;
  onChange: (next: number) => void;
}

function GradientSlider({
  label,
  valueLabel,
  value,
  min,
  max,
  step,
  gradient,
  thumbColor,
  onChange,
}: GradientSliderProps) {
  const ratio = Math.min(1, Math.max(0, (value - min) / (max - min)));
  const pct = ratio * 100;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11.5px]">
        <span className="text-[var(--studio-fg-muted)] font-medium">{label}</span>
        <span className="font-mono text-[11px] text-[var(--studio-fg)] tabular-nums">
          {valueLabel}
        </span>
      </div>
      <div className="relative flex h-5 items-center rounded-full focus-within:ring-2 focus-within:ring-[var(--studio-ring)]">
        <div
          className="h-2.5 w-full rounded-full border border-[var(--studio-border-strong)]"
          style={{ background: gradient }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_1px_4px_rgba(0,0,0,0.35)]"
          style={{ left: `${pct}%`, backgroundColor: thumbColor }}
        />
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>
    </div>
  );
}

export interface OklchColorPickerProps {
  primary: OklchColor;
  onChange: (next: OklchColor) => void;
  compact?: boolean;
}

export function OklchColorPicker({
  primary,
  onChange,
  compact = false,
}: OklchColorPickerProps) {
  const currentHex = oklchToSrgbHex(primary);
  const [draftHex, setDraftHex] = useState<string | null>(null);
  const displayHex = draftHex ?? currentHex;

  const tryCommitHex = (raw: string, allowShort: boolean) => {
    const cleaned = raw.trim();
    const withHash = cleaned.startsWith('#') ? cleaned : `#${cleaned}`;
    const isFull = /^#[0-9a-fA-F]{6}$/.test(withHash);
    const isShort = /^#[0-9a-fA-F]{3}$/.test(withHash);
    if (isFull || (allowShort && isShort)) {
      const ok = hexToOklch(withHash);
      onChange({
        l: Math.round(Math.min(0.92, Math.max(0.18, ok.l)) * 1000) / 1000,
        c: Math.round(Math.min(0.36, Math.max(0, ok.c)) * 1000) / 1000,
        h: Math.round(ok.h * 10) / 10,
      });
      return true;
    }
    return false;
  };

  const hueStops = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360]
    .map((h) => oklchToSrgbHex({ l: 0.64, c: 0.22, h }))
    .join(', ');

  const chromaStops = [0, 0.09, 0.18, 0.27, 0.36]
    .map((c) => oklchToSrgbHex({ l: primary.l, c, h: primary.h }))
    .join(', ');

  const lightStops = [0.18, 0.36, 0.54, 0.72, 0.92]
    .map((l) => oklchToSrgbHex({ l, c: primary.c, h: primary.h }))
    .join(', ');

  return (
    <div className="space-y-3 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface-muted)] p-2.5">
      {/* Selected Swatch + HEX Input */}
      <div className="flex items-center gap-2">
        <span
          className="h-8 w-8 shrink-0 rounded-md border border-[var(--studio-border-strong)] shadow-inner"
          style={{ backgroundColor: currentHex }}
          title={`${currentHex} · ${formatOklch(primary)}`}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              aria-label="主品牌色 HEX 值"
              value={displayHex}
              onFocus={() => setDraftHex(currentHex)}
              onChange={(e) => {
                const next = e.target.value;
                setDraftHex(next);
                tryCommitHex(next, false);
              }}
              onBlur={() => {
                if (draftHex !== null) {
                  tryCommitHex(draftHex, true);
                  setDraftHex(null);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (draftHex !== null) {
                    tryCommitHex(draftHex, true);
                    setDraftHex(null);
                  }
                  (e.currentTarget as HTMLInputElement).blur();
                } else if (e.key === 'Escape') {
                  setDraftHex(null);
                  (e.currentTarget as HTMLInputElement).blur();
                }
              }}
              maxLength={7}
              className="h-7 w-24 rounded border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2 font-mono text-[12px] text-[var(--studio-fg)] focus:border-[var(--studio-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--studio-ring)]"
            />
            <span className="truncate font-mono text-[10.5px] text-[var(--studio-fg-subtle)]">
              {formatOklch(primary)}
            </span>
          </div>
        </div>
      </div>

      {/* 18 Brand Swatches */}
      <div className={clsx('grid gap-1.5', compact ? 'grid-cols-9' : 'grid-cols-6')}>
        {BRAND_SWATCHES.map((swatch) => {
          const isMatch =
            Math.abs(primary.h - swatch.oklch.h) < 4 &&
            Math.abs(primary.l - swatch.oklch.l) < 0.03 &&
            Math.abs(primary.c - swatch.oklch.c) < 0.03;
          return (
            <button
              key={swatch.id}
              type="button"
              title={`${swatch.name} (${swatch.hex})`}
              aria-label={`选择品牌色 ${swatch.name}`}
              onClick={() => {
                setDraftHex(null);
                onChange({ ...swatch.oklch });
              }}
              className={clsx(
                'relative flex h-6 w-full items-center justify-center rounded border transition-transform cursor-pointer',
                'hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]',
                isMatch
                  ? 'border-[var(--studio-fg)] ring-2 ring-[var(--studio-accent)] ring-offset-1 ring-offset-[var(--studio-surface-muted)]'
                  : 'border-black/15',
              )}
              style={{ backgroundColor: swatch.hex }}
            >
              {isMatch && <Check size={12} className="text-white drop-shadow" />}
            </button>
          );
        })}
      </div>

      {/* OKLCH Interactive Gradient Bars */}
      <div className="space-y-2 pt-0.5">
        <GradientSlider
          label="色相 Hue (H)"
          valueLabel={`${primary.h.toFixed(1)}°`}
          value={primary.h}
          min={0}
          max={360}
          step={0.5}
          gradient={`linear-gradient(to right, ${hueStops})`}
          thumbColor={oklchToSrgbHex({ l: 0.64, c: 0.22, h: primary.h })}
          onChange={(h) => onChange({ ...primary, h: h >= 360 ? 0 : h })}
        />
        <GradientSlider
          label="彩度 Chroma (C)"
          valueLabel={primary.c.toFixed(3)}
          value={primary.c}
          min={0}
          max={0.36}
          step={0.002}
          gradient={`linear-gradient(to right, ${chromaStops})`}
          thumbColor={currentHex}
          onChange={(c) => onChange({ ...primary, c })}
        />
        <GradientSlider
          label="明度 Lightness (L)"
          valueLabel={primary.l.toFixed(3)}
          value={primary.l}
          min={0.18}
          max={0.92}
          step={0.005}
          gradient={`linear-gradient(to right, ${lightStops})`}
          thumbColor={currentHex}
          onChange={(l) => onChange({ ...primary, l })}
        />
      </div>
    </div>
  );
}

export interface PresetCardsGridProps {
  activePresetId: string;
  onSelect: (presetId: string) => void;
  compact?: boolean;
}

export function PresetCardsGrid({
  activePresetId,
  onSelect,
  compact = false,
}: PresetCardsGridProps) {
  return (
    <div className="grid grid-cols-2 gap-1.5">
      {PRESETS.map((preset) => {
        const active = preset.id === activePresetId;
        const primaryHex = oklchToSrgbHex(preset.config.color.primary);
        const isDark = preset.config.color.mode === 'dark';

        return (
          <button
            key={preset.id}
            type="button"
            title={`${preset.name} (${preset.englishName}) — ${preset.tagline}`}
            onClick={() => onSelect(preset.id)}
            className={clsx(
              'group flex flex-col gap-1 rounded-md border p-2 text-left transition-colors cursor-pointer',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--studio-ring)]',
              active
                ? 'border-[var(--studio-accent)] bg-[var(--studio-accent-soft)]'
                : 'border-[var(--studio-border)] bg-[var(--studio-surface)] hover:border-[var(--studio-border-strong)] hover:bg-[var(--studio-hover)]',
            )}
          >
            <div className="flex items-center justify-between gap-1.5 w-full">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                  style={{ backgroundColor: primaryHex }}
                />
                <span
                  className={clsx(
                    'text-[12px] font-semibold truncate',
                    active ? 'text-[var(--studio-accent-soft-fg)]' : 'text-[var(--studio-fg)]',
                  )}
                >
                  {preset.name}
                </span>
              </div>
              <span
                className={clsx(
                  'shrink-0 rounded px-1 py-px text-[9.5px] font-medium border',
                  isDark
                    ? 'border-slate-700 bg-slate-900 text-slate-200'
                    : 'border-[var(--studio-border)] bg-[var(--studio-surface-muted)] text-[var(--studio-fg-subtle)]',
                )}
              >
                {preset.config.surface.paradigm}
              </span>
            </div>
            {!compact && (
              <span className="text-[10.5px] text-[var(--studio-fg-subtle)] truncate w-full">
                {preset.englishName} · {preset.config.meta.ecosystem}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
