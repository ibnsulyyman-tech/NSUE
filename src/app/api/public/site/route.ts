import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  DEFAULT_CONTACT_INFO,
  DEFAULT_FOOTER_COLUMNS,
  DEFAULT_HEADER_LINKS,
  DEFAULT_HOMEPAGE_CONFIG,
  DEFAULT_RESOURCES_GROUPS,
  isBannerActiveNow,
  type PublicBannerSettings,
} from "@/lib/public/site-data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      return NextResponse.json({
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
      });
    }

    const supabase = await createSupabaseServerClient();

    const { data: settings } = await supabase
      .from("public_site_settings")
      .select("*")
      .limit(1)
      .maybeSingle();

    const banner: PublicBannerSettings = settings
      ? {
          banner_enabled: Boolean(settings.banner_enabled),
          banner_badge: String(settings.banner_badge ?? "New"),
          banner_text: String(settings.banner_text ?? ""),
          banner_link_label: String(settings.banner_link_label ?? ""),
          banner_link_href: String(settings.banner_link_href ?? "/events"),
          banner_priority:
            typeof settings.banner_priority === "number"
              ? settings.banner_priority
              : 1,
          banner_starts_at: settings.banner_starts_at ?? null,
          banner_ends_at: settings.banner_ends_at ?? null,
        }
      : {
          banner_enabled: true,
          banner_badge: "New",
          banner_text: "NSUE Digital Administration & Student Updates",
          banner_link_label: "View Events",
          banner_link_href: "/events",
        };

    banner.banner_enabled = isBannerActiveNow(banner);

    const homepage = {
      ...DEFAULT_HOMEPAGE_CONFIG,
      ...((settings?.homepage_config as Record<string, string> | null) ?? {}),
    };

    // Navigation & Contact (optional table from migration 0012)
    let navigation = {
      header_links: DEFAULT_HEADER_LINKS,
      resources_groups: DEFAULT_RESOURCES_GROUPS,
      footer_columns: DEFAULT_FOOTER_COLUMNS,
      contact_info: DEFAULT_CONTACT_INFO,
    };

    const { data: navRow, error: navErr } = await supabase
      .from("public_navigation_settings")
      .select("header_links, resources_groups, footer_columns, contact_info")
      .limit(1)
      .maybeSingle();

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

    // Public executive directory RPC (from migration 0012)
    let executives: unknown[] = [];
    const { data: execData, error: execErr } = await supabase.rpc(
      "get_public_executive_directory"
    );
    if (!execErr && Array.isArray(execData)) {
      executives = execData;
    }

    return NextResponse.json({
      banner,
      homepage,
      navigation,
      executives,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load site config" },
      { status: 500 }
    );
  }
}
