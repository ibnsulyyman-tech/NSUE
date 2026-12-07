"use client";

import React from "react";
import Link from "next/link";
import { PublicShell } from "@/components/public/PublicShell";
import "@/styles/notion-events.css";

const MODULES = [
  {
    tag: "EXECUTIVE HUB",
    title: "9 Isolated Office Workspaces",
    summary:
      "Each executive office manages its own tasks, projects, and reports while feeding central oversight dashboards.",
  },
  {
    tag: "TRANSPARENCY",
    title: "Central Registers & Financial Oversight",
    summary:
      "Shared Executive Task Register, Decisions Register, Meetings & Minutes, and portfolio financial summaries.",
  },
  {
    tag: "STUDENT PORTAL",
    title: "Live Events, News & Help Guides",
    summary:
      "Managed directly by the Office of the PRO so students always receive verified updates.",
  },
];

export default function ProductInfrastructurePage() {
  return (
    <PublicShell theme="notion-neue">
      <div
        className="mx-auto max-w-[1252px] px-5 pt-10 pb-20 overflow-x-clip bg-white [&_h1]:!font-[family-name:var(--ds-font-display)] [&_h1]:!text-[40px] md:[&_h1]:!text-[64px] [&_h1]:!leading-[1.05] [&_h1]:!font-semibold"
        style={{ fontFamily: "var(--ds-font-display)" }}
      >
        <div className="-AT2qq_sections">
          <section>
            <div
              className="UKJ8ba_limit UKJ8ba_limitL"
              style={
                {
                  "--limit-s": "620px",
                  "--limit-m": "940px",
                  "--limit-l": "1392px",
                  "--limit-1080": "1080px",
                } as React.CSSProperties
              }
            >
              <div className="EBeCla_container">
                <div className="EBeCla_hero">
                  <h1 className="EBeCla_heading">NSUE Digital Infrastructure</h1>
                  <p className="EBeCla_subheading">
                    Purpose-built digital administration system powering the Nigerian Students&apos; Union in Egypt.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/workspace/login"
                    className="inline-flex items-center justify-center h-[44px] px-[23px] rounded-[9999.01px] bg-[#008751] text-white hover:bg-[#006b3f] text-[15px] font-medium no-underline transition-colors"
                  >
                    Executive Login
                  </Link>
                  <Link
                    href="/help"
                    className="inline-flex items-center justify-center h-[44px] px-[23px] rounded-[9999.01px] border border-[#008751]/30 bg-white text-[#006837] hover:bg-[#eef6f1] text-[15px] font-medium no-underline transition-colors"
                  >
                    Read NSUE Docs &amp; Guides
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <section>
            <div
              className="UKJ8ba_limit UKJ8ba_limitL"
              style={
                {
                  "--limit-s": "620px",
                  "--limit-m": "940px",
                  "--limit-l": "1392px",
                  "--limit-1080": "1080px",
                } as React.CSSProperties
              }
            >
              <div className="_1GwQ4W_container" style={{ marginTop: "32px" }}>
                <div className="_1GwQ4W_grid">
                  {MODULES.map((m) => (
                    <div key={m.title} className="uD7svG_card">
                      <div className="p-6 space-y-2">
                        <div className="Db2fhq_semanticTypography Db2fhq_variantGlobalContext">
                          {m.tag}
                        </div>
                        <h3 className="Db2fhq_semanticTypography Db2fhq_variantCardTitle m-0 text-[18px] font-bold leading-[1.3] text-black">
                          {m.title}
                        </h3>
                        <p className="Db2fhq_semanticTypography Db2fhq_variantCardContext m-0 text-[14px] font-normal leading-[1.5] text-[#78736f]">
                          {m.summary}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </PublicShell>
  );
}
