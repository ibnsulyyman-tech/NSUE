import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";
    const category = req.nextUrl.searchParams.get("category")?.trim() ?? "";
    const city = req.nextUrl.searchParams.get("city")?.trim() ?? "";

    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("business_directory_listings")
      .select(
        "id, business_name, owner_name, category, city_or_campus, description, whatsapp_or_phone, instagram_or_website, paid_until, created_at"
      )
      .eq("is_approved", true)
      .eq("subscription_status", "Active (100 EGP/mo)")
      .order("created_at", { ascending: false });

    if (category && category !== "ALL") {
      query = query.eq("category", category);
    }
    if (city && city !== "ALL") {
      query = query.eq("city_or_campus", city);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const listings = (data ?? []).filter((item) => {
      if (!q) return true;
      return (
        item.business_name.toLowerCase().includes(q) ||
        item.owner_name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.city_or_campus.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });

    return NextResponse.json({ ok: true, listings });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load directory" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const businessName = String(body.businessName ?? "").trim();
    const ownerName = String(body.ownerName ?? "").trim();
    const category = String(body.category ?? "Food & Catering").trim();
    const cityOrCampus = String(body.cityOrCampus ?? "Cairo").trim();
    const description = String(body.description ?? "").trim();
    const whatsappOrPhone = String(body.whatsappOrPhone ?? "").trim();
    const instagramOrWebsite = String(body.instagramOrWebsite ?? "").trim();
    const instapayReference = String(body.instapayReference ?? "").trim();

    if (businessName.length < 2) {
      return NextResponse.json({ error: "Business name is required." }, { status: 400 });
    }
    if (ownerName.length < 2) {
      return NextResponse.json({ error: "Owner full name is required." }, { status: 400 });
    }
    if (description.length < 10) {
      return NextResponse.json(
        { error: "Please provide a brief description of your products or services." },
        { status: 400 }
      );
    }
    if (whatsappOrPhone.length < 6) {
      return NextResponse.json(
        { error: "WhatsApp or phone contact is required." },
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
    const { error } = await supabase.from("business_directory_listings").insert({
      workspace_id: ws.workspace_id,
      business_name: businessName,
      owner_name: ownerName,
      category,
      city_or_campus: cityOrCampus,
      description,
      whatsapp_or_phone: whatsappOrPhone,
      instagram_or_website: instagramOrWebsite || null,
      monthly_fee_egp: 100,
      instapay_reference: instapayReference || null,
      subscription_status: "Pending Approval",
      is_approved: false,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      {
        ok: true,
        message:
          "Listing submitted! Once the Financial Secretary / Treasurer verifies the 100 EGP monthly fee, it will appear live in the directory.",
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit business listing" },
      { status: 500 }
    );
  }
}
