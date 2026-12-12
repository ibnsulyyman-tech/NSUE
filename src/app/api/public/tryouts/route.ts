import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = String(body.phone ?? "").trim();
    const university = String(body.university ?? "").trim();
    const sport = String(body.sport ?? "Football").trim();
    const positionOrEvent = String(body.positionOrEvent ?? "").trim();
    const experienceNote = String(body.experienceNote ?? "").trim();

    if (fullName.length < 2) {
      return NextResponse.json({ error: "Full name is required." }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }
    if (!university) {
      return NextResponse.json({ error: "University is required." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    const { data: ws } = await supabase
      .from("public_site_settings")
      .select("workspace_id")
      .limit(1)
      .maybeSingle();

    if (!ws?.workspace_id) {
      return NextResponse.json(
        { error: "NSUE workspace configuration not found." },
        { status: 500 }
      );
    }

    const { data, error } = await supabase
      .from("sports_tryouts")
      .insert({
        workspace_id: ws.workspace_id,
        full_name: fullName,
        email,
        phone: phone || null,
        university,
        sport,
        position_or_event: positionOrEvent || null,
        experience_note: experienceNote || null,
        status: "Applied",
      })
      .select("id, sport, status, created_at")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, registration: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Tryout registration failed" },
      { status: 500 }
    );
  }
}
