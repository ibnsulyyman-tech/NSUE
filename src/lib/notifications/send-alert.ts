import * as webpush from "web-push";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface EmailAlertPayload {
  to: string[];
  subject: string;
  html: string;
}

export interface PushAlertPayload {
  title: string;
  body: string;
  url?: string;
}

export async function sendNsueEmail(payload: EmailAlertPayload): Promise<boolean> {
  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "NSUE Secretariat <onboarding@resend.dev>";

  const recipients = payload.to.map((e) => e.trim()).filter(Boolean);
  if (!resendKey || recipients.length === 0) {
    return false;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: recipients,
        subject: payload.subject,
        html: payload.html,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function sendNsuePushToUsers(
  supabase: SupabaseClient,
  workspaceId: string,
  userIds: string[],
  payload: PushAlertPayload
): Promise<number> {
  const vapidPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const vapidPrivate = process.env.VAPID_PRIVATE_KEY;
  if (!vapidPublic || !vapidPrivate || userIds.length === 0) {
    return 0;
  }

  try {
    webpush.setVapidDetails(
      process.env.RESEND_FROM_EMAIL
        ? `mailto:${process.env.RESEND_FROM_EMAIL.replace(/.*<([^>]+)>.*/, "$1")}`
        : "mailto:nsue.secretariat@gmail.com",
      vapidPublic,
      vapidPrivate
    );

    const { data: subs } = await supabase
      .from("push_subscriptions")
      .select("id, endpoint, p256dh, auth")
      .eq("workspace_id", workspaceId)
      .in("user_id", userIds);

    if (!subs || subs.length === 0) return 0;

    let sent = 0;
    const body = JSON.stringify({
      title: payload.title,
      body: payload.body,
      url: payload.url || "/workspace",
    });

    await Promise.all(
      subs.map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            body
          );
          sent += 1;
        } catch {
          // Subscription may be expired/revoked
        }
      })
    );
    return sent;
  } catch {
    return 0;
  }
}
