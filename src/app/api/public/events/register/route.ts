import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      return NextResponse.json(
        { error: "Supabase is not configured." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const postId = String(body.postId ?? "").trim();
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const university = String(body.university ?? "").trim();
    const phone = String(body.phone ?? "").trim();

    if (!postId) {
      return NextResponse.json({ error: "Event ID is required." }, { status: 400 });
    }
    if (fullName.length < 2) {
      return NextResponse.json({ error: "Full name is required." }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();

    const { data: post } = await supabase
      .from("public_posts")
      .select("id, workspace_id, title")
      .eq("id", postId)
      .eq("kind", "event")
      .eq("is_published", true)
      .maybeSingle();

    if (!post) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    const { data, error } = await supabase
      .from("event_registrations")
      .insert({
        workspace_id: post.workspace_id,
        post_id: post.id,
        full_name: fullName,
        email,
        university: university || null,
        phone: phone || null,
      })
      .select("id, created_at")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, registration: data, eventTitle: post.title }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Registration failed" },
      { status: 500 }
    );
  }
}
