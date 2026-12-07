"use client";

import React, { useEffect, useRef, useState } from "react";

export function Tooltip({
  content,
  children,
  side = "top",
}: {
  content: string;
  children: React.ReactNode;
  side?: "top" | "bottom";
}) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open ? (
        <span
          role="tooltip"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-50 whitespace-nowrap px-2 py-1 rounded-[6px] text-[12px] leading-[16px] bg-[#191919] text-[#ffffff] shadow-md ${
            side === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5"
          }`}
        >
          {content}
        </span>
      ) : null}
    </span>
  );
}

export interface PopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: "left" | "right" | "center";
  placement?: "bottom" | "top";
  panelClassName?: string;
}

export function Popover({
  open,
  onOpenChange,
  trigger,
  children,
  align = "left",
  placement = "bottom",
  panelClassName = "",
}: PopoverProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        onOpenChange(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("mousedown", handleDown);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleDown);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, onOpenChange]);

  const alignCls =
    align === "right"
      ? "right-0"
      : align === "center"
        ? "left-1/2 -translate-x-1/2"
        : "left-0";

  const posCls =
    placement === "top" ? "bottom-full mb-2" : "top-full mt-2";

  return (
    <div ref={containerRef} className="relative inline-block">
      {trigger}
      {open ? (
        <div
          className={`absolute ${posCls} ${alignCls} z-50 border border-[var(--ds-border-popover)] bg-[var(--ds-bg-surface)] text-[var(--ds-text-primary)] ${panelClassName}`}
          style={{
            borderRadius: "var(--ds-radius-popover)",
            boxShadow: "var(--ds-shadow-popover)",
          }}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

export interface DropdownItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  shortcut?: string;
  danger?: boolean;
  onSelect: () => void;
}

export function Dropdown({
  trigger,
  items,
  align = "left",
  placement = "bottom",
}: {
  trigger: (props: { open: boolean; toggle: () => void }) => React.ReactNode;
  items: DropdownItem[];
  align?: "left" | "right";
  placement?: "bottom" | "top";
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      align={align}
      placement={placement}
      trigger={trigger({ open, toggle: () => setOpen((prev) => !prev) })}
      panelClassName="min-w-[200px] p-1"
    >
      <div role="menu" className="flex flex-col">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            role="menuitem"
            onClick={() => {
              item.onSelect();
              setOpen(false);
            }}
            className={`flex items-center justify-between gap-2 w-full px-2.5 py-1.5 rounded-[6px] text-left text-[13px] cursor-pointer transition-colors hover:bg-[var(--ds-bg-hover)] ${
              item.danger ? "text-[#cf5148]" : "text-[var(--ds-text-primary)]"
            }`}
          >
            <span className="flex items-center gap-2 truncate">
              {item.icon}
              <span className="truncate">{item.label}</span>
            </span>
            {item.shortcut ? (
              <span className="text-[11px] text-[var(--ds-text-muted)] shrink-0">
                {item.shortcut}
              </span>
            ) : null}
          </button>
        ))}
      </div>
    </Popover>
  );
}
