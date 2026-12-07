import React from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { HomepageSections } from "@/components/public/HomepageSections";

export default function HomePage() {
  return (
    <PublicShell theme="notion-neue">
      <HomepageSections />
    </PublicShell>
  );
}
