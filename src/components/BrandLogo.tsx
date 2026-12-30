import React, { useState } from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ compact = false, className = '' }: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={`font-display font-bold tracking-tight text-[#062849] dark:text-slate-100 whitespace-nowrap shrink-0 ${className}`}
      >
        Grow My School
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <img
        src="/assets/aistudio/Untitled_Design_17a3a79b.png"
        alt="Grow My School"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${
          compact ? 'h-9 w-9' : 'h-10 w-10'
        } object-contain shrink-0 rounded-md dark:bg-white dark:p-0.5 transition-colors`}
      />
      <span className="font-display text-lg font-bold tracking-tight text-[#062849] dark:text-white whitespace-nowrap shrink-0">
        Grow My School
      </span>
    </span>
  );
}
