export type ButtonVariant = "primary" | "secondary" | "ghost" | "outline";
export type ButtonSize = "sm" | "md" | "lg";

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-[28px] px-2 text-[14px] leading-[1.2]",
  md: "h-[36px] px-3.5 text-[14px] leading-[1.2]",
  lg: "h-[44px] px-[23px] text-[15px] leading-[1.2]",
};

export function getButtonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}) {
  const base =
    "inline-flex items-center justify-center gap-1.5 font-medium whitespace-nowrap select-none cursor-pointer transition-colors duration-150 focus-visible:outline-none disabled:opacity-50 disabled:cursor-not-allowed";

  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-[var(--ds-btn-primary-bg)] text-[var(--ds-btn-primary-fg)] hover:bg-[var(--ds-btn-primary-bg-hover)] border border-transparent",
    secondary:
      "bg-[var(--ds-btn-secondary-bg)] text-[var(--ds-btn-secondary-fg)] hover:bg-[var(--ds-btn-secondary-bg-hover)] border border-transparent",
    ghost:
      "bg-transparent text-[var(--ds-text-primary)] hover:bg-[var(--ds-bg-hover)] border border-transparent",
    outline:
      "bg-transparent text-[var(--ds-text-primary)] hover:bg-[var(--ds-bg-hover)] border border-[var(--ds-border-hairline)]",
  };

  return [
    base,
    sizeClasses[size],
    variants[variant],
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}
