"use client";

import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { NOTION_GIVE_IN_KIND_HTML } from "@/data/notion-give-in-kind-html";
import "@/styles/notion-nonprofits.css";

export default function GiveInKindPage() {
  return (
    <PublicShell theme="notion-neue">
      <div
        className="w-full overflow-x-clip bg-white"
        dangerouslySetInnerHTML={{ __html: NOTION_GIVE_IN_KIND_HTML }}
      />
    </PublicShell>
  );
}
