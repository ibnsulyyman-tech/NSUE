"use client";

import React, { createContext, useContext } from "react";
import type { PublicSiteConfig } from "@/lib/public/server-data";
import {
  DEFAULT_CONTACT_INFO,
  DEFAULT_FOOTER_COLUMNS,
  DEFAULT_HEADER_LINKS,
  DEFAULT_HOMEPAGE_CONFIG,
  DEFAULT_RESOURCES_GROUPS,
} from "@/lib/public/site-data";

const FALLBACK_CONFIG: PublicSiteConfig = {
  banner: {
    banner_enabled: true,
    banner_badge: "New",
    banner_text: "NSUE Digital Administration & Student Updates",
    banner_link_label: "View Events",
    banner_link_href: "/events",
  },
  homepage: DEFAULT_HOMEPAGE_CONFIG,
  navigation: {
    header_links: DEFAULT_HEADER_LINKS,
    resources_groups: DEFAULT_RESOURCES_GROUPS,
    footer_columns: DEFAULT_FOOTER_COLUMNS,
    contact_info: DEFAULT_CONTACT_INFO,
  },
  executives: [],
};

const PublicSiteContext = createContext<PublicSiteConfig>(FALLBACK_CONFIG);

export function PublicSiteProvider({
  initialConfig,
  children,
}: {
  initialConfig?: PublicSiteConfig;
  children: React.ReactNode;
}) {
  return (
    <PublicSiteContext.Provider value={initialConfig ?? FALLBACK_CONFIG}>
      {children}
    </PublicSiteContext.Provider>
  );
}

export function usePublicSite(): PublicSiteConfig {
  return useContext(PublicSiteContext);
}
