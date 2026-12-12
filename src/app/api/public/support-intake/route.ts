import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sendNsueEmail, sendNsuePushToUsers } from "@/lib/notifications/send-alert";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const studentName = String(body.studentName ?? "").trim();
    const studentEmail = String(body.studentEmail ?? "").trim().toLowerCase();
    const studentPhone = String(body.studentPhone ?? "").trim();
    const university = String(body.university ?? "").trim();
    const category = String(body.category ?? "General Enquiry").trim();
    const subject = String(body.subject ?? "").trim();
    const details = String(body.details ?? "").trim();
    const isPoliceArrest = Boolean(body.isPoliceArrest);
    const isWomenPrivate = Boolean(body.isWomenPrivate);

    if (studentName.length < 2) {
      return NextResponse.json({ error: "Full name is required." }, { status: 400 });
    }
    if (!studentEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail)) {
      return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }
    if (!university) {
      return NextResponse.json({ error: "University / school is required." }, { status: 400 });
    }
    if (!subject || !details) {
      return NextResponse.json({ error: "Subject and details are required." }, { status: 400 });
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

    const escalationLevel = isPoliceArrest
      ? "Urgent: Embassy Liaison"
      : "Level 1: Campus Rep";

    const sensitivityLevel = isPoliceArrest
      ? "strictly_confidential"
      : isWomenPrivate
      ? "women_affairs_private"
      : "standard";

    const status = isPoliceArrest ? "Embassy Alerted" : "Received";

    const { data, error } = await supabase
      .from("public_support_intake")
      .insert({
        workspace_id: ws.workspace_id,
        student_name: studentName,
        student_email: studentEmail,
        student_phone: studentPhone || null,
        university,
        category: isPoliceArrest ? "Police Arrest / Detention" : category,
        subject,
        details,
        is_police_arrest: isPoliceArrest,
        escalation_level: escalationLevel,
        sensitivity_level: sensitivityLevel,
        status,
      })
      .select("id, escalation_level, status, created_at")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (isPoliceArrest) {
      const { data: urgentTargets } = await supabase
        .from("executive_assignments")
        .select("user_id, email, role, committees, position_title")
        .eq("workspace_id", ws.workspace_id)
        .eq("is_active", true);

      const recipients = (urgentTargets ?? []).filter(
        (t) =>
          t.role === "president" ||
          t.role === "general_secretary" ||
          t.position_title === "Vice President" ||
          t.committees?.includes("Nigerian Embassy Liaison") ||
          t.committees?.includes("Embassy Liaison")
      );

      const emails = recipients.map((r) => r.email).filter(Boolean) as string[];
      const userIds = recipients
        .map((r) => r.user_id)
        .filter((id): id is string => Boolean(id));

      await Promise.all([
        sendNsueEmail({
          to: emails,
          subject: `[URGENT] Police Arrest / Embassy Escalation — ${university}`,
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #2c2c2b; max-width: 540px;">
              <h2 style="color: #b01601;">Urgent Police Arrest / Detention Report</h2>
              <p><strong>Student:</strong> ${studentName} (${university})</p>
              <p><strong>Phone:</strong> ${studentPhone || "Not provided"}</p>
              <p><strong>Subject:</strong> ${subject}</p>
              <p><strong>Details:</strong> ${details}</p>
              <p><a href="${req.nextUrl.origin}/workspace">Open NSUE HQ Immediately</a></p>
            </div>
          `,
        }),
        sendNsuePushToUsers(supabase, ws.workspace_id, userIds, {
          title: "URGENT: Police Arrest Report",
          body: `${studentName} (${university}) — ${subject}`,
          url: "/workspace",
        }),
      ]);
    }

    return NextResponse.json({ ok: true, intake: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit request" },
      { status: 500 }
    );
  }
}
