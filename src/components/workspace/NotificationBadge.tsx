"use client";

import React from "react";

export function NotificationBadge({
  count,
  placement = "corner",
  label,
}: {
  count: number;
  placement?: "corner" | "inline";
  label?: string;
}) {
  if (!count || count <= 0) return null;

  const display = count > 99 ? "99+" : String(count);

  if (placement === "inline") {
    return (
      <span
        aria-label={label ?? `${count} awaiting attention`}
        className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#d92d20] text-white text-[11px] font-semibold leading-none tabular-nums shrink-0"
      >
        {display}
      </span>
    );
  }

  return (
    <span
      aria-label={label ?? `${count} awaiting attention`}
      className="pointer-events-none absolute -top-2 -right-1.5 z-10 min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#d92d20] text-white text-[11px] font-semibold leading-none tabular-nums inline-flex items-center justify-center ring-2 ring-[var(--ds-bg-canvas)] shadow-xs"
    >
      {display}
    </span>
  );
}
