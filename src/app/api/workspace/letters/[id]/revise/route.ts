import { NextRequest, NextResponse } from "next/server";
import {
  appendLetterAuditLog,
  getCallerExecutiveContext,
  getDefaultSignatoryNames,
} from "@/lib/workspace/letters-server";
import { mapOfficialLetterRow } from "@/lib/workspace/letters-types";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { createSupabaseServerClient } = await import("@/lib/supabase/server");
    const supabase = await createSupabaseServerClient();

    const { data: original, error: fetchErr } = await supabase
      .from("official_letters")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr || !original) {
      return NextResponse.json({ error: "Letter not found" }, { status: 404 });
    }

    const ctx = await getCallerExecutiveContext(String(original.workspace_id));
    if (!ctx.caller || (!ctx.caller.isGeneralSecretary && !ctx.caller.isPresident)) {
      return NextResponse.json(
        {
          error:
            "Only the President or General Secretary can create letter revisions.",
        },
        { status: 403 }
      );
    }

    const { data: seqData, error: seqError } = await supabase.rpc(
      "next_letter_reference_number",
      {
        ws_id: String(original.workspace_id),
        p_session_code: String(original.session_code ?? "26/27"),
      }
    );

    if (seqError || !seqData || !Array.isArray(seqData) || seqData.length === 0) {
      return NextResponse.json(
        { error: seqError?.message ?? "Failed to allocate revision reference number" },
        { status: 500 }
      );
    }

    const allocated = seqData[0] as {
      sequence_number: number;
      reference_number: string;
    };

    const defaults = await getDefaultSignatoryNames(
      supabase,
      String(original.workspace_id)
    );

    const nowIso = new Date().toISOString();
    const { data: revised, error: insertErr } = await supabase
      .from("official_letters")
      .insert({
        workspace_id: original.workspace_id,
        reference_number: allocated.reference_number,
        session_code: original.session_code,
        sequence_number: allocated.sequence_number,
        letter_date: new Date().toISOString().slice(0, 10),
        recipient_name: original.recipient_name,
        recipient_institution: "",
        recipient_extra: "",
        subject: original.subject,
        body_html: original.body_html,
        president_name: defaults.presidentName,
        general_secretary_name: defaults.generalSecretaryName,
        include_stamp: original.include_stamp,
        status: "draft",
        is_locked: false,
        parent_letter_id: original.id,
        version_number: Number(original.version_number ?? 1) + 1,
        created_by: ctx.caller.userId,
        created_by_name: ctx.caller.fullName,
        president_approved_by: ctx.caller.isPresident ? ctx.caller.userId : null,
        president_approved_name: ctx.caller.isPresident
          ? ctx.caller.fullName
          : null,
        president_approved_at: ctx.caller.isPresident ? nowIso : null,
        gs_approved_by: ctx.caller.isGeneralSecretary
          ? ctx.caller.userId
          : null,
        gs_approved_name: ctx.caller.isGeneralSecretary
          ? ctx.caller.fullName
          : null,
        gs_approved_at: ctx.caller.isGeneralSecretary ? nowIso : null,
      })
      .select("*")
      .single();

    if (insertErr || !revised) {
      return NextResponse.json(
        { error: insertErr?.message ?? "Failed to create revision" },
        { status: 500 }
      );
    }

    await Promise.all([
      appendLetterAuditLog(supabase, {
        letterId: original.id,
        workspaceId: String(original.workspace_id),
        caller: ctx.caller,
        action: "revised",
        details: {
          revisionId: revised.id,
          revisionReference: revised.reference_number,
        },
      }),
      appendLetterAuditLog(supabase, {
        letterId: String(revised.id),
        workspaceId: String(original.workspace_id),
        caller: ctx.caller,
        action: "created",
        details: {
          parentLetterId: original.id,
          parentReference: original.reference_number,
          versionNumber: revised.version_number,
        },
      }),
    ]);

    return NextResponse.json(
      { letter: mapOfficialLetterRow(revised as Record<string, unknown>) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create revision" },
      { status: 500 }
    );
  }
}
