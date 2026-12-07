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
    const amount = Number(body.amountEgp);
    const cause = String(body.cause ?? "Where needed most").trim();
    const donorName = String(body.donorName ?? "").trim();
    const donorEmail = String(body.donorEmail ?? "").trim().toLowerCase();
    const isAnonymous = Boolean(body.isAnonymous);
    const notes = String(body.notes ?? "").trim();

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Please enter a valid pledge amount in EGP." },
        { status: 400 }
      );
    }
    if (!donorEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address so our Financial Secretary can follow up." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();

    // Resolve NSUE workspace ID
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
      .from("donation_pledges")
      .insert({
        workspace_id: ws.workspace_id,
        amount_egp: amount,
        cause,
        donor_name: isAnonymous ? "Anonymous" : donorName || null,
        donor_email: donorEmail,
        is_anonymous: isAnonymous,
        notes: notes || null,
        status: "pending",
      })
      .select("id, amount_egp, cause, status, created_at")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, pledge: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit pledge" },
      { status: 500 }
    );
  }
}
