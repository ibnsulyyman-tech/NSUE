import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { seedNsueWorkspaceToSupabase } from "@/lib/workspace/nsue-migration-seed";

export async function POST() {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required to run NSUE migration." },
        { status: 401 }
      );
    }

    // Verify caller is General Secretary
    const { data: ea } = await supabase
      .from("executive_assignments")
      .select("workspace_id, role")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .eq("role", "general_secretary")
      .limit(1)
      .maybeSingle();

    if (!ea) {
      return NextResponse.json(
        { error: "Only the General Secretary can run NSUE workspace migration." },
        { status: 403 }
      );
    }

    const result = await seedNsueWorkspaceToSupabase(supabase, user.id);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Migration failed" },
      { status: 500 }
    );
  }
}
