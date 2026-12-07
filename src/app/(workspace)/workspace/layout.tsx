import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "NSUE Executive Workspace",
  robots: {
    index: false,
    follow: false,
  },
};

export default function WorkspaceRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
