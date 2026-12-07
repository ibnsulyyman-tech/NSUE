"use client";

import React from "react";

const fieldBase =
  "w-full rounded-[6px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] text-[var(--ds-text-primary)] placeholder:text-[var(--ds-text-muted)] text-[14px] leading-[20px] transition-shadow duration-150 focus:outline-none focus:shadow-[var(--ds-focus-ring)] disabled:opacity-50";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ leadingIcon, className = "", ...props }, ref) => {
    if (!leadingIcon) {
      return (
        <input
          ref={ref}
          className={`${fieldBase} h-[34px] px-2.5 ${className}`}
          {...props}
        />
      );
    }
    return (
      <div className="relative flex items-center w-full">
        <span className="pointer-events-none absolute left-2.5 text-[var(--ds-text-muted)] flex items-center">
          {leadingIcon}
        </span>
        <input
          ref={ref}
          className={`${fieldBase} h-[34px] pl-8 pr-2.5 ${className}`}
          {...props}
        />
      </div>
    );
  }
);
Input.displayName = "Input";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = "", ...props }, ref) => (
    <textarea
      ref={ref}
      className={`${fieldBase} min-h-[84px] p-2.5 resize-y ${className}`}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = "", children, ...props }, ref) => (
    <select
      ref={ref}
      className={`${fieldBase} h-[34px] px-2.5 cursor-pointer ${className}`}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = "Select";
