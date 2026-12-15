import React from "react";
import { getPublicSiteConfig } from "@/lib/public/server-data";
import { PublicSiteProvider } from "@/components/public/PublicSiteContext";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const siteConfig = await getPublicSiteConfig();
  return (
    <PublicSiteProvider initialConfig={siteConfig}>{children}</PublicSiteProvider>
  );
}
