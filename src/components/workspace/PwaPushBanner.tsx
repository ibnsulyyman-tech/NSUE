"use client";

import React, { useEffect, useState } from "react";
import { Bell, CheckCircle2 } from "lucide-react";
import { useToast } from "@/components/ui";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function PwaPushBanner({ workspaceId }: { workspaceId: string }) {
  const { showToast } = useToast();
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});

    if ("Notification" in window && "PushManager" in window && vapidPublicKey) {
      setSupported(true);
      if (Notification.permission === "granted") {
        navigator.serviceWorker.ready
          .then((reg) => reg.pushManager.getSubscription())
          .then((sub) => {
            if (sub) setEnabled(true);
          })
          .catch(() => {});
      }
    }
  }, [vapidPublicKey]);

  const handleEnable = async () => {
    if (!vapidPublicKey || !workspaceId || busy) return;
    setBusy(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        showToast("Notification permission was not granted.");
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const appServerKey = urlBase64ToUint8Array(vapidPublicKey);
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: appServerKey.buffer as ArrayBuffer,
      });
      const json = sub.toJSON();
      const res = await fetch("/api/notifications/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId,
          endpoint: json.endpoint,
          keys: json.keys,
        }),
      });
      if (!res.ok) throw new Error("Failed to save push subscription");
      setEnabled(true);
      showToast("Mobile push alerts enabled for NSUE HQ.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not enable push alerts");
    } finally {
      setBusy(false);
    }
  };

  if (!supported) return null;

  if (enabled) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12px] text-[#0f6220] bg-[#d0f4d8] px-2.5 py-1 rounded-full font-medium">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Mobile alerts on
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handleEnable}
      disabled={busy}
      className="inline-flex items-center gap-1.5 text-[12px] font-medium px-2.5 py-1 rounded-full border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)] hover:bg-[var(--ds-bg-hover)] text-[var(--ds-text-primary)] cursor-pointer disabled:opacity-50"
    >
      <Bell className="w-3.5 h-3.5" />
      {busy ? "Enabling..." : "Enable mobile alerts"}
    </button>
  );
}
