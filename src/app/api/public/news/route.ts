import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { PublicPost } from "@/lib/public/site-data";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const hero = {
      title: "What’s New",
      subtitle: "Latest updates, releases, and improvements about the union.",
      illustration: "/assets/news/0-releases-illustration.png",
      followLabel: "Follow @nsue_egypt",
      followUrl: "https://twitter.com/nsue_egypt",
    };

    if (!url || !key) {
      return NextResponse.json({ hero, releases: [] });
    }

    const kindParam = req.nextUrl.searchParams.get("kind");
    const supabase = await createSupabaseServerClient();

    let query = supabase
      .from("public_posts")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false });

    if (kindParam === "news" || kindParam === "blog") {
      query = query.eq("kind", kindParam);
    } else {
      query = query.in("kind", ["news", "blog"]);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const now = Date.now();
    const releases = ((data ?? []) as PublicPost[]).filter((p) => {
      if (p.is_archived) return false;
      if (p.scheduled_for) {
        const ts = new Date(p.scheduled_for).getTime();
        if (!Number.isNaN(ts) && ts > now) return false;
      }
      return true;
    });

    return NextResponse.json(
      { hero, releases },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load news" },
      { status: 500 }
    );
  }
}
