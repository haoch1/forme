import { useId } from 'react';

type LogoSize = 'sm' | 'md' | 'lg' | number;

export interface FormeLogoProps {
  size?: LogoSize;
  accentColor?: string;
  className?: string;
}

const SIZE_PX: Record<Exclude<LogoSize, number>, number> = {
  sm: 24,
  md: 32,
  lg: 48,
};

/**
 * Forme architectural squircle logo mark with a dynamically tintable OKLCH token diamond.
 */
export function FormeLogo({
  size = 'md',
  accentColor = 'oklch(0.70 0.19 238)',
  className,
}: FormeLogoProps) {
  const clipId = useId();
  const px = typeof size === 'number' ? size : SIZE_PX[size];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={px}
      height={px}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="Forme"
      className={className}
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M21 4H43C53.5 4 60 10.5 60 21V43C60 53.5 53.5 60 43 60H21C10.5 60 4 53.5 4 43V21C4 10.5 10.5 4 21 4Z" />
        </clipPath>
      </defs>
      <path
        d="M21 4H43C53.5 4 60 10.5 60 21V43C60 53.5 53.5 60 43 60H21C10.5 60 4 53.5 4 43V21C4 10.5 10.5 4 21 4Z"
        fill="#18181B"
        stroke="#3F3F46"
        strokeWidth="1.75"
      />
      <g clipPath={`url(#${clipId})`} stroke="#FAFAFA" strokeOpacity="0.12" strokeWidth="0.9">
        <line x1="17" y1="4" x2="17" y2="60" />
        <line x1="26" y1="4" x2="26" y2="60" />
        <line x1="47" y1="4" x2="47" y2="60" />
        <line x1="4" y1="16" x2="60" y2="16" />
        <line x1="4" y1="29.5" x2="60" y2="29.5" />
        <line x1="4" y1="48" x2="60" y2="48" />
      </g>
      <path
        fill="#FAFAFA"
        d="M17 17.5C17 16.6716 17.6716 16 18.5 16H45.5C46.3284 16 47 16.6716 47 17.5V22.5C47 23.3284 46.3284 24 45.5 24H26V29.5H36C36.8284 29.5 37.5 30.1716 37.5 31V35C37.5 35.8284 36.8284 36.5 36 36.5H26V46.5C26 47.3284 25.3284 48 24.5 48H18.5C17.6716 48 17 47.3284 17 46.5V17.5Z"
      />
      <path
        fill={accentColor}
        stroke="#FAFAFA"
        strokeOpacity="0.24"
        strokeWidth="1.2"
        d="M41 36.5L47.5 43L41 49.5L34.5 43L41 36.5Z"
      />
      <path fill="#FFFFFF" fillOpacity="0.34" d="M41 36.5L41 43L34.5 43L41 36.5Z" />
    </svg>
  );
}

export default FormeLogo;
