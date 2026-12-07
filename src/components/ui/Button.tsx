"use client";

import React from "react";
import {
  getButtonClasses,
  type ButtonSize,
  type ButtonVariant,
} from "./button-styles";

export { type ButtonSize, type ButtonVariant };

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", fullWidth, className, style, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={getButtonClasses({ variant, size, fullWidth, className })}
        style={{
          borderRadius: "var(--ds-btn-radius)",
          ...style,
        }}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  size?: "xs" | "sm" | "md";
  active?: boolean;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, size = "sm", active = false, className = "", style, children, ...props }, ref) => {
    const dims =
      size === "xs"
        ? "w-[20px] h-[20px]"
        : size === "sm"
          ? "w-[28px] h-[28px]"
          : "w-[36px] h-[36px]";

    return (
      <button
        ref={ref}
        type="button"
        aria-label={label}
        title={label}
        className={`inline-flex items-center justify-center rounded-[6px] cursor-pointer transition-colors duration-150 text-[var(--ds-text-primary)] hover:bg-[var(--ds-bg-hover)] focus-visible:outline-none ${
          active ? "bg-[var(--ds-bg-hover)]" : ""
        } ${dims} ${className}`}
        style={style}
        {...props}
      >
        {children}
      </button>
    );
  }
);
IconButton.displayName = "IconButton";
