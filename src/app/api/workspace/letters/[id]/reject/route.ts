import { NextRequest, NextResponse } from "next/server";
import {
  appendLetterAuditLog,
  getCallerExecutiveContext,
  notifyLetterStakeholders,
} from "@/lib/workspace/letters-server";
import { mapOfficialLetterRow } from "@/lib/workspace/letters-types";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const reason = String(body.reason ?? "").trim();

    if (!reason) {
      return NextResponse.json(
        { error: "A rejection reason is required." },
        { status: 400 }
      );
    }

    const { createSupabaseServerClient } = await import("@/lib/supabase/server");
    const supabase = await createSupabaseServerClient();

    const { data: existing, error: fetchErr } = await supabase
      .from("official_letters")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr || !existing) {
      return NextResponse.json({ error: "Letter not found" }, { status: 404 });
    }
    if (existing.is_locked || existing.status === "approved") {
      return NextResponse.json(
        { error: "Approved letters are permanently locked and cannot be rejected." },
        { status: 403 }
      );
    }
    if (existing.status !== "pending_approval") {
      return NextResponse.json(
        { error: "Only letters awaiting approval can be rejected." },
        { status: 400 }
      );
    }

    const ctx = await getCallerExecutiveContext(String(existing.workspace_id));
    if (!ctx.caller || (!ctx.caller.isPresident && !ctx.caller.isGeneralSecretary)) {
      return NextResponse.json(
        { error: "Only the President or General Secretary can reject letters." },
        { status: 403 }
      );
    }

    const { data: updated, error: updateErr } = await supabase
      .from("official_letters")
      .update({
        status: "rejected",
        rejected_by: ctx.caller.userId,
        rejected_by_name: ctx.caller.fullName,
        rejected_at: new Date().toISOString(),
        rejection_reason: reason,
        president_approved_by: null,
        president_approved_name: null,
        president_approved_at: null,
        gs_approved_by: null,
        gs_approved_name: null,
        gs_approved_at: null,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (updateErr || !updated) {
      return NextResponse.json(
        { error: updateErr?.message ?? "Failed to reject letter" },
        { status: 500 }
      );
    }

    await appendLetterAuditLog(supabase, {
      letterId: id,
      workspaceId: String(existing.workspace_id),
      caller: ctx.caller,
      action: "rejected",
      details: { reason },
    });

    await notifyLetterStakeholders(supabase, {
      workspaceId: String(existing.workspace_id),
      origin: req.nextUrl.origin,
      letterId: id,
      referenceNumber: String(existing.reference_number),
      subject: String(existing.subject),
      title: "Official Letter Returned for Revision",
      message: `${ctx.caller.fullName} rejected letter ${existing.reference_number}. Reason: ${reason}`,
      targetRoles: ["general_secretary"],
      extraUserIds: existing.created_by ? [String(existing.created_by)] : [],
    });

    return NextResponse.json({
      letter: mapOfficialLetterRow(updated as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to reject letter" },
      { status: 500 }
    );
  }
}
