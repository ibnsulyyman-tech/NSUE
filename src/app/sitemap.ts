import type { MetadataRoute } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPostSlug, type PublicPost } from "@/lib/public/site-data";
import { DOC_ARTICLES } from "@/data/help-docs";

export const dynamic = "force-dynamic";

function isPublicRoute(route: string): boolean {
  return (
    route === "/" ||
    (
      route.startsWith("/") &&
      !route.startsWith("/workspace") &&
      !route.startsWith("/api") &&
      !route.startsWith("/login")
    )
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://nsue.netlify.app").replace(/\/+$/, "");
  const staticDocRoutes = DOC_ARTICLES.filter((a) => a.slug !== "overview").map(
    (a) => `/help/${a.slug}`
  );
  const staticRoutes = [
    "",
    "/news",
    "/blog",
    "/events",
    "/help",
    ...staticDocRoutes,
    "/contact",
    "/donate",
    "/give-in-kind",
    "/pricing",
    "/product/dev",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/news" || route === "/events" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data } = await supabase
        .from("public_posts")
        .select("id, kind, slug, title, published_at, is_archived")
        .eq("is_published", true);

      for (const row of (data ?? []) as PublicPost[]) {
        if (row.is_archived) continue;
        const slug = getPostSlug(row);
        const prefix =
          row.kind === "news"
            ? "/news"
            : row.kind === "blog"
              ? "/blog"
              : row.kind === "help"
                ? "/help"
                : null;
        if (!prefix) continue;
        const route = `${prefix}/${slug}`;
        if (isPublicRoute(route) && !entries.some((entry) => entry.url === `${baseUrl}${route}`)) {
          entries.push({
            url: `${baseUrl}${route}`,
            lastModified: new Date(row.published_at),
            changeFrequency: "weekly",
            priority: 0.7,
          });
        }
      }
    } catch {
      // Ignore DB errors during static build
    }
  }

  return entries;
}
