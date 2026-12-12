import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sendNsueEmail, sendNsuePushToUsers } from "@/lib/notifications/send-alert";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = await req.json();
    const workspaceId = String(body.workspaceId ?? "").trim();
    const title = String(body.title ?? "NSUE Task Update").trim();
    const message = String(body.message ?? "").trim();
    const officeName = String(body.officeName ?? "").trim();
    const url = String(body.url ?? "/workspace").trim();

    if (!workspaceId || !message) {
      return NextResponse.json(
        { error: "workspaceId and message are required." },
        { status: 400 }
      );
    }

    let query = supabase
      .from("executive_assignments")
      .select("user_id, email, full_name, office_name, position_title")
      .eq("workspace_id", workspaceId)
      .eq("is_active", true);

    if (officeName && officeName !== "All") {
      query = query.ilike("office_name", `%${officeName}%`);
    }

    const { data: targets } = await query;
    const emails = (targets ?? []).map((t) => t.email).filter(Boolean) as string[];
    const userIds = (targets ?? [])
      .map((t) => t.user_id)
      .filter((id): id is string => Boolean(id));

    const [emailSent, pushSent] = await Promise.all([
      sendNsueEmail({
        to: emails,
        subject: `[NSUE HQ] ${title}`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #2c2c2b; max-width: 520px; line-height: 1.5;">
            <h3 style="margin-bottom: 8px;">${title}</h3>
            <p>${message}</p>
            <p><a href="${req.nextUrl.origin}${url}">Open NSUE Workspace</a></p>
          </div>
        `,
      }),
      sendNsuePushToUsers(supabase, workspaceId, userIds, {
        title,
        body: message,
        url,
      }),
    ]);

    return NextResponse.json({ ok: true, emailSent, pushSent, recipients: emails.length });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send alert" },
      { status: 500 }
    );
  }
}
