import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HelpDocsShell } from "@/components/public/HelpDocsShell";
import { DOC_ARTICLES, getArticleBySlug } from "@/data/help-docs";

export function generateStaticParams() {
  return DOC_ARTICLES.filter((a) => a.slug !== "overview").map((a) => ({
    slug: a.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    return { title: "Not Found | NSUE Docs" };
  }
  return {
    title: `${article.title} | NSUE Handbook`,
    description: article.summary,
    alternates: {
      canonical: `/help/${slug}`,
    },
    openGraph: {
      title: `${article.title} | NSUE Handbook`,
      description: article.summary,
      url: `/help/${slug}`,
      type: "article",
    },
  };
}

export default async function HelpDocArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    notFound();
  }
  return <HelpDocsShell article={article} />;
}
