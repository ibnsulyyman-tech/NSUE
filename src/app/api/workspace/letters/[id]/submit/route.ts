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
        { error: "Approved letters are locked and cannot be re-submitted." },
        { status: 403 }
      );
    }

    const ctx = await getCallerExecutiveContext(String(existing.workspace_id));
    if (!ctx.caller || (!ctx.caller.isGeneralSecretary && !ctx.caller.isPresident)) {
      return NextResponse.json(
        {
          error:
            "Only the President or General Secretary can submit letters for approval.",
        },
        { status: 403 }
      );
    }

    if (!String(existing.subject ?? "").trim() || !String(existing.body_html ?? "").trim()) {
      return NextResponse.json(
        { error: "Please enter a Subject and Letter Body before submitting." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const submittedByPresident = ctx.caller.isPresident;
    const { data: updated, error: updateErr } = await supabase
      .from("official_letters")
      .update({
        status: "pending_approval",
        submitted_at: now,
        president_approved_by: submittedByPresident ? ctx.caller.userId : null,
        president_approved_name: submittedByPresident
          ? ctx.caller.fullName
          : null,
        president_approved_at: submittedByPresident ? now : null,
        gs_approved_by: !submittedByPresident ? ctx.caller.userId : null,
        gs_approved_name: !submittedByPresident ? ctx.caller.fullName : null,
        gs_approved_at: !submittedByPresident ? now : null,
        rejected_by: null,
        rejected_by_name: null,
        rejected_at: null,
        rejection_reason: null,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (updateErr || !updated) {
      return NextResponse.json(
        { error: updateErr?.message ?? "Failed to submit letter" },
        { status: 500 }
      );
    }

    await appendLetterAuditLog(supabase, {
      letterId: id,
      workspaceId: String(existing.workspace_id),
      caller: ctx.caller,
      action: "submitted",
      details: { referenceNumber: existing.reference_number },
    });

    const targetRole = submittedByPresident ? "general_secretary" : "president";
    const targetLabel = submittedByPresident
      ? "General Secretary"
      : "President";

    await notifyLetterStakeholders(supabase, {
      workspaceId: String(existing.workspace_id),
      origin: req.nextUrl.origin,
      letterId: id,
      referenceNumber: String(existing.reference_number),
      subject: String(existing.subject),
      title: `Official Letter Awaiting ${targetLabel} Approval`,
      message: `${ctx.caller.fullName} signed and submitted letter ${existing.reference_number} for ${targetLabel} approval.`,
      targetRoles: [targetRole],
    });

    return NextResponse.json({
      letter: mapOfficialLetterRow(updated as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit letter" },
      { status: 500 }
    );
  }
}
