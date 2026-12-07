"use client";

import React from "react";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, className = "", id, ...props }, ref) => {
    const generatedId = React.useId();
    const controlId = id ?? generatedId;
    return (
      <label
        htmlFor={controlId}
        className={`inline-flex items-center gap-2 cursor-pointer select-none text-[14px] text-[var(--ds-text-primary)] ${className}`}
      >
        <input
          ref={ref}
          id={controlId}
          type="checkbox"
          className="h-4 w-4 rounded-[4px] border border-[var(--ds-border-hairline)] accent-[var(--ds-btn-primary-bg)] cursor-pointer"
          {...props}
        />
        {label ? <span>{label}</span> : null}
      </label>
    );
  }
);
Checkbox.displayName = "Checkbox";

export interface RadioOption {
  value: string;
  label: string;
}

export interface RadioGroupProps {
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: RadioOption[];
  variant?: "segmented" | "inline";
  className?: string;
}

export function RadioGroup({
  name,
  value,
  onChange,
  options,
  variant = "segmented",
  className = "",
}: RadioGroupProps) {
  if (variant === "segmented") {
    return (
      <div
        role="radiogroup"
        className={`inline-flex items-center p-[3px] rounded-full bg-[var(--ds-bg-secondary)] border border-[var(--ds-border-hairline)] ${className}`}
      >
        {options.map((opt) => {
          const checked = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={checked}
              onClick={() => onChange(opt.value)}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium cursor-pointer transition-all duration-150 ${
                checked
                  ? "bg-[var(--ds-bg-surface)] text-[var(--ds-text-primary)] shadow-xs"
                  : "text-[var(--ds-text-muted)] hover:text-[var(--ds-text-primary)]"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div role="radiogroup" className={`flex flex-wrap items-center gap-4 ${className}`}>
      {options.map((opt) => {
        const checked = opt.value === value;
        return (
          <label
            key={opt.value}
            className="inline-flex items-center gap-2 cursor-pointer text-[14px] text-[var(--ds-text-primary)]"
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={checked}
              onChange={() => onChange(opt.value)}
              className="h-4 w-4 accent-[var(--ds-btn-primary-bg)] cursor-pointer"
            />
            <span>{opt.label}</span>
          </label>
        );
      })}
    </div>
  );
}
