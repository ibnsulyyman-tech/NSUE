"use client";

import React, { useState } from "react";

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  content?: React.ReactNode;
}

export function Tabs({
  items,
  value,
  onChange,
  variant = "underline",
  className = "",
}: {
  items: TabItem[];
  value?: string;
  onChange?: (id: string) => void;
  variant?: "underline" | "pill";
  className?: string;
}) {
  const [internal, setInternal] = useState(items[0]?.id ?? "");
  const activeId = value ?? internal;
  const setActive = (id: string) => {
    if (!value) setInternal(id);
    onChange?.(id);
  };

  const activeItem = items.find((i) => i.id === activeId);

  return (
    <div className={className}>
      <div
        role="tablist"
        className={`flex items-center gap-1 ${
          variant === "underline"
            ? "border-b border-[var(--ds-border-hairline)]"
            : ""
        }`}
      >
        {items.map((item) => {
          const selected = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(item.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 h-[32px] text-[13px] font-medium cursor-pointer transition-colors ${
                variant === "pill"
                  ? selected
                    ? "rounded-[6px] bg-[var(--ds-bg-secondary)] text-[var(--ds-text-primary)]"
                    : "rounded-[6px] text-[var(--ds-text-muted)] hover:bg-[var(--ds-bg-hover)]"
                  : selected
                    ? "border-b-2 border-[var(--ds-text-primary)] text-[var(--ds-text-primary)] -mb-px"
                    : "text-[var(--ds-text-muted)] hover:text-[var(--ds-text-primary)]"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
      {activeItem?.content ? (
        <div role="tabpanel" className="pt-3">
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

export function Accordion({
  items,
  defaultOpenIds = [],
}: {
  items: AccordionItem[];
  defaultOpenIds?: string[];
}) {
  const [openIds, setOpenIds] = useState<Set<string>>(new Set(defaultOpenIds));

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="divide-y divide-[var(--ds-border-hairline)] border-t border-b border-[var(--ds-border-hairline)]">
      {items.map((item) => {
        const isOpen = openIds.has(item.id);
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => toggle(item.id)}
              className="flex items-center justify-between w-full py-4 text-left text-[15px] font-semibold text-[var(--ds-text-primary)] cursor-pointer hover:opacity-80"
            >
              <span>{item.title}</span>
              <span
                aria-hidden="true"
                className="text-[18px] leading-none font-normal text-[var(--ds-text-muted)] ml-4"
              >
                {isOpen ? "×" : "+"}
              </span>
            </button>
            {isOpen ? (
              <div className="pb-4 text-[14px] leading-[22px] text-[var(--ds-text-muted)]">
                {item.content}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
