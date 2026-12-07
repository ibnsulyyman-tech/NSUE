"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { PublicShell } from "@/components/public/PublicShell";
import {
  DOC_ARTICLES,
  DOC_CHAPTERS,
  getAdjacentArticles,
  type DocArticle,
  type DocBlock,
} from "@/data/help-docs";

function articleHref(slug: string): string {
  return slug === "overview" ? "/help" : `/help/${slug}`;
}

function CalloutBlock({
  variant,
  title,
  body,
}: {
  variant: "info" | "tip" | "warning" | "important";
  title: string;
  body: string;
}) {
  const styles: Record<typeof variant, { box: string; title: string; badge: string }> = {
    tip: {
      box: "bg-[#f2faf5] border-[#008751]/30 text-[#0c3b26]",
      title: "text-[#006837]",
      badge: "TIP",
    },
    info: {
      box: "bg-[#f4f7fb] border-[#3b82f6]/25 text-[#1e293b]",
      title: "text-[#1d4ed8]",
      badge: "NOTE",
    },
    warning: {
      box: "bg-[#fffbeb] border-[#f59e0b]/35 text-[#451a03]",
      title: "text-[#b45309]",
      badge: "WARNING",
    },
    important: {
      box: "bg-[#fef2f2] border-[#ef4444]/30 text-[#450a0a]",
      title: "text-[#b91c1c]",
      badge: "IMPORTANT",
    },
  };
  const s = styles[variant];
  return (
    <div className={`my-5 rounded-[10px] border p-4 ${s.box}`}>
      <div className={`text-[12px] font-bold tracking-wide uppercase mb-1 ${s.title}`}>
        {s.badge} · {title}
      </div>
      <p className="m-0 text-[14.5px] leading-[1.6]">{body}</p>
    </div>
  );
}

