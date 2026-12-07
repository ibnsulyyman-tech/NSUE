import React from "react";
import { PublicArticleView } from "@/components/public/PublicArticleView";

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
