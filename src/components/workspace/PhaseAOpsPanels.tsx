"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, KeyRound, Plus, ShieldAlert, Wrench } from "lucide-react";
import { getButtonClasses, useToast } from "@/components/ui";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface InheritedDebt {
  id: string;
  creditor_name: string;
  category: string;
  total_amount_egp: number;
  amount_paid_egp: number;
  due_date: string | null;
  status: string;
}

export function InheritedDebtPanel({ workspaceId }: { workspaceId: string }) {
  const { showToast } = useToast();
  const [debts, setDebts] = useState<InheritedDebt[]>([]);
  const [loading, setLoading] = useState(true);
  const [creditor, setCreditor] = useState("");
  const [total, setTotal] = useState("");
  const [dueDate, setDueDate] = useState("");

  const loadDebts = useCallback(async () => {
    if (!isSupabaseConfigured() || !workspaceId) return;
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("inherited_debts")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });
    setDebts((data ?? []) as InheritedDebt[]);
    setLoading(false);
  }, [workspaceId]);

  useEffect(() => {
    void loadDebts();
  }, [loadDebts]);

  const handleAddDebt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!creditor.trim() || !Number(total)) return;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("inherited_debts").insert({
      workspace_id: workspaceId,
      creditor_name: creditor.trim(),
      total_amount_egp: Number(total),
      due_date: dueDate || null,
      status: "Pending",
    });
    if (error) {
      showToast(error.message);
      return;
    }
    setCreditor("");
    setTotal("");
    setDueDate("");
    showToast("Inherited debt recorded.");
    await loadDebts();
  };

  const handleInstallment = async (debt: InheritedDebt) => {
    const raw = window.prompt(
      `Enter installment amount in EGP for ${debt.creditor_name} (Remaining: ${Number(debt.total_amount_egp) - Number(debt.amount_paid_egp)} EGP):`
    );
    const amt = Number(raw);
    if (!amt || amt <= 0) return;

    const supabase = createSupabaseBrowserClient();
    const { error: instErr } = await supabase.from("debt_installments").insert({
      workspace_id: workspaceId,
      debt_id: debt.id,
      amount_egp: amt,
    });
    if (instErr) {
      showToast(instErr.message);
      return;
    }

    const newPaid = Number(debt.amount_paid_egp) + amt;
    const newStatus = newPaid >= Number(debt.total_amount_egp) ? "Settled" : "In Installments";
    const { error: updErr } = await supabase
      .from("inherited_debts")
      .update({ amount_paid_egp: newPaid, status: newStatus })
      .eq("id", debt.id);
    if (updErr) {
      showToast(updErr.message);
      return;
    }

    showToast(`Recorded ${amt} EGP installment.`);
    await loadDebts();
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleAddDebt}
        className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-3 rounded-[8px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-subtle)]"
      >
        <input
          value={creditor}
          onChange={(e) => setCreditor(e.target.value)}
          placeholder="Creditor / Bill (e.g., Secretariat Electricity)"
          className="sm:col-span-2 rounded-[6px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)] px-3 py-1.5 text-[13px]"
          required
        />
        <input
          type="number"
          min="1"
          step="0.01"
          value={total}
          onChange={(e) => setTotal(e.target.value)}
          placeholder="Amount (EGP)"
          className="rounded-[6px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)] px-3 py-1.5 text-[13px]"
          required
        />
        <button type="submit" className={getButtonClasses({ variant: "primary", size: "sm" })}>
          <Plus className="w-3.5 h-3.5" /> Add Debt
        </button>
      </form>

      {loading ? (
        <p className="text-[13px] text-[var(--ds-text-muted)]">Loading debt ledger...</p>
      ) : debts.length === 0 ? (
        <p className="text-[13px] text-[var(--ds-text-muted)]">No inherited debts logged yet.</p>
      ) : (
        <div className="space-y-2">
          {debts.map((d) => {
            const remaining = Math.max(0, Number(d.total_amount_egp) - Number(d.amount_paid_egp));
            return (
              <div
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-[8px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)]"
              >
                <div>
                  <div className="text-[14px] font-medium text-[var(--ds-text-primary)]">
                    {d.creditor_name}
                  </div>
                  <div className="text-[12px] text-[var(--ds-text-muted)]">
                    Total: {Number(d.total_amount_egp).toLocaleString()} EGP · Paid:{" "}
                    {Number(d.amount_paid_egp).toLocaleString()} EGP · Remaining:{" "}
                    <strong>{remaining.toLocaleString()} EGP</strong> ({d.status})
                  </div>
                </div>
                {remaining > 0 && (
                  <button
                    type="button"
                    onClick={() => handleInstallment(d)}
                    className={getButtonClasses({ variant: "secondary", size: "sm" })}
                  >
                    Record Installment
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function SecretariatOpsPanel({
  workspaceId,
  executiveName,
}: {
  workspaceId: string;
  executiveName: string;
}) {
  const { showToast } = useToast();
  const [shifts, setShifts] = useState<Array<Record<string, string>>>([]);
  const [keys, setKeys] = useState<Array<Record<string, string>>>([]);
  const [equipment, setEquipment] = useState<Array<Record<string, string>>>([]);
  const [suggestions, setSuggestions] = useState<Array<Record<string, string | number>>>([]);
  const [complianceLogs, setComplianceLogs] = useState<Array<Record<string, unknown>>>([]);

  const [shiftDate, setShiftDate] = useState(new Date().toISOString().slice(0, 10));
  const [shiftExec, setShiftExec] = useState(executiveName || "");
  const [shiftConflict, setShiftConflict] = useState("");
  const [keyHolder, setKeyHolder] = useState(executiveName || "");
  const [equipName, setEquipName] = useState("");
  const [suggSummary, setSuggSummary] = useState("");
  const [suggCount, setSuggCount] = useState("1");
  const [suggAction, setSuggAction] = useState("");
  const [noSeclusionOk, setNoSeclusionOk] = useState(true);
  const [safetyKitOk, setSafetyKitOk] = useState(true);

  const loadAll = useCallback(async () => {
    if (!isSupabaseConfigured() || !workspaceId) return;
    const supabase = createSupabaseBrowserClient();
    const [s, k, eq, sg, cc] = await Promise.all([
      supabase
        .from("secretariat_shifts")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("shift_date", { ascending: false })
        .limit(10),
      supabase
        .from("key_custody_logs")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("logged_at", { ascending: false })
        .limit(5),
      supabase
        .from("equipment_inventory")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("item_name", { ascending: true }),
      supabase
        .from("suggestion_box_reviews")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("review_date", { ascending: false })
        .limit(5),
      supabase
        .from("office_compliance_checks")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false })
        .limit(3),
    ]);
    setShifts((s.data ?? []) as Array<Record<string, string>>);
    setKeys((k.data ?? []) as Array<Record<string, string>>);
    setEquipment((eq.data ?? []) as Array<Record<string, string>>);
    setSuggestions((sg.data ?? []) as Array<Record<string, string | number>>);
    setComplianceLogs((cc.data ?? []) as Array<Record<string, unknown>>);
  }, [workspaceId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const addShift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shiftExec.trim()) return;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("secretariat_shifts").insert({
      workspace_id: workspaceId,
      shift_date: shiftDate,
      slot_label: "09:00 - 17:00",
      executive_name: shiftExec.trim(),
      class_conflict_note: shiftConflict.trim() || null,
    });
    if (error) {
      showToast(error.message);
      return;
    }
    setShiftConflict("");
    showToast("9:00–17:00 shift scheduled.");
    await loadAll();
  };

  const updateShiftStatus = async (id: string, status: string) => {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from("secretariat_shifts")
      .update({ status })
      .eq("id", id);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast(`Shift marked ${status}.`);
    await loadAll();
  };

  const logKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyHolder.trim()) return;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("key_custody_logs").insert({
      workspace_id: workspaceId,
      holder_name: keyHolder.trim(),
      status: "Held",
    });
    if (error) {
      showToast(error.message);
      return;
    }
    showToast("Key custody updated.");
    await loadAll();
  };

  const returnKeyToBox = async (holderName: string) => {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("key_custody_logs").insert({
      workspace_id: workspaceId,
      holder_name: holderName || "Secretariat Box",
      status: "Returned to Box",
    });
    if (error) {
      showToast(error.message);
      return;
    }
    showToast("Key logged as Returned to Box.");
    await loadAll();
  };

  const addEquip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipName.trim()) return;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("equipment_inventory").insert({
      workspace_id: workspaceId,
      item_name: equipName.trim(),
      status: "In Secretariat",
    });
    if (error) {
      showToast(error.message);
      return;
    }
    setEquipName("");
    showToast("Equipment added.");
    await loadAll();
  };

  const toggleBorrowEquip = async (eq: Record<string, string>) => {
    const supabase = createSupabaseBrowserClient();
    if (eq.status === "Borrowed") {
      const { error } = await supabase
        .from("equipment_inventory")
        .update({
          status: "In Secretariat",
          borrower_name: null,
          borrowed_at: null,
          expected_return_at: null,
        })
        .eq("id", eq.id);
      if (error) {
        showToast(error.message);
        return;
      }
      showToast(`${eq.item_name} returned to secretariat.`);
    } else {
      const borrower = window.prompt(`Who is borrowing "${eq.item_name}"?`);
      if (!borrower?.trim()) return;
      const returnDate = window.prompt("Expected return date (YYYY-MM-DD, optional):") || "";
      const { error } = await supabase
        .from("equipment_inventory")
        .update({
          status: "Borrowed",
          borrower_name: borrower.trim(),
          borrowed_at: new Date().toISOString(),
          expected_return_at: returnDate.trim() || null,
        })
        .eq("id", eq.id);
      if (error) {
        showToast(error.message);
        return;
      }
      showToast(`${eq.item_name} checked out to ${borrower.trim()}.`);
    }
    await loadAll();
  };

  const logSuggestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggSummary.trim()) return;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("suggestion_box_reviews").insert({
      workspace_id: workspaceId,
      reviewer_name: executiveName || "General Secretary",
      items_count: Math.max(0, Number(suggCount) || 0),
      summary: suggSummary.trim(),
      action_taken: suggAction.trim() || null,
    });
    if (error) {
      showToast(error.message);
      return;
    }
    setSuggSummary("");
    setSuggAction("");
    setSuggCount("1");
    showToast("Weekly Suggestion Box review logged.");
    await loadAll();
  };

  const logCompliance = async () => {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("office_compliance_checks").insert({
      workspace_id: workspaceId,
      checked_by: executiveName || "Secretariat",
      no_seclusion_policy_ok: noSeclusionOk,
      emergency_safety_kit_ok: safetyKitOk,
    });
    if (error) {
      showToast(error.message);
      return;
    }
    showToast("Daily compliance & no-seclusion check logged.");
    await loadAll();
  };

  const latestKey = keys[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* 9-to-5 Shifts */}
      <div className="p-4 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-3">
        <h4 className="m-0 text-[14px] font-semibold">9:00–17:00 Shift Rotation</h4>
        <form onSubmit={addShift} className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <input
              type="date"
              value={shiftDate}
              onChange={(e) => setShiftDate(e.target.value)}
              className="rounded-[6px] border border-[var(--ds-border-default)] px-2.5 py-1 text-[13px]"
            />
            <input
              value={shiftExec}
              onChange={(e) => setShiftExec(e.target.value)}
              placeholder="Executive on duty"
              className="flex-1 min-w-[140px] rounded-[6px] border border-[var(--ds-border-default)] px-2.5 py-1 text-[13px]"
            />
            <button type="submit" className={getButtonClasses({ variant: "secondary", size: "sm" })}>
              Schedule
            </button>
          </div>
          <input
            value={shiftConflict}
            onChange={(e) => setShiftConflict(e.target.value)}
            placeholder="Class schedule / split note (optional, e.g., 11-1 PM lecture)"
            className="w-full rounded-[6px] border border-[var(--ds-border-default)] px-2.5 py-1 text-[12px]"
          />
        </form>
        <div className="space-y-1.5 text-[12px] text-[var(--ds-text-secondary)]">
          {shifts.length === 0 ? (
            <div className="text-[var(--ds-text-muted)]">No shifts scheduled yet.</div>
          ) : (
            shifts.slice(0, 6).map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-2 py-1 border-b border-[var(--ds-border-hairline)] last:border-b-0"
              >
                <div className="min-w-0">
                  <div>
                    {s.shift_date} ({s.slot_label}) — <strong>{s.executive_name}</strong>
                  </div>
                  {s.class_conflict_note ? (
                    <div className="text-[11px] text-[var(--ds-text-muted)]">
                      Note: {s.class_conflict_note}
                    </div>
                  ) : null}
                </div>
                <select
                  aria-label="Shift status"
                  value={s.status}
                  onChange={(e) => void updateShiftStatus(s.id, e.target.value)}
                  className="h-[26px] px-2 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[11px]"
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="Checked In">Checked In</option>
                  <option value="Completed">Completed</option>
                  <option value="Covered">Covered</option>
                  <option value="Missed">Missed</option>
                </select>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Key Custody & Compliance */}
      <div className="p-4 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-3">
        <h4 className="m-0 text-[14px] font-semibold flex items-center gap-1.5">
          <KeyRound className="w-4 h-4" /> Key Custody &amp; Compliance
        </h4>
        <form onSubmit={logKey} className="flex gap-2">
          <input
            value={keyHolder}
            onChange={(e) => setKeyHolder(e.target.value)}
            placeholder="Current key holder"
            className="flex-1 rounded-[6px] border border-[var(--ds-border-default)] px-2.5 py-1 text-[13px]"
          />
          <button type="submit" className={getButtonClasses({ variant: "secondary", size: "sm" })}>
            Log Key
          </button>
        </form>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--ds-text-muted)]">
          <span>
            Latest: {latestKey ? `${latestKey.holder_name} (${latestKey.status})` : "No key handoffs logged"}
          </span>
          {latestKey && latestKey.status === "Held" ? (
            <button
              type="button"
              onClick={() => void returnKeyToBox(latestKey.holder_name)}
              className="text-[11px] font-medium text-[var(--ds-text-active)] hover:underline cursor-pointer bg-transparent border-0 p-0"
            >
              Return to Box
            </button>
          ) : null}
        </div>

        <div className="pt-2 border-t border-[var(--ds-border-hairline)] space-y-2">
          <div className="flex flex-wrap items-center gap-3 text-[12px]">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={noSeclusionOk}
                onChange={(e) => setNoSeclusionOk(e.target.checked)}
              />
              Islamic No-Seclusion Policy OK
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={safetyKitOk}
                onChange={(e) => setSafetyKitOk(e.target.checked)}
              />
              Emergency Safety Kit OK
            </label>
            <button
              type="button"
              onClick={logCompliance}
              className={getButtonClasses({ variant: "primary", size: "sm" })}
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Log Daily Check
            </button>
          </div>
          {complianceLogs[0] ? (
            <div className="text-[11px] text-[var(--ds-text-muted)]">
              Last check: {String(complianceLogs[0].check_date)} by{" "}
              {String(complianceLogs[0].checked_by)}
            </div>
          ) : null}
        </div>
      </div>

      {/* Equipment Inventory */}
      <div className="p-4 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-3">
        <h4 className="m-0 text-[14px] font-semibold flex items-center gap-1.5">
          <Wrench className="w-4 h-4" /> Equipment Inventory (Projector, Speakers, Podcast Gear)
        </h4>
        <form onSubmit={addEquip} className="flex gap-2">
          <input
            value={equipName}
            onChange={(e) => setEquipName(e.target.value)}
            placeholder="Item name (e.g., Wireless Mic #1)"
            className="flex-1 rounded-[6px] border border-[var(--ds-border-default)] px-2.5 py-1 text-[13px]"
          />
          <button type="submit" className={getButtonClasses({ variant: "secondary", size: "sm" })}>
            Add Item
          </button>
        </form>
        <div className="space-y-1.5 text-[12px] text-[var(--ds-text-secondary)]">
          {equipment.length === 0 ? (
            <div className="text-[var(--ds-text-muted)]">No equipment logged yet.</div>
          ) : (
            equipment.map((eq) => (
              <div
                key={eq.id}
                className="flex items-center justify-between gap-2 py-1 border-b border-[var(--ds-border-hairline)] last:border-b-0"
              >
                <div>
                  <strong>{eq.item_name}</strong> —{" "}
                  <span className={eq.status === "Borrowed" ? "text-[#a16c00] font-medium" : ""}>
                    {eq.status}
                  </span>
                  {eq.borrower_name ? ` (${eq.borrower_name})` : ""}
                  {eq.expected_return_at ? ` · Due ${eq.expected_return_at}` : ""}
                </div>
                <button
                  type="button"
                  onClick={() => void toggleBorrowEquip(eq)}
                  className={getButtonClasses({ variant: "outline", size: "sm" })}
                >
                  {eq.status === "Borrowed" ? "Return" : "Borrow"}
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Weekly Suggestion Box Reviews */}
      <div className="p-4 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-3">
        <h4 className="m-0 text-[14px] font-semibold">Weekly Suggestion Box Reviews</h4>
        <form onSubmit={logSuggestion} className="space-y-2">
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              value={suggCount}
              onChange={(e) => setSuggCount(e.target.value)}
              title="Items count"
              className="w-[64px] rounded-[6px] border border-[var(--ds-border-default)] px-2 py-1 text-[13px]"
            />
            <input
              value={suggSummary}
              onChange={(e) => setSuggSummary(e.target.value)}
              placeholder="Summary of physical box feedback..."
              className="flex-1 rounded-[6px] border border-[var(--ds-border-default)] px-2.5 py-1 text-[13px]"
            />
          </div>
          <div className="flex gap-2">
            <input
              value={suggAction}
              onChange={(e) => setSuggAction(e.target.value)}
              placeholder="Action taken (optional)..."
              className="flex-1 rounded-[6px] border border-[var(--ds-border-default)] px-2.5 py-1 text-[12px]"
            />
            <button type="submit" className={getButtonClasses({ variant: "secondary", size: "sm" })}>
              Log Review
            </button>
          </div>
        </form>
        <div className="space-y-1 text-[12px] text-[var(--ds-text-secondary)]">
          {suggestions.length === 0 ? (
            <div className="text-[var(--ds-text-muted)]">No reviews logged yet.</div>
          ) : (
            suggestions.map((sg) => (
              <div key={String(sg.id)} className="py-1 border-b border-[var(--ds-border-hairline)] last:border-b-0">
                <div>
                  <strong>{String(sg.review_date)}</strong> ({String(sg.items_count ?? 0)} items):{" "}
                  {String(sg.summary)}
                </div>
                {sg.action_taken ? (
                  <div className="text-[11px] text-[var(--ds-text-muted)]">
                    Action: {String(sg.action_taken)}
                  </div>
                ) : null}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function SupportIntakeQueuePanel({ workspaceId }: { workspaceId: string }) {
  const { showToast } = useToast();
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);

  const loadIntake = useCallback(async () => {
    if (!isSupabaseConfigured() || !workspaceId) return;
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("public_support_intake")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false })
      .limit(25);
    setItems((data ?? []) as Array<Record<string, unknown>>);
  }, [workspaceId]);

  useEffect(() => {
    void loadIntake();
  }, [loadIntake]);

  const updateLevel = async (id: string, escalationLevel: string, status: string) => {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from("public_support_intake")
      .update({ escalation_level: escalationLevel, status })
      .eq("id", id);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast(`Updated to ${status}.`);
    await loadIntake();
  };

  if (items.length === 0) {
    return (
      <p className="text-[13px] text-[var(--ds-text-muted)]">
        No live student intake submissions yet. Submissions from /contact appear here automatically.
      </p>
    );
  }

  return (
    <div className="space-y-2.5">
      {items.map((item) => {
        const isArrest = Boolean(item.is_police_arrest);
        const isWomenPrivate = item.sensitivity_level === "women_affairs_private";
        return (
          <div
            key={String(item.id)}
            className={`p-3 rounded-[8px] border ${
              isArrest
                ? "border-[#d92d20] bg-[#fef3f2]"
                : isWomenPrivate
                  ? "border-[#7a2e0e]/30 bg-[#fff8f5]"
                  : "border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {isArrest && <ShieldAlert className="w-4 h-4 text-[#b01601]" />}
                <span className="text-[14px] font-semibold text-[var(--ds-text-primary)]">
                  {String(item.subject)}
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--ds-bg-subtle)] text-[var(--ds-text-secondary)]">
                  {String(item.escalation_level)}
                </span>
                {isWomenPrivate ? (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#ffe4af] text-[#a16c00] font-medium">
                    Women&apos;s Affairs Private
                  </span>
                ) : null}
              </div>
              <span className="text-[12px] font-medium text-[var(--ds-text-muted)]">
                {String(item.status)}
              </span>
            </div>
            <div className="text-[12px] text-[var(--ds-text-secondary)] mt-1">
              {String(item.student_name)} ({String(item.university)}) · {String(item.student_email)}
            </div>
            <p className="text-[13px] text-[var(--ds-text-primary)] mt-1.5">
              {String(item.details)}
            </p>
            <div className="flex flex-wrap gap-2 mt-2.5">
              <button
                type="button"
                onClick={() =>
                  updateLevel(String(item.id), "Level 2: Executive", "Escalated")
                }
                className={getButtonClasses({ variant: "secondary", size: "sm" })}
              >
                <AlertTriangle className="w-3.5 h-3.5" /> Escalate to Executive
              </button>
              <button
                type="button"
                onClick={() =>
                  updateLevel(String(item.id), String(item.escalation_level), "Resolved")
                }
                className={getButtonClasses({ variant: "primary", size: "sm" })}
              >
                Mark Resolved
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function CampusRepsAndEscalationsPanel({ workspaceId }: { workspaceId: string }) {
  const [reps, setReps] = useState<Array<Record<string, unknown>>>([]);
  const [loadingReps, setLoadingReps] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured() || !workspaceId) {
      setLoadingReps(false);
      return;
    }
    const supabase = createSupabaseBrowserClient();
    supabase
      .from("executive_assignments")
      .select("id, full_name, email, position_title, assigned_university, committees, is_active")
      .eq("workspace_id", workspaceId)
      .eq("role", "representative")
      .eq("is_active", true)
      .order("assigned_university", { ascending: true })
      .then(({ data }) => {
        setReps((data ?? []) as Array<Record<string, unknown>>);
        setLoadingReps(false);
      });
  }, [workspaceId]);

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-3">
        <h3 className="m-0 text-[15px] font-semibold text-[var(--ds-text-primary)]">
          Assigned University &amp; Secondary School Representatives ({reps.length})
        </h3>
        {loadingReps ? (
          <p className="m-0 text-[13px] text-[var(--ds-text-muted)]">Loading representatives...</p>
        ) : reps.length === 0 ? (
          <p className="m-0 text-[13px] text-[var(--ds-text-muted)]">
            No campus representatives assigned yet. The General Secretary can add representatives in Manage Team.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {reps.map((r) => (
              <div
                key={String(r.id)}
                className="p-3 rounded-[10px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[12px] space-y-1"
              >
                <div className="font-semibold text-[var(--ds-text-primary)]">
                  {String(r.full_name)}
                </div>
                <div className="text-[var(--ds-text-active)] font-medium">
                  {String(r.assigned_university || r.position_title || "Campus Rep")}
                </div>
                <div className="text-[var(--ds-text-muted)] truncate">{String(r.email)}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h3 className="m-0 text-[15px] font-semibold text-[var(--ds-text-primary)]">
          Live Campus Issue &amp; Academic Intake Queue
        </h3>
        <SupportIntakeQueuePanel workspaceId={workspaceId} />
      </div>
    </div>
  );
}

export function SportsTryoutsPanel({ workspaceId }: { workspaceId: string }) {
  const { showToast } = useToast();
  const [tryouts, setTryouts] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [sportFilter, setSportFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [university, setUniversity] = useState("Al-Azhar University");
  const [sport, setSport] = useState("Football");
  const [positionOrEvent, setPositionOrEvent] = useState("");

  const loadTryouts = useCallback(async () => {
    if (!isSupabaseConfigured() || !workspaceId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("sports_tryouts")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });
    setTryouts((data ?? []) as Array<Record<string, unknown>>);
    setLoading(false);
  }, [workspaceId]);

  useEffect(() => {
    void loadTryouts();
  }, [loadTryouts]);

  const handleAddAthlete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("sports_tryouts").insert({
      workspace_id: workspaceId,
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      university,
      sport,
      position_or_event: positionOrEvent.trim() || null,
      status: "Applied",
    });
    if (error) {
      showToast(error.message);
      return;
    }
    setFullName("");
    setEmail("");
    setPositionOrEvent("");
    showToast("Athlete added to tryout roster.");
    await loadTryouts();
  };

  const updateAthlete = async (
    id: string,
    patch: { status?: string; squad_name?: string | null },
    msg: string
  ) => {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from("sports_tryouts")
      .update(patch)
      .eq("id", id);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast(msg);
    await loadTryouts();
  };

  const filtered = tryouts.filter((t) => {
    if (sportFilter !== "ALL" && String(t.sport) !== sportFilter) return false;
    if (statusFilter !== "ALL" && String(t.status) !== statusFilter) return false;
    return true;
  });

  const selectedCount = tryouts.filter((t) => String(t.status) === "Selected").length;
  const invitedCount = tryouts.filter((t) => String(t.status) === "Tryout Invited").length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-[14px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)]">
          <div className="text-[12px] text-[var(--ds-text-muted)]">Total Tryout Signups</div>
          <div className="mt-1 text-[20px] font-semibold tabular-nums">{tryouts.length}</div>
        </div>
        <div className="p-4 rounded-[14px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)]">
          <div className="text-[12px] text-[var(--ds-text-muted)]">Invited to Trial</div>
          <div className="mt-1 text-[20px] font-semibold text-[#a16c00] tabular-nums">{invitedCount}</div>
        </div>
        <div className="p-4 rounded-[14px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-secondary)]">
          <div className="text-[12px] text-[var(--ds-text-muted)]">Squad Selected</div>
          <div className="mt-1 text-[20px] font-semibold text-[#0f6220] tabular-nums">{selectedCount}</div>
        </div>
        <div className="p-4 rounded-[14px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] flex items-center justify-between">
          <div>
            <div className="text-[12px] text-[var(--ds-text-muted)]">Public Form</div>
            <a
              href="/sports-tryouts"
              target="_blank"
              rel="noreferrer"
              className="text-[13px] font-medium text-[var(--ds-text-active)] hover:underline"
            >
              /sports-tryouts ↗
            </a>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleAddAthlete}
        className="grid grid-cols-1 sm:grid-cols-6 gap-2 p-3 rounded-[10px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-subtle)]"
      >
        <input
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Athlete name *"
          required
          className="rounded-[6px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)] px-2.5 py-1.5 text-[13px]"
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email *"
          required
          className="rounded-[6px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)] px-2.5 py-1.5 text-[13px]"
        />
        <input
          value={university}
          onChange={(e) => setUniversity(e.target.value)}
          placeholder="University"
          className="rounded-[6px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)] px-2.5 py-1.5 text-[13px]"
        />
        <select
          value={sport}
          onChange={(e) => setSport(e.target.value)}
          className="rounded-[6px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)] px-2.5 py-1.5 text-[13px]"
        >
          <option value="Football">Football</option>
          <option value="Basketball">Basketball</option>
          <option value="Volleyball">Volleyball</option>
          <option value="Athletics / Track">Athletics / Track</option>
          <option value="Table Tennis">Table Tennis</option>
          <option value="Badminton">Badminton</option>
          <option value="Chess / Scrabble">Chess / Scrabble</option>
        </select>
        <input
          value={positionOrEvent}
          onChange={(e) => setPositionOrEvent(e.target.value)}
          placeholder="Position / Event"
          className="rounded-[6px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)] px-2.5 py-1.5 text-[13px]"
        />
        <button type="submit" className={getButtonClasses({ variant: "primary", size: "sm" })}>
          <Plus className="w-3.5 h-3.5" /> Add Athlete
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Filter athletes by sport"
          value={sportFilter}
          onChange={(e) => setSportFilter(e.target.value)}
          className="h-[34px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
        >
          <option value="ALL">All sports</option>
          <option value="Football">Football</option>
          <option value="Basketball">Basketball</option>
          <option value="Volleyball">Volleyball</option>
          <option value="Athletics / Track">Athletics / Track</option>
          <option value="Table Tennis">Table Tennis</option>
          <option value="Badminton">Badminton</option>
          <option value="Chess / Scrabble">Chess / Scrabble</option>
        </select>
        <select
          aria-label="Filter athletes by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-[34px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
        >
          <option value="ALL">All statuses</option>
          <option value="Applied">Applied</option>
          <option value="Tryout Invited">Tryout Invited</option>
          <option value="Selected">Selected</option>
          <option value="Reserve">Reserve</option>
          <option value="Declined">Declined</option>
        </select>
      </div>

      {loading ? (
        <p className="text-[13px] text-[var(--ds-text-muted)]">Loading tryout roster...</p>
      ) : filtered.length === 0 ? (
        <p className="text-[13px] text-[var(--ds-text-muted)]">
          No athlete registrations match the current filters.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((a) => (
            <div
              key={String(a.id)}
              className="p-4 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[14px] font-semibold text-[var(--ds-text-primary)]">
                    {String(a.full_name)}
                  </div>
                  <div className="text-[12px] text-[var(--ds-text-muted)]">
                    {String(a.sport)}
                    {a.position_or_event ? ` (${String(a.position_or_event)})` : ""} ·{" "}
                    {String(a.university)}
                  </div>
                  <div className="text-[12px] text-[var(--ds-text-muted)]">
                    {String(a.email)}
                    {a.phone ? ` · ${String(a.phone)}` : ""}
                  </div>
                </div>
                {a.squad_name ? (
                  <span className="px-2 py-0.5 rounded-full bg-[#d0f4d8] text-[#0f6220] text-[11px] font-medium">
                    {String(a.squad_name)}
                  </span>
                ) : null}
              </div>
              <div className="pt-2 border-t border-[var(--ds-border-hairline)] flex flex-wrap items-center justify-between gap-2">
                <select
                  aria-label="Athlete selection status"
                  value={String(a.status)}
                  onChange={(e) =>
                    void updateAthlete(String(a.id), { status: e.target.value }, "Selection status updated")
                  }
                  className="h-[26px] px-2.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[11px] font-medium"
                >
                  <option value="Applied">Applied</option>
                  <option value="Tryout Invited">Tryout Invited</option>
                  <option value="Selected">Selected</option>
                  <option value="Reserve">Reserve</option>
                  <option value="Declined">Declined</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const sq = window.prompt(
                      `Assign squad / team name for ${String(a.full_name)}:`,
                      String(a.squad_name || "")
                    );
                    if (sq === null) return;
                    void updateAthlete(
                      String(a.id),
                      { squad_name: sq.trim() || null, status: "Selected" },
                      "Squad assignment saved"
                    );
                  }}
                  className="text-[11px] font-medium text-[var(--ds-text-active)] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                >
                  Assign squad
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SportsMatchesPanel({ workspaceId }: { workspaceId: string }) {
  const { showToast } = useToast();
  const [matches, setMatches] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [tournament, setTournament] = useState("");
  const [sport, setSport] = useState("Football");
  const [teamA, setTeamA] = useState("");
  const [teamB, setTeamB] = useState("");
  const [venue, setVenue] = useState("");
  const [matchDate, setMatchDate] = useState("");

  const loadMatches = useCallback(async () => {
    if (!isSupabaseConfigured() || !workspaceId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("sports_matches")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("match_date", { ascending: false });
    setMatches((data ?? []) as Array<Record<string, unknown>>);
    setLoading(false);
  }, [workspaceId]);

  useEffect(() => {
    void loadMatches();
  }, [loadMatches]);

  const handleAddMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tournament.trim() || !teamA.trim() || !teamB.trim()) return;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("sports_matches").insert({
      workspace_id: workspaceId,
      tournament_name: tournament.trim(),
      sport,
      team_a: teamA.trim(),
      team_b: teamB.trim(),
      venue: venue.trim() || null,
      match_date: matchDate ? new Date(matchDate).toISOString() : null,
      status: "Scheduled",
    });
    if (error) {
      showToast(error.message);
      return;
    }
    setTeamA("");
    setTeamB("");
    setVenue("");
    showToast("Match fixture scheduled.");
    await loadMatches();
  };

  const updateMatch = async (
    id: string,
    patch: { score_a?: number; score_b?: number; status?: string },
    msg: string
  ) => {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from("sports_matches")
      .update(patch)
      .eq("id", id);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast(msg);
    await loadMatches();
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleAddMatch}
        className="grid grid-cols-1 sm:grid-cols-7 gap-2 p-3 rounded-[10px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-subtle)]"
      >
        <input
          value={tournament}
          onChange={(e) => setTournament(e.target.value)}
          placeholder="Tournament (e.g. NSUE Cup) *"
          required
          className="rounded-[6px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)] px-2.5 py-1.5 text-[13px]"
        />
        <select
          aria-label="Match sport"
          value={sport}
          onChange={(e) => setSport(e.target.value)}
          className="rounded-[6px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)] px-2 py-1.5 text-[13px]"
        >
          <option value="Football">Football</option>
          <option value="Basketball">Basketball</option>
          <option value="Volleyball">Volleyball</option>
          <option value="Athletics / Track">Athletics</option>
          <option value="Table Tennis">Table Tennis</option>
        </select>
        <input
          value={teamA}
          onChange={(e) => setTeamA(e.target.value)}
          placeholder="Team A *"
          required
          className="rounded-[6px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)] px-2.5 py-1.5 text-[13px]"
        />
        <input
          value={teamB}
          onChange={(e) => setTeamB(e.target.value)}
          placeholder="Team B *"
          required
          className="rounded-[6px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)] px-2.5 py-1.5 text-[13px]"
        />
        <input
          type="datetime-local"
          value={matchDate}
          onChange={(e) => setMatchDate(e.target.value)}
          className="rounded-[6px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)] px-2 py-1.5 text-[12px]"
        />
        <input
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
          placeholder="Pitch / Venue"
          className="rounded-[6px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)] px-2.5 py-1.5 text-[13px]"
        />
        <button type="submit" className={getButtonClasses({ variant: "primary", size: "sm" })}>
          <Plus className="w-3.5 h-3.5" /> Add Fixture
        </button>
      </form>

      {loading ? (
        <p className="text-[13px] text-[var(--ds-text-muted)]">Loading fixtures...</p>
      ) : matches.length === 0 ? (
        <p className="text-[13px] text-[var(--ds-text-muted)]">No fixtures scheduled yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {matches.map((m) => (
            <div
              key={String(m.id)}
              className="p-4 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-2"
            >
              <div className="flex items-center justify-between text-[12px] text-[var(--ds-text-muted)]">
                <span>
                  {String(m.tournament_name)} · {String(m.sport)}
                </span>
                <span>
                  {m.match_date ? new Date(String(m.match_date)).toLocaleDateString() : "TBD"}
                </span>
              </div>
              <div className="text-[15px] font-semibold text-[var(--ds-text-primary)] flex items-center justify-between">
                <span>{String(m.team_a)}</span>
                <span className="px-3 py-0.5 rounded-full bg-[var(--ds-bg-secondary)] tabular-nums">
                  {String(m.score_a ?? 0)} — {String(m.score_b ?? 0)}
                </span>
                <span>{String(m.team_b)}</span>
              </div>
              {m.venue ? (
                <div className="text-[12px] text-[var(--ds-text-muted)]">Venue: {String(m.venue)}</div>
              ) : null}
              <div className="pt-2 border-t border-[var(--ds-border-hairline)] flex flex-wrap items-center justify-between gap-2">
                <select
                  aria-label="Match status"
                  value={String(m.status)}
                  onChange={(e) =>
                    void updateMatch(String(m.id), { status: e.target.value }, "Match status updated")
                  }
                  className="h-[26px] px-2.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[11px] font-medium"
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="Live">Live</option>
                  <option value="Completed">Completed</option>
                  <option value="Postponed">Postponed</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const sa = window.prompt(`Score for ${String(m.team_a)}:`, String(m.score_a ?? 0));
                    if (sa === null) return;
                    const sb = window.prompt(`Score for ${String(m.team_b)}:`, String(m.score_b ?? 0));
                    if (sb === null) return;
                    void updateMatch(
                      String(m.id),
                      {
                        score_a: Math.max(0, Number(sa) || 0),
                        score_b: Math.max(0, Number(sb) || 0),
                        status: "Completed",
                      },
                      "Match score recorded"
                    );
                  }}
                  className="text-[11px] font-medium text-[var(--ds-text-active)] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                >
                  Record score
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
