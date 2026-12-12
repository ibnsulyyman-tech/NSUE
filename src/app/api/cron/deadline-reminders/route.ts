import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sendNsueEmail, sendNsuePushToUsers } from "@/lib/notifications/send-alert";

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: dbs } = await supabase
      .from("databases")
      .select("id, workspace_id")
      .eq("title", "Executive Task Register")
      .is("deleted_at", null);

    if (!dbs || dbs.length === 0) {
      return NextResponse.json({ ok: true, remindersSent: 0 });
    }

    let remindersSent = 0;
    const now = new Date();
    const horizon = new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const today = now.toISOString().slice(0, 10);

    for (const db of dbs) {
      const { data: props } = await supabase
        .from("database_properties")
        .select("id, name")
        .eq("database_id", db.id)
        .in("name", ["Task Name", "Status", "Due Date", "Department / Office"]);

      const dueProp = props?.find((p) => p.name === "Due Date");
      const statusProp = props?.find((p) => p.name === "Status");
      if (!dueProp) continue;

      const { data: dueVals } = await supabase
        .from("property_values")
        .select("record_id, value_date_start")
        .eq("property_id", dueProp.id)
        .gte("value_date_start", today)
        .lte("value_date_start", `${horizon}T23:59:59Z`);

      if (!dueVals || dueVals.length === 0) continue;

      const recordIds = dueVals.map((v) => v.record_id);
      const { data: statusVals } = statusProp
        ? await supabase
            .from("property_values")
            .select("record_id, value_text")
            .eq("property_id", statusProp.id)
            .in("record_id", recordIds)
        : { data: [] };

      const openCount = recordIds.filter((id) => {
        const st = statusVals?.find((s) => s.record_id === id)?.value_text?.toLowerCase() ?? "";
        return st !== "completed" && st !== "done" && st !== "cancelled";
      }).length;

      if (openCount === 0) continue;

      const { data: execs } = await supabase
        .from("executive_assignments")
        .select("user_id, email")
        .eq("workspace_id", db.workspace_id)
        .eq("is_active", true);

      const emails = (execs ?? []).map((e) => e.email).filter(Boolean) as string[];
      const userIds = (execs ?? [])
        .map((e) => e.user_id)
        .filter((id): id is string => Boolean(id));

      const msg = `${openCount} task(s) in the NSUE Executive Task Register are due within 48 hours.`;
      await Promise.all([
        sendNsueEmail({
          to: emails,
          subject: `[NSUE HQ] ${openCount} Task Deadline(s) Within 48 Hours`,
          html: `<p>${msg}</p><p>Please sign in to <a href="${req.nextUrl.origin}/workspace">NSUE HQ</a> to review and update your office tasks.</p>`,
        }),
        sendNsuePushToUsers(supabase, db.workspace_id, userIds, {
          title: "NSUE Task Deadlines",
          body: msg,
          url: "/workspace",
        }),
      ]);
      remindersSent += 1;
    }

    return NextResponse.json({ ok: true, remindersSent });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Cron failed" },
      { status: 500 }
    );
  }
}
