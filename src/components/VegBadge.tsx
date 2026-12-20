import React from "react";

interface VegBadgeProps {
  isVeg: boolean;
  showLabel?: boolean;
  size?: "sm" | "md";
}

export function VegBadge({
  isVeg,
  showLabel = false,
  size = "sm",
}: VegBadgeProps) {
  const box = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const dot = size === "sm" ? "h-2 w-2" : "h-2.5 w-2.5";

  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`inline-flex ${box} items-center justify-center rounded-[4px] border ${
          isVeg
            ? "border-emerald-400/90 bg-emerald-950/60"
            : "border-rose-400/90 bg-rose-950/60"
        }`}
        title={isVeg ? "Vegetarian" : "Non-Vegetarian"}
        aria-label={isVeg ? "Vegetarian" : "Non-Vegetarian"}
      >
        {isVeg ? (
          <span className={`${dot} rounded-full bg-emerald-400`} />
        ) : (
          <span
            className={`${dot} rounded-full bg-rose-400`}
          />
        )}
      </span>
      {showLabel && (
        <span
          className={`text-xs font-medium ${
            isVeg ? "text-emerald-300" : "text-rose-300"
          }`}
        >
          {isVeg ? "Pure Veg" : "Non-Veg"}
        </span>
      )}
    </span>
  );
}
