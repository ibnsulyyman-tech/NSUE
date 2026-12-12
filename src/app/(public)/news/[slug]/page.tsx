import type { Metadata } from "next";
import React from "react";
import { PublicArticleView } from "@/components/public/PublicArticleView";
import { getPublicPostBySlug } from "@/lib/public/server-data";
import { absoluteUrl } from "@/lib/public/site-url";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublicPostBySlug(slug, "news");
  if (!post) {
    return {
      title: "News & Announcements",
      description: "Official news and announcements from the Nigerian Students' Union in Egypt (NSUE).",
      alternates: { canonical: `/news/${slug}` },
    };
  }

  const title = post.seo_title || post.title;
  const description = post.seo_description || post.tagline || post.body.slice(0, 160);
  const image = post.seo_image_url || post.image_url || "/assets/website/nsue-logo.png";

  return {
    title,
    description,
    alternates: {
      canonical: `/news/${slug}`,
    },
    openGraph: {
      type: "article",
      title,
      description,
      url: absoluteUrl(`/news/${slug}`),
      publishedTime: post.published_at,
      authors: post.author_name ? [post.author_name] : ["NSUE Secretariat"],
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <PublicArticleView
      slug={slug}
      kind="news"
      backHref="/news"
      backLabel="Back to What's New"
    />
  );
}
