"use client";

import React from "react";
import type { PublicDesignSystem } from "@/lib/theme/theme-registry";
import { AnnouncementBanner } from "./AnnouncementBanner";
import { PublicHeader } from "./PublicHeader";
import { PublicFooter } from "./PublicFooter";

export function PublicShell({
  theme,
  minimalFooter = false,
  children,
}: {
  theme: PublicDesignSystem;
  minimalFooter?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      data-design-system={theme}
      className="min-h-screen flex flex-col bg-[var(--ds-bg-canvas)] text-[var(--ds-text-primary)]"
    >
      <AnnouncementBanner />
      <PublicHeader />
      <main className="flex-1 w-full overflow-x-clip">{children}</main>
      <PublicFooter minimal={minimalFooter} />
    </div>
  );
}
