interface OriaLogoProps {
  size?: number;
  dashedInner?: boolean;
}

export function OriaLogo({ size = 34, dashedInner = false }: OriaLogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <rect
        x="22"
        y="2"
        width="28"
        height="28"
        rx="4"
        transform="rotate(45 22 2)"
        fill="#1A2B4B"
        stroke="#EB8334"
        strokeWidth="2.5"
      />
      {dashedInner && (
        <rect
          x="22"
          y="7.5"
          width="20.5"
          height="20.5"
          rx="2"
          transform="rotate(45 22 7.5)"
          stroke="#F8CBAB"
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />
      )}
      <circle cx="22" cy="22" r="6.5" stroke="#FFFFFF" strokeWidth="3" />
    </svg>
  );
}
