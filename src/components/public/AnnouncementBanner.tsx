"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

export function AnnouncementBanner() {
  const [dismissed, setDismissed] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [badge, setBadge] = useState("New");
  const [text, setText] = useState("NSUE Digital Administration & Student Updates");
  const [linkLabel, setLinkLabel] = useState("View Events");
  const [linkHref, setLinkHref] = useState("/events");

  useEffect(() => {
    let active = true;
    void fetch("/api/public/site", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (!active || !json?.banner) return;
        const b = json.banner;
        setEnabled(Boolean(b.banner_enabled));
        if (b.banner_badge) setBadge(String(b.banner_badge));
        if (b.banner_text) setText(String(b.banner_text));
        if (b.banner_link_label !== undefined) setLinkLabel(String(b.banner_link_label));
        if (b.banner_link_href) setLinkHref(String(b.banner_link_href));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (dismissed || !enabled) return null;

  return (
    <div
      role="region"
      aria-label="Announcement"
      className="relative w-full bg-[var(--ds-bg-banner)] text-[var(--ds-text-primary)] border-b border-[var(--ds-border-hairline)] px-4 py-2 text-[14px] leading-[20px]"
    >
      <div className="mx-auto max-w-[1252px] flex flex-wrap items-center justify-start md:justify-center gap-x-2.5 gap-y-1 pr-7">
        <span className="inline-flex items-center px-2 py-[2px] rounded-full text-[12px] font-semibold bg-[var(--ds-btn-primary-bg)] text-[var(--ds-btn-primary-fg)]">
          {badge}
        </span>
        <span className="font-normal">{text}</span>
        {linkLabel && linkHref ? (
          <Link
            href={linkHref}
            className="inline-flex items-center gap-1 font-medium text-[var(--ds-text-primary)] hover:underline whitespace-nowrap"
          >
            {linkLabel} <span aria-hidden="true">→</span>
          </Link>
        ) : null}
      </div>
      <button
        type="button"
        aria-label="Close banner"
        onClick={() => setDismissed(true)}
        className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-7 h-7 rounded-full text-[var(--ds-text-muted)] hover:bg-[var(--ds-bg-hover)] hover:text-[var(--ds-text-primary)] cursor-pointer transition-colors"
      >
        <span aria-hidden="true" className="text-[16px] leading-none">
          ×
        </span>
      </button>
    </div>
  );
}
