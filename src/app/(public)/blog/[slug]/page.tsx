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
  const post = await getPublicPostBySlug(slug, "blog");
  if (!post) {
    return {
      title: "Blog & Stories",
      description: "Student stories, insights, and community articles from NSUE Egypt.",
      alternates: { canonical: `/blog/${slug}` },
    };
  }

  const title = post.seo_title || post.title;
  const description = post.seo_description || post.tagline || post.body.slice(0, 160);
  const image = post.seo_image_url || post.image_url || "/assets/website/nsue-logo.png";

  return {
    title,
    description,
    alternates: {
      canonical: `/blog/${slug}`,
    },
    openGraph: {
      type: "article",
      title,
      description,
      url: absoluteUrl(`/blog/${slug}`),
      publishedTime: post.published_at,
      authors: post.author_name ? [post.author_name] : ["NSUE Community"],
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

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <PublicArticleView
      slug={slug}
      kind="blog"
      backHref="/blog"
      backLabel="Back to Blog & Stories"
    />
  );
}
