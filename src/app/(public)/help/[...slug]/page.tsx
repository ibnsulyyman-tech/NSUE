import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/public/PublicShell";
import { PublicArticleView } from "@/components/public/PublicArticleView";
import { getPublicPostBySlug } from "@/lib/public/server-data";
import "@/styles/notion-help.css";

interface HelpPageData {
  route: string;
  title: string;
  html: string;
}

const HELP_DATA_DIR = path.join(process.cwd(), "src", "data", "help");
let cachedManifest: Record<string, string> | null = null;

function getManifest(): Record<string, string> {
  if (!cachedManifest) {
    const raw = fs.readFileSync(path.join(HELP_DATA_DIR, "_manifest.json"), "utf8");
    cachedManifest = JSON.parse(raw) as Record<string, string>;
  }
  return cachedManifest;
}

function loadLegacyHelpPage(slug?: string[]): HelpPageData | null {
  try {
    const route = slug && slug.length > 0 ? `/help/${slug.join("/")}` : "/help";
    const manifest = getManifest();
    const file = manifest[route];
    if (!file) return null;
    const raw = fs.readFileSync(path.join(HELP_DATA_DIR, file), "utf8");
    return JSON.parse(raw) as HelpPageData;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (slug && slug.length === 1) {
    const post = await getPublicPostBySlug(slug[0], "help");
    if (post) {
      return {
        title: `${post.seo_title || post.title} | NSUE Help Center`,
        description: post.seo_description || post.tagline || undefined,
        alternates: { canonical: `/help/${slug[0]}` },
      };
    }
  }
  const data = loadLegacyHelpPage(slug);
  return {
    title: data?.title ? `${data.title} | NSUE Help Center` : "NSUE Help Center",
    alternates: {
      canonical: slug && slug.length > 0 ? `/help/${slug.join("/")}` : "/help",
    },
  };
}

export default async function HelpDetailCatchAllPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;

  if (slug && slug.length === 1) {
    const post = await getPublicPostBySlug(slug[0], "help");
    if (post) {
      return (
        <PublicArticleView
          slug={slug[0]}
          kind="help"
          backHref="/help"
          backLabel="Back to Help Center"
        />
      );
    }
  }

  const data = loadLegacyHelpPage(slug);
  if (!data) {
    notFound();
  }

  return (
    <PublicShell theme="notion-neue">
      <div
        className="w-full overflow-x-clip bg-white"
        dangerouslySetInnerHTML={{ __html: data.html }}
      />
    </PublicShell>
  );
}
