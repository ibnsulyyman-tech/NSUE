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
        { error: "This letter is already approved and permanently locked." },
        { status: 409 }
      );
    }
    if (existing.status !== "pending_approval") {
      return NextResponse.json(
        { error: "Letter must be submitted for approval before signing." },
        { status: 400 }
      );
    }

    const ctx = await getCallerExecutiveContext(String(existing.workspace_id));
    if (!ctx.caller || (!ctx.caller.isPresident && !ctx.caller.isGeneralSecretary)) {
      return NextResponse.json(
        {
          error:
            "Only the President or General Secretary can approve and sign official letters.",
        },
        { status: 403 }
      );
    }

    const now = new Date().toISOString();
    const patch: Record<string, unknown> = {};
    let action = "";

    if (ctx.caller.isPresident) {
      if (existing.president_approved_at) {
        return NextResponse.json(
          { error: "President has already signed this letter." },
          { status: 409 }
        );
      }
      patch.president_approved_by = ctx.caller.userId;
      patch.president_approved_name = ctx.caller.fullName;
      patch.president_approved_at = now;
      action = "president_approved";
    } else if (ctx.caller.isGeneralSecretary) {
      if (existing.gs_approved_at) {
        return NextResponse.json(
          { error: "General Secretary has already signed this letter." },
          { status: 409 }
        );
      }
      patch.gs_approved_by = ctx.caller.userId;
      patch.gs_approved_name = ctx.caller.fullName;
      patch.gs_approved_at = now;
      action = "gs_approved";
    }

    const willHavePresident =
      Boolean(existing.president_approved_at) ||
      Boolean(patch.president_approved_at);
    const willHaveGs =
      Boolean(existing.gs_approved_at) || Boolean(patch.gs_approved_at);
    const fullyApproved = willHavePresident && willHaveGs;

    if (fullyApproved) {
      patch.status = "approved";
      patch.is_locked = true;
    }

    const { data: updated, error: updateErr } = await supabase
      .from("official_letters")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();

    if (updateErr || !updated) {
      return NextResponse.json(
        { error: updateErr?.message ?? "Failed to record approval" },
        { status: 500 }
      );
    }

    await appendLetterAuditLog(supabase, {
      letterId: id,
      workspaceId: String(existing.workspace_id),
      caller: ctx.caller,
      action,
      details: {
        referenceNumber: existing.reference_number,
        fullyApproved,
      },
    });

    if (fullyApproved) {
      await appendLetterAuditLog(supabase, {
        letterId: id,
        workspaceId: String(existing.workspace_id),
        caller: ctx.caller,
        action: "finalized",
        details: { referenceNumber: existing.reference_number },
      });

      await notifyLetterStakeholders(supabase, {
        workspaceId: String(existing.workspace_id),
        origin: req.nextUrl.origin,
        letterId: id,
        referenceNumber: String(existing.reference_number),
        subject: String(existing.subject),
        title: "Official Letter Approved & Archived",
        message: `Letter ${existing.reference_number} has been signed by both the President and General Secretary and is now permanently archived.`,
        targetRoles: ["president", "general_secretary"],
        extraUserIds: existing.created_by ? [String(existing.created_by)] : [],
      });
    } else {
      const waitingFor = willHavePresident ? "General Secretary" : "President";
      await notifyLetterStakeholders(supabase, {
        workspaceId: String(existing.workspace_id),
        origin: req.nextUrl.origin,
        letterId: id,
        referenceNumber: String(existing.reference_number),
        subject: String(existing.subject),
        title: `Signature Applied — Awaiting ${waitingFor}`,
        message: `${ctx.caller.fullName} signed letter ${existing.reference_number}. Awaiting ${waitingFor} approval.`,
        targetRoles: willHavePresident ? ["general_secretary"] : ["president"],
      });
    }

    return NextResponse.json({
      letter: mapOfficialLetterRow(updated as Record<string, unknown>),
      fullyApproved,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to approve letter" },
      { status: 500 }
    );
  }
}