function RenderBlock({ block }: { block: DocBlock }) {
  switch (block.type) {
    case "paragraph":
      return (
        <p className="my-3.5 text-[15.5px] leading-[1.7] text-[#27272a]">
          {block.text}
        </p>
      );
    case "callout":
      return (
        <CalloutBlock
          variant={block.variant}
          title={block.title}
          body={block.body}
        />
      );
    case "list":
      if (block.ordered) {
        return (
          <ol className="my-4 space-y-3 pl-0 list-none">
            {block.items.map((item, idx) => (
              <li
                key={idx}
                className="flex gap-3 rounded-[10px] border border-black/[0.07] bg-[#fafafa] p-3.5"
              >
                <span className="shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#008751] text-white text-[12px] font-bold mt-0.5">
                  {idx + 1}
                </span>
                <div className="min-w-0 text-[14.5px] leading-[1.6] text-[#27272a]">
                  {item.label ? (
                    <div className="font-semibold text-black mb-0.5">{item.label}</div>
                  ) : null}
                  <div>{item.text}</div>
                </div>
              </li>
            ))}
          </ol>
        );
      }
      return (
        <ul className="my-4 space-y-2.5 pl-5 list-disc marker:text-[#008751]">
          {block.items.map((item, idx) => (
            <li key={idx} className="text-[15px] leading-[1.65] text-[#27272a]">
              {item.label ? (
                <strong className="font-semibold text-black">{item.label}: </strong>
              ) : null}
              <span>{item.text}</span>
            </li>
          ))}
        </ul>
      );
    case "table":
      return (
        <div className="my-5 w-full overflow-x-auto rounded-[10px] border border-black/10">
          <table className="w-full min-w-[480px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="bg-[#f6f6f5] border-b border-black/10">
                {block.headers.map((h) => (
                  <th
                    key={h}
                    className="px-4 py-2.5 font-semibold text-black whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06] bg-white">
              {block.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#fafafa] transition-colors">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-4 py-3 leading-[1.55] align-top ${
                        cIdx === 0 ? "font-medium text-black" : "text-[#3f3f46]"
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "cards":
      return (
        <div className="my-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {block.cards.map((card) => (
            <Link
              key={card.href + card.title}
              href={card.href}
              className="group block rounded-[12px] border border-black/10 bg-white p-4 no-underline transition-all hover:border-[#008751]/50 hover:shadow-sm"
            >
              {card.tag ? (
                <div className="text-[11px] font-bold tracking-wider uppercase text-[#008751] mb-1">
                  {card.tag}
                </div>
              ) : null}
              <div className="text-[15.5px] font-semibold text-black group-hover:text-[#006837] transition-colors">
                {card.title} →
              </div>
              <p className="mt-1.5 mb-0 text-[13.5px] leading-[1.5] text-[#52525b]">
                {card.description}
              </p>
            </Link>
          ))}
        </div>
      );
  }
}

function SidebarNav({
  activeSlug,
  query,
  onQueryChange,
  onNavigate,
}: {
  activeSlug: string;
  query: string;
  onQueryChange: (val: string) => void;
  onNavigate?: () => void;
}) {
  const normalized = query.trim().toLowerCase();

  const matchingArticles = useMemo(() => {
    if (!normalized) return null;
    return DOC_ARTICLES.filter((a) => {
      if (
        a.title.toLowerCase().includes(normalized) ||
        a.summary.toLowerCase().includes(normalized) ||
        a.chapterTitle.toLowerCase().includes(normalized)
      ) {
        return true;
      }
      return a.sections.some(
        (s) =>
          s.heading.toLowerCase().includes(normalized) ||
          JSON.stringify(s.blocks).toLowerCase().includes(normalized)
      );
    });
  }, [normalized]);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-4">
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search handbook..."
          aria-label="Search NSUE documentation"
          className="w-full h-[38px] px-3 text-[13.5px] rounded-[8px] border border-black/15 bg-white text-black placeholder:text-[#71717a] outline-none focus:border-[#008751]"
        />
      </div>

      {matchingArticles ? (
        <div className="space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717a] px-2 mb-2">
            Search results ({matchingArticles.length})
          </div>
          {matchingArticles.length === 0 ? (
            <div className="px-2 py-3 text-[13.5px] text-[#71717a]">
              No matching chapters or guides found.
            </div>
          ) : (
            matchingArticles.map((art) => {
              const isActive = art.slug === activeSlug;
              return (
                <Link
                  key={art.slug}
                  href={articleHref(art.slug)}
                  onClick={onNavigate}
                  className={`block rounded-[7px] px-2.5 py-2 text-[13.5px] no-underline transition-colors ${
                    isActive
                      ? "bg-[#eef6f1] text-[#006837] font-semibold"
                      : "text-[#3f3f46] hover:bg-black/[0.04] hover:text-black"
                  }`}
                >
                  <div className="text-[11px] text-[#71717a]">{art.chapterTitle}</div>
                  <div>{art.shortTitle}</div>
                </Link>
              );
            })
          )}
        </div>
      ) : (
        <nav aria-label="Documentation Chapters" className="space-y-5 pb-8">
          {DOC_CHAPTERS.map((chapter) => {
            const items = DOC_ARTICLES.filter((a) => a.chapterId === chapter.id);
            return (
              <div key={chapter.id}>
                <div className="px-2 mb-1.5 text-[11.5px] font-bold uppercase tracking-wider text-[#52525b]">
                  {chapter.title}
                </div>
                <ul className="m-0 p-0 list-none space-y-0.5">
                  {items.map((art) => {
                    const isActive = art.slug === activeSlug;
                    return (
                      <li key={art.slug}>
                        <Link
                          href={articleHref(art.slug)}
                          onClick={onNavigate}
                          className={`block rounded-[7px] px-2.5 py-1.5 text-[13.5px] leading-[1.4] no-underline transition-colors ${
                            isActive
                              ? "bg-[#eef6f1] text-[#006837] font-semibold border-l-2 border-[#008751]"
                              : "text-[#3f3f46] hover:bg-black/[0.04] hover:text-black"
                          }`}
                        >
                          {art.shortTitle}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
      )}
    </div>
  );
}

export function HelpDocsShell({ article }: { article: DocArticle }) {
  const [query, setQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const { prev, next } = getAdjacentArticles(article.slug);

  return (
    <PublicShell theme="notion-neue">
      <div
        className="min-h-[calc(100vh-64px)] bg-white text-black"
        style={{ fontFamily: "var(--ds-font-display)" }}
      >
        {/* Mobile sticky sub-bar */}
        <div className="lg:hidden sticky top-[64px] z-30 flex items-center justify-between gap-3 border-b border-black/10 bg-white/95 backdrop-blur px-4 py-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex items-center gap-2 rounded-[8px] border border-black/15 bg-white px-3 py-1.5 text-[13.5px] font-medium text-black hover:bg-black/[0.03]"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
            Chapters
          </button>
          <span className="truncate text-[13px] font-medium text-[#52525b]">
            {article.shortTitle}
          </span>
        </div>

        {/* Mobile slide-over drawer */}
        {mobileMenuOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 w-[85%] max-w-[320px] h-full bg-white shadow-xl flex flex-col">
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-black/10">
                <span className="text-[14px] font-bold text-black">
                  NSUE Documentation
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-[6px] px-2 py-1 text-[13px] font-medium text-[#52525b] hover:bg-black/5"
                >
                  Close ✕
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                <SidebarNav
                  activeSlug={article.slug}
                  query={query}
                  onQueryChange={setQuery}
                  onNavigate={() => setMobileMenuOpen(false)}
                />
              </div>
            </div>
          </div>
        ) : null}

        {/* Main 3-column docs container */}
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 flex gap-8 lg:gap-10">
          {/* Left Sidebar (Desktop) */}
          <aside className="hidden lg:block w-[270px] shrink-0 border-r border-black/[0.08] pr-5 py-8">
            <div className="sticky top-[88px] max-h-[calc(100vh-110px)] overflow-y-auto pr-1">
              <SidebarNav
                activeSlug={article.slug}
                query={query}
                onQueryChange={setQuery}
              />
            </div>
          </aside>

          {/* Center Article Body */}
          <main className="flex-1 min-w-0 py-8 lg:py-10 max-w-[780px]">
            {/* Breadcrumb */}
            <div className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-[#71717a] mb-3">
              <Link href="/help" className="no-underline text-[#008751] hover:underline font-medium">
                NSUE Docs
              </Link>
              <span>/</span>
              <span>{article.chapterTitle}</span>
            </div>

            {/* Badge & Read time */}
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              {article.badge ? (
                <span className="inline-flex items-center rounded-full bg-[#eef6f1] px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#006837]">
                  {article.badge}
                </span>
              ) : null}
              <span className="text-[12.5px] text-[#71717a]">{article.readTime}</span>
            </div>

            {/* Title & Lead */}
            <h1 className="m-0 text-[30px] sm:text-[38px] font-bold leading-[1.15] tracking-tight text-black">
              {article.title}
            </h1>
            <p className="mt-3 mb-0 text-[16.5px] leading-[1.6] text-[#52525b]">
              {article.summary}
            </p>

            {/* Mobile/Tablet "On this page" collapsible */}
            {article.sections.length > 1 ? (
              <div className="xl:hidden mt-6 rounded-[10px] border border-black/10 bg-[#fafafa]">
                <button
                  type="button"
                  onClick={() => setMobileTocOpen((v) => !v)}
                  className="w-full flex items-center justify-between px-4 py-2.5 text-[13px] font-semibold text-black"
                >
                  <span>On this page</span>
                  <span>{mobileTocOpen ? "−" : "+"}</span>
                </button>
                {mobileTocOpen ? (
                  <ul className="m-0 px-4 pb-3 pt-1 list-none space-y-1.5 border-t border-black/[0.06]">
                    {article.sections.map((s) => (
                      <li key={s.id}>
                        <a
                          href={`#${s.id}`}
                          onClick={() => setMobileTocOpen(false)}
                          className="text-[13.5px] text-[#006837] no-underline hover:underline"
                        >
                          {s.heading}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}

            <hr className="my-7 border-0 border-t border-black/[0.08]" />

            {/* Sections */}
            <div className="space-y-9">
              {article.sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-[120px]">
                  <h2 className="m-0 mb-3 text-[22px] sm:text-[24px] font-bold leading-[1.25] text-black">
                    {section.heading}
                  </h2>
                  {section.blocks.map((block, bIdx) => (
                    <RenderBlock key={bIdx} block={block} />
                  ))}
                </section>
              ))}
            </div>

            {/* Prev / Next Navigation */}
            <div className="mt-12 pt-6 border-t border-black/10 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {prev ? (
                <Link
                  href={articleHref(prev.slug)}
                  className="block rounded-[10px] border border-black/10 p-4 no-underline hover:border-[#008751]/50 transition-colors"
                >
                  <div className="text-[11.5px] font-semibold uppercase tracking-wider text-[#71717a]">
                    ← Previous
                  </div>
                  <div className="mt-1 text-[15px] font-semibold text-black">
                    {prev.shortTitle}
                  </div>
                </Link>
              ) : (
                <div />
              )}
              {next ? (
                <Link
                  href={articleHref(next.slug)}
                  className="block rounded-[10px] border border-black/10 p-4 text-right no-underline hover:border-[#008751]/50 transition-colors"
                >
                  <div className="text-[11.5px] font-semibold uppercase tracking-wider text-[#71717a]">
                    Next →
                  </div>
                  <div className="mt-1 text-[15px] font-semibold text-black">
                    {next.shortTitle}
                  </div>
                </Link>
              ) : null}
            </div>
          </main>

          {/* Right Sidebar: On this page (Desktop XL) */}
          <aside className="hidden xl:block w-[210px] shrink-0 py-10">
            <div className="sticky top-[88px]">
              <div className="text-[11.5px] font-bold uppercase tracking-wider text-[#52525b] mb-3">
                On this page
              </div>
              <ul className="m-0 p-0 list-none space-y-2 border-l border-black/10 pl-3">
                {article.sections.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="block text-[13px] leading-[1.4] text-[#52525b] no-underline hover:text-[#008751] transition-colors"
                    >
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </PublicShell>
  );
}
