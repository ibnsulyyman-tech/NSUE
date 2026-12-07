import React from "react";

export function Card({
  className = "",
  style,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] text-[var(--ds-text-primary)] ${className}`}
      style={{ borderRadius: "var(--ds-radius-card)", ...style }}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({
  variant = "neutral",
  className = "",
  children,
}: {
  variant?: "neutral" | "accent" | "dark";
  className?: string;
  children: React.ReactNode;
}) {
  const styles: Record<"neutral" | "accent" | "dark", string> = {
    neutral:
      "bg-[var(--ds-bg-secondary)] text-[var(--ds-text-primary)] border border-[var(--ds-border-hairline)]",
    accent:
      "bg-[var(--ds-btn-primary-bg)] text-[var(--ds-btn-primary-fg)] border border-transparent",
    dark: "bg-[#008751] text-[#ffffff] border border-transparent",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[12px] font-medium leading-[16px] ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Avatar({
  name,
  src,
  size = 24,
  className = "",
}: {
  name: string;
  src?: string;
  size?: number;
  className?: string;
}) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        className={`rounded-full object-cover shrink-0 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-label={name}
      className={`inline-flex items-center justify-center rounded-full bg-[var(--ds-bg-secondary)] border border-[var(--ds-border-hairline)] text-[var(--ds-text-primary)] font-semibold shrink-0 select-none ${className}`}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.45)) }}
    >
      {initial}
    </span>
  );
}

export function Divider({
  orientation = "horizontal",
  className = "",
}: {
  orientation?: "horizontal" | "vertical";
  className?: string;
}) {
  if (orientation === "vertical") {
    return (
      <span
        role="separator"
        aria-orientation="vertical"
        className={`inline-block w-px h-4 bg-[var(--ds-border-hairline)] ${className}`}
      />
    );
  }
  return (
    <hr
      className={`border-0 border-t border-[var(--ds-border-hairline)] w-full my-2 ${className}`}
    />
  );
}

export function Skeleton({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[6px] bg-[var(--ds-bg-secondary)] ${className}`}
      style={style}
    />
  );
}
