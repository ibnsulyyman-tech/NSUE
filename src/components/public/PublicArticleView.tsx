"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PublicShell } from "@/components/public/PublicShell";
import type { PublicPost } from "@/lib/public/site-data";

export function PublicArticleView({
  slug,
  kind,
  backHref,
  backLabel,
}: {
  slug: string;
  kind: "news" | "blog" | "help";
  backHref: string;
  backLabel: string;
}) {
  const [post, setPost] = useState<PublicPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetch(`/api/public/posts?slug=${encodeURIComponent(slug)}`, {
      cache: "no-store",
    })
      .then(async (r) => {
        if (!active) return;
        if (!r.ok) {
          setNotFound(true);
          return;
        }
        const json = await r.json();
        if (json?.post) {
          setPost(json.post as PublicPost);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, kind]);

  return (
    <PublicShell theme="notion-neue">
      <article
        className="mx-auto max-w-[760px] px-5 pt-10 pb-20"
        style={{ fontFamily: "var(--ds-font-display)" }}
      >
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-[14px] text-[#615d59] hover:text-black no-underline mb-6"
        >
          <span aria-hidden="true">←</span> {backLabel}
        </Link>

        {loading ? (
          <div className="py-12 text-[15px] text-[#78736f]">Loading article...</div>
        ) : notFound || !post ? (
          <div className="py-12 space-y-3">
            <h1 className="m-0 text-[28px] font-bold">Article not found</h1>
            <p className="m-0 text-[15px] text-[#78736f]">
              This article may have been unpublished or moved.
            </p>
            <Link
              href={backHref}
              className="inline-flex items-center h-[36px] px-4 rounded-full bg-[#008751] text-white text-[14px] no-underline"
            >
              {backLabel}
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <header className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#615d59]">
                <span className="px-2.5 py-0.5 rounded-full bg-[#f6f5f4] font-medium text-[#2c2c2b]">
                  {post.category}
                </span>
                <span>·</span>
                <time dateTime={post.published_at}>
                  {new Date(post.published_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </time>
                {post.author_name ? (
                  <>
                    <span>·</span>
                    <span>By {post.author_name}</span>
                  </>
                ) : null}
              </div>

              <h1 className="m-0 text-[34px] md:text-[46px] font-semibold leading-[1.12] tracking-[-0.02em] text-black">
                {post.title}
              </h1>

              {post.tagline ? (
                <p className="m-0 text-[18px] leading-[1.5] text-[#615d59]">
                  {post.tagline}
                </p>
              ) : null}
            </header>

            {post.image_url && post.media_type !== "youtube" ? (
              <div className="rounded-[12px] overflow-hidden border border-black/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.image_url}
                  alt={post.title}
                  className="w-full max-h-[440px] object-cover block"
                />
              </div>
            ) : null}

            <div className="text-[16px] leading-[1.75] text-[#191918] whitespace-pre-wrap">
              {post.body}
            </div>

            {post.external_url ? (
              <div className="pt-4 border-t border-black/10">
                <a
                  href={post.external_url}
                  target={/^https?:\/\//i.test(post.external_url) ? "_blank" : "_self"}
                  rel={/^https?:\/\//i.test(post.external_url) ? "noreferrer" : undefined}
                  className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#008751] hover:underline"
                >
                  Open related resource ↗
                </a>
              </div>
            ) : null}
          </div>
        )}
      </article>
    </PublicShell>
  );
}
