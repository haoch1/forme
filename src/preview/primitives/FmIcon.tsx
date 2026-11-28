import type { LucideIcon } from 'lucide-react';
import type { FormeConfig } from '@/core';

export interface FmIconProps {
  icon: LucideIcon;
  config: FormeConfig;
  sizeOffset?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function FmIcon({
  icon: Icon,
  config,
  sizeOffset = 0,
  className,
  style,
}: FmIconProps) {
  const size = Math.max(12, config.iconMotion.iconSize + sizeOffset);
  const strokeWidth = config.iconMotion.iconStroke;
  const isSharpLib =
    config.iconMotion.iconLibrary === 'remix' ||
    config.iconMotion.iconLibrary === 'tabler';

  return (
    <Icon
      size={size}
      strokeWidth={strokeWidth}
      className={className}
      style={{
        flexShrink: 0,
        strokeLinecap: isSharpLib ? 'square' : 'round',
        strokeLinejoin: isSharpLib ? 'miter' : 'round',
        ...style,
      }}
      aria-hidden="true"
    />
  );
}
