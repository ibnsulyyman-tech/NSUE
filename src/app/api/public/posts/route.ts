import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPostSlug, type PublicPost } from "@/lib/public/site-data";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      return NextResponse.json({ posts: [] });
    }

    const kind = req.nextUrl.searchParams.get("kind");
    const slug = req.nextUrl.searchParams.get("slug");
    const category = req.nextUrl.searchParams.get("category");
    const q = req.nextUrl.searchParams.get("q")?.trim().toLowerCase();

    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("public_posts")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false });

    if (kind && ["news", "blog", "event", "help"].includes(kind)) {
      query = query.eq("kind", kind);
    }
    if (category) {
      query = query.eq("category", category);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const now = Date.now();
    let posts = ((data ?? []) as PublicPost[]).filter((p) => {
      if (p.is_archived) return false;
      if (p.scheduled_for) {
        const ts = new Date(p.scheduled_for).getTime();
        if (!Number.isNaN(ts) && ts > now) return false;
      }
      return true;
    });

    if (q) {
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.body.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (slug) {
      const match = posts.find(
        (p) => getPostSlug(p) === slug || p.id === slug
      );
      if (!match) {
        return NextResponse.json({ error: "Post not found" }, { status: 404 });
      }
      return NextResponse.json({ post: match });
    }

    return NextResponse.json(
      { posts },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load posts" },
      { status: 500 }
    );
  }
}
