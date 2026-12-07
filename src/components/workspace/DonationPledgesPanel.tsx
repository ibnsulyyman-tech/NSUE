"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { useToast } from "@/components/ui";

interface PledgeRow {
  id: string;
  donor_name: string | null;
  donor_email: string;
  amount_egp: number;
  cause: string;
  status: string;
  created_at: string;
}

export function DonationPledgesPanel({
  workspaceId,
}: {
  workspaceId: string;
}) {
  const { showToast } = useToast();
  const [pledges, setPledges] = useState<PledgeRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPledges = useCallback(async () => {
    if (!isSupabaseConfigured() || !workspaceId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data } = await supabase
        .from("donation_pledges")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false })
        .limit(30);
      setPledges((data ?? []) as PledgeRow[]);
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    void loadPledges();
  }, [loadPledges]);

  const handleStatusChange = async (id: string, nextStatus: string) => {
    if (!isSupabaseConfigured()) return;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from("donation_pledges")
      .update({ status: nextStatus })
      .eq("id", id);
    if (error) {
      showToast(error.message);
      return;
    }
    setPledges((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: nextStatus } : p))
    );
    showToast(`Pledge marked as ${nextStatus}`);
  };

  return (
    <section className="mt-8 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[var(--ds-border-hairline)] bg-[var(--ds-bg-secondary)]/50 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Wallet size={17} className="text-[var(--ds-text-active)]" />
          <h3
            className="m-0 text-[16px] font-medium text-[var(--ds-text-primary)]"
            style={{ fontFamily: "var(--ds-font-display)" }}
          >
            Student donation pledges
          </h3>
        </div>
        <span className="text-[12px] text-[var(--ds-text-muted)] tabular-nums">
          {pledges.length} pledge{pledges.length === 1 ? "" : "s"}
        </span>
      </div>

      {loading ? (
        <div className="p-6 text-[13px] text-[var(--ds-text-muted)]">
          Loading donation pledges...
        </div>
      ) : pledges.length === 0 ? (
        <div className="p-6 text-[13px] text-[var(--ds-text-muted)]">
          No donation pledges recorded from the public Donate page yet.
        </div>
      ) : (
        <div className="divide-y divide-[var(--ds-border-hairline)]">
          {pledges.map((p) => (
            <div
              key={p.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px]"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="font-medium text-[var(--ds-text-primary)]">
                  {p.donor_name || "Supporter"}{" "}
                  <span className="text-[var(--ds-text-active)] tabular-nums">
                    · EGP {Number(p.amount_egp).toLocaleString()}
                  </span>
                </div>
                <div className="text-[12px] text-[var(--ds-text-muted)]">
                  {p.cause} · {p.donor_email}
                </div>
              </div>
              <select
                aria-label={`Status for ${p.donor_email}`}
                value={p.status || "pending"}
                onChange={(e) => void handleStatusChange(p.id, e.target.value)}
                className="h-[32px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[12px] font-medium focus:outline-none focus:border-[#008751] shrink-0"
              >
                <option value="pending">Pending</option>
                <option value="contacted">Contacted</option>
                <option value="fulfilled">Fulfilled</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
