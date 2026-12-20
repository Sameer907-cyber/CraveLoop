import React from "react";

interface CraveLoopLogoProps {
  compact?: boolean;
  className?: string;
}

export function CraveLoopLogo({
  compact = false,
  className = "",
}: CraveLoopLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF5200] via-[#FF7A00] to-[#FFB800] shadow-[0_0_24px_rgba(255,82,0,0.45)]">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8.5 16.5C5.73858 16.5 3.5 14.2614 3.5 11.5C3.5 8.73858 5.73858 6.5 8.5 6.5C10.9 6.5 12.1 8.5 13.5 11.5C14.9 14.5 16.1 16.5 18.5 16.5C20.433 16.5 22 14.933 22 13C22 11.067 20.433 9.5 18.5 9.5C16.9 9.5 15.8 10.7 14.7 12.6"
            stroke="#09090B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="18.5" cy="6.2" r="1.7" fill="#09090B" />
        </svg>
      </span>
      {!compact && (
        <span className="font-display text-xl font-extrabold tracking-tight text-white">
          Crave<span className="text-[#FF5200]">Loop</span>
        </span>
      )}
    </span>
  );
}
