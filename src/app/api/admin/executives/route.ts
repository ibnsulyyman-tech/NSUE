import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const workspaceId = req.nextUrl.searchParams.get("workspaceId");
  if (!workspaceId) {
    return NextResponse.json({ error: "workspaceId is required" }, { status: 400 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("executive_assignments")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    return NextResponse.json({ executives: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load executives" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { action, workspaceId } = body as {
      action: "invite" | "reassign" | "setActive" | "remove";
      workspaceId: string;
    };

    if (!workspaceId) {
      return NextResponse.json({ error: "workspaceId is required" }, { status: 400 });
    }

    // Verify caller is General Secretary / Workspace Admin via RLS-backed function
    const { data: isGenSec, error: roleErr } = await supabase.rpc(
      "is_general_secretary",
      { ws_id: workspaceId }
    );
    if (roleErr || !isGenSec) {
      return NextResponse.json(
        { error: "Only the General Secretary can manage executives." },
        { status: 403 }
      );
    }

    if (action === "invite") {
      const {
        email,
        password,
        fullName,
        officeName,
        positionTitle,
        role,
        officePageId,
        committees,
        assignedUniversity,
      } = body;
      if (!email || !password || !fullName || !officeName || !positionTitle) {
        return NextResponse.json(
          { error: "Full name, email, password, office, and position are required." },
          { status: 400 }
        );
      }

      if (String(password).length < 6) {
        return NextResponse.json(
          { error: "Password must be at least 6 characters." },
          { status: 400 }
        );
      }

      const cleanEmail = String(email).toLowerCase().trim();
      const { data: provData, error: provErr } = await supabase.rpc(
        "provision_nsue_executive",
        {
          ws_id: workspaceId,
          p_email: cleanEmail,
          p_password: String(password),
          p_full_name: String(fullName).trim(),
          p_office_name: officeName,
          p_position_title: positionTitle,
          p_role: role ?? "executive",
          p_office_page_id: officePageId ?? null,
        }
      );

      if (provErr) {
        return NextResponse.json({ error: provErr.message }, { status: 400 });
      }

      const assignmentId = (provData as { assignment_id?: string } | null)?.assignment_id;
      const cleanCommittees = Array.isArray(committees)
        ? committees.map((c: unknown) => String(c).trim()).filter(Boolean)
        : [];
      const cleanUniv = assignedUniversity ? String(assignedUniversity).trim() : null;

      if (assignmentId && (cleanCommittees.length > 0 || cleanUniv)) {
        await supabase
          .from("executive_assignments")
          .update({
            committees: cleanCommittees,
            assigned_university: cleanUniv,
          })
          .eq("id", assignmentId)
          .eq("workspace_id", workspaceId);
      }

      const origin = req.nextUrl.origin;
      const loginUrl = `${origin}/workspace/login`;

      // Send credentials email via Resend if configured in server env
      let emailSent = false;
      const resendKey = process.env.RESEND_API_KEY;
      const fromEmail = process.env.RESEND_FROM_EMAIL || "NSUE Secretariat <onboarding@resend.dev>";

      if (resendKey) {
        try {
          const emailRes = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${resendKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: fromEmail,
              to: [cleanEmail],
              subject: `Your NSUE Executive Workspace Account (${positionTitle})`,
              html: `
                <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #2c2c2b; max-width: 520px; line-height: 1.5;">
                  <h2 style="margin-bottom: 8px;">Welcome to the NSUE Executive Workspace</h2>
                  <p>Hello ${String(fullName).trim()},</p>
                  <p>The General Secretary has created your executive account and assigned you to <strong>${officeName}</strong> (${positionTitle}).</p>
                  <div style="background: #f7f6f3; border: 1px solid #e3e2e0; border-radius: 6px; padding: 14px; margin: 16px 0;">
                    <div><strong>Login URL:</strong> <a href="${loginUrl}">${loginUrl}</a></div>
                    <div><strong>Email (Username):</strong> ${cleanEmail}</div>
                    <div><strong>Password:</strong> ${String(password)}</div>
                  </div>
                  <p>Please sign in and keep your credentials confidential.</p>
                </div>
              `,
            }),
          });
          emailSent = emailRes.ok;
        } catch {
          emailSent = false;
        }
      }

      return NextResponse.json({
        executive: provData,
        emailSent,
        loginUrl,
        credentials: {
          email: cleanEmail,
          password: String(password),
          fullName: String(fullName).trim(),
          officeName,
          positionTitle,
        },
        note: emailSent
          ? `Account created and login credentials emailed to ${cleanEmail}.`
          : `Account created for ${cleanEmail}. Use "Copy Credentials" or "Send via Email App" to share their login details (or add RESEND_API_KEY to .env for automatic email delivery).`,
      });
    }

    if (action === "reassign") {
      const {
        assignmentId,
        officeName,
        positionTitle,
        role,
        officePageId,
        committees,
        assignedUniversity,
      } = body;
      const updatePayload: Record<string, unknown> = {
        office_name: officeName,
        position_title: positionTitle,
        role: role ?? "executive",
        office_page_id: officePageId ?? null,
      };
      if (Array.isArray(committees)) {
        updatePayload.committees = committees.map((c: unknown) => String(c).trim()).filter(Boolean);
      }
      if (assignedUniversity !== undefined) {
        updatePayload.assigned_university = assignedUniversity
          ? String(assignedUniversity).trim()
          : null;
      }

      const { data, error } = await supabase
        .from("executive_assignments")
        .update(updatePayload)
        .eq("id", assignmentId)
        .eq("workspace_id", workspaceId)
        .select()
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ executive: data });
    }

    if (action === "setActive") {
      const { assignmentId, isActive } = body;
      const { data, error } = await supabase
        .from("executive_assignments")
        .update({ is_active: Boolean(isActive) })
        .eq("id", assignmentId)
        .eq("workspace_id", workspaceId)
        .select()
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ executive: data });
    }

    if (action === "remove") {
      const { assignmentId } = body;
      const { error } = await supabase
        .from("executive_assignments")
        .delete()
        .eq("id", assignmentId)
        .eq("workspace_id", workspaceId);

      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ removed: true });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Executive admin error" },
      { status: 500 }
    );
  }
}
