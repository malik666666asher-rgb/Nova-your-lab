import React from 'react';

export const NovaLogo: React.FC<{className?: string}> = ({className = 'w-7 h-7'}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="64" height="64" rx="16" className="fill-slate-900 dark:fill-slate-950" />
    <ellipse
      cx="32"
      cy="32"
      rx="21"
      ry="8"
      transform="rotate(-32 32 32)"
      stroke="#06B6D4"
      strokeWidth="2.6"
    />
    <ellipse
      cx="32"
      cy="32"
      rx="21"
      ry="8"
      transform="rotate(32 32 32)"
      stroke="#818CF8"
      strokeWidth="2.4"
    />
    <circle cx="32" cy="32" r="6" fill="#06B6D4" />
    <circle cx="32" cy="32" r="2.6" fill="#E0F2FE" />
    <circle cx="48" cy="22" r="2.4" fill="#38BDF8" />
  </svg>
);
