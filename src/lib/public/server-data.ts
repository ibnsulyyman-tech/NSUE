import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import {
  DEFAULT_CONTACT_INFO,
  DEFAULT_FOOTER_COLUMNS,
  DEFAULT_HEADER_LINKS,
  DEFAULT_HOMEPAGE_CONFIG,
  DEFAULT_RESOURCES_GROUPS,
  getPostSlug,
  isBannerActiveNow,
  type HomepageConfig,
  type PublicBannerSettings,
  type PublicContactInfo,
  type PublicExecutiveEntry,
  type PublicFooterColumn,
  type PublicNavLink,
  type PublicPost,
  type PublicResourcesGroups,
} from "@/lib/public/site-data";

export interface PublicSiteConfig {
  banner: PublicBannerSettings;
  homepage: HomepageConfig;
  navigation: {
    header_links: PublicNavLink[];
    resources_groups: PublicResourcesGroups;
    footer_columns: PublicFooterColumn[];
    contact_info: PublicContactInfo;
  };
  executives: PublicExecutiveEntry[];
}

export const DEFAULT_PUBLIC_SITE_CONFIG: PublicSiteConfig = {
  banner: {
    banner_enabled: true,
    banner_badge: "New",
    banner_text: "NSUE Digital Administration & Student Updates",
    banner_link_label: "View Events",
    banner_link_href: "/events",
  },
  homepage: DEFAULT_HOMEPAGE_CONFIG,
  navigation: {
    header_links: DEFAULT_HEADER_LINKS,
    resources_groups: DEFAULT_RESOURCES_GROUPS,
    footer_columns: DEFAULT_FOOTER_COLUMNS,
    contact_info: DEFAULT_CONTACT_INFO,
  },
  executives: [],
};

function createStatelessPublicSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

async function fetchPublicSiteConfigUncached(): Promise<PublicSiteConfig> {
  try {
    const supabase = createStatelessPublicSupabase();
    if (!supabase) return DEFAULT_PUBLIC_SITE_CONFIG;

    const [{ data: settings }, { data: navRow, error: navErr }, { data: execData, error: execErr }] =
      await Promise.all([
        supabase.from("public_site_settings").select("*").limit(1).maybeSingle(),
        supabase
          .from("public_navigation_settings")
          .select("header_links, resources_groups, footer_columns, contact_info")
          .limit(1)
          .maybeSingle(),
        supabase.rpc("get_public_executive_directory"),
      ]);

    const banner: PublicBannerSettings = settings
      ? {
          banner_enabled: Boolean(settings.banner_enabled),
          banner_badge: String(settings.banner_badge ?? "New"),
          banner_text: String(settings.banner_text ?? ""),
          banner_link_label: String(settings.banner_link_label ?? ""),
          banner_link_href: String(settings.banner_link_href ?? "/events"),
          banner_priority:
            typeof settings.banner_priority === "number" ? settings.banner_priority : 1,
          banner_starts_at: settings.banner_starts_at ?? null,
          banner_ends_at: settings.banner_ends_at ?? null,
        }
      : DEFAULT_PUBLIC_SITE_CONFIG.banner;

    banner.banner_enabled = isBannerActiveNow(banner);

    const homepage: HomepageConfig = {
      ...DEFAULT_HOMEPAGE_CONFIG,
      ...((settings?.homepage_config as Record<string, string> | null) ?? {}),
    };

    let navigation = DEFAULT_PUBLIC_SITE_CONFIG.navigation;
    if (!navErr && navRow) {
      navigation = {
        header_links:
          Array.isArray(navRow.header_links) && navRow.header_links.length > 0
            ? navRow.header_links
            : DEFAULT_HEADER_LINKS,
        resources_groups:
          navRow.resources_groups &&
          typeof navRow.resources_groups === "object" &&
          "unionFor" in navRow.resources_groups
            ? navRow.resources_groups
            : DEFAULT_RESOURCES_GROUPS,
        footer_columns:
          Array.isArray(navRow.footer_columns) && navRow.footer_columns.length > 0
            ? navRow.footer_columns
            : DEFAULT_FOOTER_COLUMNS,
        contact_info: {
          ...DEFAULT_CONTACT_INFO,
          ...((navRow.contact_info as Record<string, string> | null) ?? {}),
        },
      };
    }

    const executives: PublicExecutiveEntry[] =
      !execErr && Array.isArray(execData) ? (execData as PublicExecutiveEntry[]) : [];

    return {
      banner,
      homepage,
      navigation,
      executives,
    };
  } catch {
    return DEFAULT_PUBLIC_SITE_CONFIG;
  }
}

export const getPublicSiteConfig = unstable_cache(
  fetchPublicSiteConfigUncached,
  ["public-site-config"],
  { revalidate: 60, tags: ["public-site-config"] }
);

async function fetchPublicPostsUncached(
  kinds?: Array<"news" | "blog" | "event" | "help">
): Promise<PublicPost[]> {
  try {
    const supabase = createStatelessPublicSupabase();
    if (!supabase) return [];

    let query = supabase
      .from("public_posts")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false });

    if (kinds && kinds.length === 1) {
      query = query.eq("kind", kinds[0]);
    } else if (kinds && kinds.length > 1) {
      query = query.in("kind", kinds);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    const now = Date.now();
    return (data as PublicPost[]).filter((p) => {
      if (p.is_archived) return false;
      if (p.scheduled_for) {
        const ts = new Date(p.scheduled_for).getTime();
        if (!Number.isNaN(ts) && ts > now) return false;
      }
      return true;
    });
  } catch {
    return [];
  }
}

export async function getPublicPosts(
  kinds?: Array<"news" | "blog" | "event" | "help">
): Promise<PublicPost[]> {
  const key = kinds && kinds.length > 0 ? kinds.slice().sort().join(",") : "all";
  const cachedFn = unstable_cache(
    () => fetchPublicPostsUncached(kinds),
    [`public-posts-${key}`],
    { revalidate: 60, tags: ["public-posts"] }
  );
  return cachedFn();
}

export async function getPublicPostBySlug(
  slug: string,
  kind?: "news" | "blog" | "event" | "help"
): Promise<PublicPost | null> {
  const posts = await getPublicPosts(kind ? [kind] : undefined);
  return posts.find((p) => getPostSlug(p) === slug || p.id === slug) ?? null;
}
