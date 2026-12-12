import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";
    const category = req.nextUrl.searchParams.get("category")?.trim() ?? "";

    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("freelance_profiles")
      .select(
        "id, full_name, headline, skill_category, skills, university, rate_egp_or_note, availability, portfolio_url, contact_whatsapp_or_email, bio, created_at"
      )
      .eq("is_approved", true)
      .eq("status", "Approved")
      .order("created_at", { ascending: false });

    if (category && category !== "ALL") {
      query = query.eq("skill_category", category);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const profiles = (data ?? []).filter((p) => {
      if (!q) return true;
      return (
        p.full_name.toLowerCase().includes(q) ||
        p.headline.toLowerCase().includes(q) ||
        p.skill_category.toLowerCase().includes(q) ||
        p.university.toLowerCase().includes(q) ||
        p.bio.toLowerCase().includes(q) ||
        (Array.isArray(p.skills) && p.skills.some((s: string) => s.toLowerCase().includes(q)))
      );
    });

    return NextResponse.json({ ok: true, profiles });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load freelancers" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fullName = String(body.fullName ?? "").trim();
    const headline = String(body.headline ?? "").trim();
    const skillCategory = String(body.skillCategory ?? "Software & Web").trim();
    const university = String(body.university ?? "").trim();
    const rateEgpOrNote = String(body.rateEgpOrNote ?? "").trim();
    const availability = String(body.availability ?? "Available for Gigs").trim();
    const portfolioUrl = String(body.portfolioUrl ?? "").trim();
    const contactWhatsappOrEmail = String(body.contactWhatsappOrEmail ?? "").trim();
    const bio = String(body.bio ?? "").trim();

    const rawSkills = Array.isArray(body.skills)
      ? body.skills
      : String(body.skills ?? "")
          .split(",")
          .map((s) => s.trim());
    const skills = rawSkills.map((s: unknown) => String(s).trim()).filter(Boolean).slice(0, 10);

    if (fullName.length < 2) {
      return NextResponse.json({ error: "Full name is required." }, { status: 400 });
    }
    if (headline.length < 4) {
      return NextResponse.json({ error: "A short headline / specialty is required." }, { status: 400 });
    }
    if (!university) {
      return NextResponse.json({ error: "University / campus is required." }, { status: 400 });
    }
    if (contactWhatsappOrEmail.length < 5) {
      return NextResponse.json(
        { error: "WhatsApp number or email contact is required." },
        { status: 400 }
      );
    }
    if (bio.length < 10) {
      return NextResponse.json(
        { error: "Please write a brief summary of your services and experience." },
        { status: 400 }
      );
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

    // Do not chain .select() on anonymous insert because public RLS only selects is_approved = true rows.
    const { error } = await supabase.from("freelance_profiles").insert({
      workspace_id: ws.workspace_id,
      full_name: fullName,
      headline,
      skill_category: skillCategory,
      skills,
      university,
      rate_egp_or_note: rateEgpOrNote || null,
      availability,
      portfolio_url: portfolioUrl || null,
      contact_whatsapp_or_email: contactWhatsappOrEmail,
      bio,
      is_approved: false,
      status: "Pending Review",
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      {
        ok: true,
        message:
          "Profile submitted! Once approved by the Education / PRO team, students and sponsors can discover your services.",
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit freelance profile" },
      { status: 500 }
    );
  }
}
