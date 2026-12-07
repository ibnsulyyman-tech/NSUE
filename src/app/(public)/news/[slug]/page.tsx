import React from "react";
import { PublicArticleView } from "@/components/public/PublicArticleView";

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
