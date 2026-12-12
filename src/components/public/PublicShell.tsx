import React from "react";
import type { PublicDesignSystem } from "@/lib/theme/theme-registry";
import { getPublicSiteConfig } from "@/lib/public/server-data";
import { PublicSiteProvider } from "./PublicSiteContext";
import { AnnouncementBanner } from "./AnnouncementBanner";
import { PublicHeader } from "./PublicHeader";
import { PublicFooter } from "./PublicFooter";

export async function PublicShell({
  theme,
  minimalFooter = false,
  children,
}: {
  theme: PublicDesignSystem;
  minimalFooter?: boolean;
  children: React.ReactNode;
}) {
  const siteConfig = await getPublicSiteConfig();

  return (
    <PublicSiteProvider initialConfig={siteConfig}>
      <div
        data-design-system={theme}
        className="min-h-screen flex flex-col bg-[var(--ds-bg-canvas)] text-[var(--ds-text-primary)]"
      >
        <AnnouncementBanner />
        <PublicHeader />
        <main className="flex-1 w-full overflow-x-clip">{children}</main>
        <PublicFooter minimal={minimalFooter} />
      </div>
    </PublicSiteProvider>
  );
}
