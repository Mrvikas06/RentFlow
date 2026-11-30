import React from 'react';

interface RentFlowLogoProps {
  className?: string;
  size?: number;
}

export const RentFlowLogo: React.FC<RentFlowLogoProps> = ({ className = 'w-10 h-10', size = 40 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="rf-bg-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9B0000" />
          <stop offset="50%" stopColor="#830000" />
          <stop offset="100%" stopColor="#550000" />
        </linearGradient>
        <linearGradient id="rf-white-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
        <linearGradient id="rf-accent-glow" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FF6B6B" />
          <stop offset="100%" stopColor="#FFA3A3" />
        </linearGradient>
      </defs>

      {/* Rounded Badge Base */}
      <rect width="512" height="512" rx="112" fill="url(#rf-bg-grad)" />
      <rect
        width="504"
        height="504"
        x="4"
        y="4"
        rx="108"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="6"
      />

      {/* Architectural Roof Gable */}
      <path
        d="M 256 86 L 396 196 L 358 196 L 256 116 L 154 196 L 116 196 Z"
        fill="url(#rf-accent-glow)"
      />

      {/* R Stem / Modern Column */}
      <rect x="156" y="210" width="46" height="216" rx="8" fill="url(#rf-white-grad)" />

      {/* R Upper Suite / Loop */}
      <path
        d="M 202 210 H 300 C 342 210 366 234 366 276 C 366 318 342 342 300 342 H 202 Z"
        fill="url(#rf-white-grad)"
      />
      {/* R Loop Inner Cutout */}
      <path
        d="M 202 248 H 294 C 314 248 324 258 324 276 C 324 294 314 304 294 304 H 202 Z"
        fill="#830000"
      />

      {/* Architectural Beam / Diagonal Leg of R */}
      <path d="M 276 332 L 362 426 H 304 L 234 340 Z" fill="url(#rf-white-grad)" />

      {/* Rental Unit Window Matrix Lights */}
      <rect x="220" y="260" width="12" height="12" rx="2" fill="url(#rf-accent-glow)" />
      <rect x="238" y="260" width="12" height="12" rx="2" fill="url(#rf-accent-glow)" />
      <rect x="256" y="260" width="12" height="12" rx="2" fill="url(#rf-accent-glow)" />
      <rect x="220" y="278" width="12" height="12" rx="2" fill="url(#rf-accent-glow)" />
      <rect x="238" y="278" width="12" height="12" rx="2" fill="url(#rf-accent-glow)" />
      <rect x="256" y="278" width="12" height="12" rx="2" fill="url(#rf-accent-glow)" />

      {/* Keyhole Accent */}
      <circle cx="256" cy="454" r="8" fill="url(#rf-accent-glow)" />
    </svg>
  );
};

