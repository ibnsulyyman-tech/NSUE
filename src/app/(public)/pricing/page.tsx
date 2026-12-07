"use client";

import React from "react";
import Link from "next/link";
import { PublicShell } from "@/components/public/PublicShell";
import "@/styles/notion-events.css";

const TIERS = [
  {
    tag: "ALL NIGERIAN STUDENTS",
    title: "General Union Membership",
    subtitle: "Free · Open to every Nigerian student across Egyptian universities",
    points: [
      "Access to NSUE orientation, academic summits, and cultural programmes",
      "Residency, visa renewal, and university registration guidance",
      "Direct support through campus representatives and student help guides",
    ],
    cta: "Explore Student Guides",
    href: "/help",
  },
  {
    tag: "CAMPUS CHAPTERS",
    title: "University Representatives",
    subtitle: "Appointed campus coordinators across Cairo, Ain Shams, Mansoura & more",
    points: [
      "Direct coordination with the Office of the Education Secretary",
      "Campus student population mapping and welfare escalation",
      "Priority updates on union events and scholarship alerts",
    ],
    cta: "Contact Secretariat",
    href: "/contact",
  },
  {
    tag: "ELECTED LEADERSHIP",
    title: "Executive Council Portal",
    subtitle: "Dedicated digital headquarters for the 9 elected NSUE offices",
    points: [
      "Isolated office workspaces with Presidency & General Secretary oversight",
      "Central task register, meeting minutes, and resolutions tracking",
      "Public website publishing for events, news, and student guides",
    ],
    cta: "Executive Login",
    href: "/workspace/login",
  },
];

export default function PricingMembershipPage() {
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
                  <h1 className="EBeCla_heading">NSUE Membership &amp; Access</h1>
                  <p className="EBeCla_subheading">
                    Built for 4,000+ Nigerian students across Egypt — free student access, campus representation, and transparent executive governance.
                  </p>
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
                  {TIERS.map((tier) => (
                    <div key={tier.title} className="uD7svG_card">
                      <div className="p-6 flex flex-col justify-between h-full space-y-5">
                        <div className="space-y-2.5">
                          <div className="Db2fhq_semanticTypography Db2fhq_variantGlobalContext">
                            {tier.tag}
                          </div>
                          <h3 className="Db2fhq_semanticTypography Db2fhq_variantCardTitle m-0 text-[20px] font-bold leading-[1.3] text-black">
                            {tier.title}
                          </h3>
                          <p className="Db2fhq_semanticTypography Db2fhq_variantCardContext m-0 text-[14px] font-normal text-[#78736f]">
                            {tier.subtitle}
                          </p>
                          <ul className="m-0 pt-2 pl-4 space-y-1.5 text-[14px] text-black/80">
                            {tier.points.map((pt) => (
                              <li key={pt}>{pt}</li>
                            ))}
                          </ul>
                        </div>
                        <Link
                          href={tier.href}
                          className="inline-flex items-center justify-center w-fit h-[40px] px-5 rounded-[9999.01px] bg-[#008751] text-white hover:bg-[#006b3f] text-[14px] font-medium no-underline transition-colors"
                        >
                          {tier.cta}
                        </Link>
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
