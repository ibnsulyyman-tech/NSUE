"use client";

import React, { useCallback, useEffect, useState } from "react";
import { UserPlus, Copy, ShieldAlert, Trash2, Pencil } from "lucide-react";
import { Modal, getButtonClasses, useToast } from "@/components/ui";
import { ALL_NSUE_POSITIONS, NSUE_COMMITTEES } from "@/lib/workspace/nsue-offices";
import { useWorkspace } from "./WorkspaceProvider";

interface ExecutiveAssignmentRow {
  id: string;
  email: string;
  full_name: string;
  office_name: string;
  position_title: string;
  role: string;
  is_active: boolean;
  office_page_id: string | null;
  committees?: string[];
  assigned_university?: string | null;
}

export function SettingsMembersModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { activeWorkspace, officeDirectory, currentExecutive } = useWorkspace();
  const { showToast } = useToast();

  const [executives, setExecutives] = useState<ExecutiveAssignmentRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Add executive / representative form
  const [showAdd, setShowAdd] = useState(false);
  const [memberType, setMemberType] = useState<"executive" | "representative">("executive");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedPosition, setSelectedPosition] = useState(
    ALL_NSUE_POSITIONS[0]?.position ?? "President"
  );
  const [assignedUniversity, setAssignedUniversity] = useState("");
  const [selectedCommittees, setSelectedCommittees] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState<{
    email: string;
    password: string;
    note: string;
  } | null>(null);

  // Edit / Reassign state
  const [editingRow, setEditingRow] = useState<ExecutiveAssignmentRow | null>(null);
  const [editPosition, setEditPosition] = useState("");
  const [editRoleType, setEditRoleType] = useState<"executive" | "representative">("executive");
  const [editUniversity, setEditUniversity] = useState("");
  const [editCommittees, setEditCommittees] = useState<string[]>([]);

  const loadExecutives = useCallback(async () => {
    if (!activeWorkspace?.id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/executives?workspaceId=${encodeURIComponent(activeWorkspace.id)}`
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load executives");
      setExecutives(json.executives ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load executive roster"
      );
    } finally {
      setLoading(false);
    }
  }, [activeWorkspace?.id]);

  useEffect(() => {
    if (open) {
      void loadExecutives();
    }
  }, [open, loadExecutives]);

  const toggleCommittee = (
    c: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) =>
      prev.includes(c) ? prev.filter((item) => item !== c) : [...prev, c]
    );
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorkspace?.id || submitting) return;

    const isRep = memberType === "representative";
    const posDef = ALL_NSUE_POSITIONS.find(
      (p) => p.position === selectedPosition
    );
    const officeName = isRep
      ? "Office of the Education Secretary"
      : (posDef?.officeName ?? "Office of the Presidency");
    const matchingOffice = officeDirectory.find(
      (o) => o.title.toLowerCase() === officeName.toLowerCase()
    );

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/executives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "invite",
          workspaceId: activeWorkspace.id,
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          officeName,
          positionTitle: isRep
            ? `Representative (${assignedUniversity.trim() || "Campus"})`
            : selectedPosition,
          role: isRep ? "representative" : (posDef?.role ?? "executive"),
          officePageId: isRep ? null : (matchingOffice?.id ?? null),
          committees: selectedCommittees,
          assignedUniversity: isRep ? assignedUniversity.trim() || null : null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to add member");

      setCreatedCredentials({
        email: json.credentials?.email ?? email.trim(),
        password: json.credentials?.password ?? password,
        note: json.note ?? "Account created.",
      });
      setFullName("");
      setEmail("");
      setPassword("");
      setAssignedUniversity("");
      setSelectedCommittees([]);
      setShowAdd(false);
      showToast("Account provisioned");
      await loadExecutives();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add member");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (row: ExecutiveAssignmentRow) => {
    setEditingRow(row);
    const isRep = row.role === "representative";
    setEditRoleType(isRep ? "representative" : "executive");
    setEditPosition(isRep ? ALL_NSUE_POSITIONS[0].position : row.position_title);
    setEditUniversity(row.assigned_university ?? "");
    setEditCommittees(row.committees ?? []);
  };

  const handleReassign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorkspace?.id || !editingRow || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const isRep = editRoleType === "representative";
      const posDef = ALL_NSUE_POSITIONS.find((p) => p.position === editPosition);
      const officeName = isRep
        ? "Office of the Education Secretary"
        : (posDef?.officeName ?? editingRow.office_name);
      const matchingOffice = officeDirectory.find(
        (o) => o.title.toLowerCase() === officeName.toLowerCase()
      );

      const res = await fetch("/api/admin/executives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reassign",
          workspaceId: activeWorkspace.id,
          assignmentId: editingRow.id,
          officeName,
          positionTitle: isRep
            ? `Representative (${editUniversity.trim() || "Campus"})`
            : editPosition,
          role: isRep ? "representative" : (posDef?.role ?? "executive"),
          officePageId: isRep ? null : (matchingOffice?.id ?? editingRow.office_page_id),
          committees: editCommittees,
          assignedUniversity: isRep ? editUniversity.trim() || null : null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to update assignment");
      showToast("Member assignment updated");
      setEditingRow(null);
      await loadExecutives();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (row: ExecutiveAssignmentRow) => {
    if (!activeWorkspace?.id) return;
    try {
      const res = await fetch("/api/admin/executives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "setActive",
          workspaceId: activeWorkspace.id,
          assignmentId: row.id,
          isActive: !row.is_active,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to update status");
      showToast(row.is_active ? "Access paused" : "Access restored");
      await loadExecutives();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed");
    }
  };

  const handleRemoveExecutive = async (row: ExecutiveAssignmentRow) => {
    if (!activeWorkspace?.id) return;
    try {
      const res = await fetch("/api/admin/executives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "remove",
          workspaceId: activeWorkspace.id,
          assignmentId: row.id,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to remove executive");
      showToast(`${row.full_name} removed from team`);
      await loadExecutives();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Remove failed");
    }
  };

  const isGenSec = currentExecutive?.role === "general_secretary";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Manage union team & committees"
      maxWidth="760px"
    >
      <div className="space-y-5">
        {!isGenSec ? (
          <div className="p-4 rounded-[12px] bg-[var(--ds-bg-secondary)] border border-[var(--ds-border-hairline)] flex items-start gap-3">
            <ShieldAlert
              size={18}
              className="text-[var(--ds-text-active)] shrink-0 mt-0.5"
            />
            <div className="text-[13px] text-[var(--ds-text-muted)]">
              Only the{" "}
              <strong className="font-medium text-[var(--ds-text-primary)]">
                General Secretary
              </strong>{" "}
              can add, edit, or pause executive and representative accounts.
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 text-[13px] text-[var(--ds-text-muted)]">
              Manage all 18 executives, shared committees, and University/School Representatives.
            </p>
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className={getButtonClasses({ variant: "primary", size: "md" })}
              style={{ borderRadius: "var(--ds-btn-radius)" }}
            >
              <UserPlus size={15} />
              <span>{showAdd ? "Close form" : "Add member"}</span>
            </button>
          </div>
        )}

        {error ? (
          <div
            role="alert"
            className="p-3 rounded-[10px] bg-[#fdd3cd]/40 border border-[#b01601]/20 text-[13px] text-[#b01601]"
          >
            {error}
          </div>
        ) : null}

        {createdCredentials ? (
          <div className="p-4 rounded-[12px] bg-[#d0f4d8]/50 border border-[#0f6220]/20 space-y-2 text-[13px]">
            <div className="font-medium text-[#0f6220]">
              {createdCredentials.note}
            </div>
            <div className="text-[var(--ds-text-primary)]">
              Email: <code>{createdCredentials.email}</code> · Password:{" "}
              <code>{createdCredentials.password}</code>
            </div>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(
                  `Email: ${createdCredentials.email}\nPassword: ${createdCredentials.password}`
                );
                showToast("Credentials copied");
              }}
              className={getButtonClasses({ variant: "secondary", size: "sm" })}
              style={{ borderRadius: "var(--ds-btn-radius)" }}
            >
              <Copy size={13} />
              <span>Copy credentials</span>
            </button>
          </div>
        ) : null}

        {showAdd && isGenSec ? (
          <form
            onSubmit={handleInvite}
            className="p-4 rounded-[14px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-secondary)]/50 space-y-3"
          >
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMemberType("executive")}
                className={`px-3 py-1 rounded-full text-[12px] font-medium cursor-pointer border ${
                  memberType === "executive"
                    ? "bg-[var(--ds-btn-primary-bg)] text-[var(--ds-btn-primary-fg)] border-transparent"
                    : "bg-[var(--ds-bg-canvas)] border-[var(--ds-border-hairline)]"
                }`}
              >
                Executive Seat (18)
              </button>
              <button
                type="button"
                onClick={() => setMemberType("representative")}
                className={`px-3 py-1 rounded-full text-[12px] font-medium cursor-pointer border ${
                  memberType === "representative"
                    ? "bg-[var(--ds-btn-primary-bg)] text-[var(--ds-btn-primary-fg)] border-transparent"
                    : "bg-[var(--ds-bg-canvas)] border-[var(--ds-border-hairline)]"
                }`}
              >
                University / School Representative
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Amina Bello"
                  className="w-full h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[14px]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
                  Official email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="member@nsue.org"
                  className="w-full h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[14px]"
                />
              </div>
              {memberType === "executive" ? (
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
                    Office &amp; position
                  </label>
                  <select
                    value={selectedPosition}
                    onChange={(e) => setSelectedPosition(e.target.value)}
                    className="w-full h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[14px]"
                  >
                    {ALL_NSUE_POSITIONS.map((pos) => (
                      <option key={pos.position} value={pos.position}>
                        {pos.position} — {pos.officeName}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
                    Assigned University / School
                  </label>
                  <input
                    type="text"
                    required
                    value={assignedUniversity}
                    onChange={(e) => setAssignedUniversity(e.target.value)}
                    placeholder="e.g., Al-Azhar University"
                    className="w-full h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[14px]"
                  />
                </div>
              )}
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
                  Temporary password (min 6 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[14px]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[12px] font-medium text-[var(--ds-text-muted)]">
                Committees (optional)
              </div>
              <div className="flex flex-wrap gap-2">
                {NSUE_COMMITTEES.map((c) => (
                  <label
                    key={c}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[12px] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCommittees.includes(c)}
                      onChange={() => toggleCommittee(c, setSelectedCommittees)}
                    />
                    <span>{c}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className={getButtonClasses({ variant: "primary", size: "md" })}
                style={{ borderRadius: "var(--ds-btn-radius)" }}
              >
                {submitting ? "Adding..." : "Add member"}
              </button>
            </div>
          </form>
        ) : null}

        {editingRow && isGenSec ? (
          <form
            onSubmit={handleReassign}
            className="p-4 rounded-[14px] border border-[#005bab]/30 bg-[#e6f3fe]/30 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="text-[13px] font-semibold text-[var(--ds-text-primary)]">
                Edit Assignment: {editingRow.full_name}
              </div>
              <button
                type="button"
                onClick={() => setEditingRow(null)}
                className="text-[12px] text-[var(--ds-text-muted)] hover:underline cursor-pointer bg-transparent border-0"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={editRoleType}
                onChange={(e) =>
                  setEditRoleType(e.target.value as "executive" | "representative")
                }
                className="h-[36px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="executive">Executive Seat</option>
                <option value="representative">Campus Representative</option>
              </select>
              {editRoleType === "executive" ? (
                <select
                  value={editPosition}
                  onChange={(e) => setEditPosition(e.target.value)}
                  className="h-[36px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
                >
                  {ALL_NSUE_POSITIONS.map((pos) => (
                    <option key={pos.position} value={pos.position}>
                      {pos.position} — {pos.officeName}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={editUniversity}
                  onChange={(e) => setEditUniversity(e.target.value)}
                  placeholder="Assigned University / School"
                  className="h-[36px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
                />
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {NSUE_COMMITTEES.map((c) => (
                <label
                  key={c}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[12px] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={editCommittees.includes(c)}
                    onChange={() => toggleCommittee(c, setEditCommittees)}
                  />
                  <span>{c}</span>
                </label>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className={getButtonClasses({ variant: "primary", size: "sm" })}
                style={{ borderRadius: "var(--ds-btn-radius)" }}
              >
                {submitting ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        ) : null}

        {/* Roster List */}
        <div className="rounded-[14px] border border-[var(--ds-border-hairline)] overflow-hidden">
          {loading ? (
            <div className="p-6 text-center text-[13px] text-[var(--ds-text-muted)]">
              Loading roster...
            </div>
          ) : executives.length === 0 ? (
            <div className="p-6 text-center text-[13px] text-[var(--ds-text-muted)]">
              No executive or representative assignments recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-[var(--ds-border-hairline)] max-h-[340px] overflow-y-auto">
              {executives.map((exec) => (
                <div
                  key={exec.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[13px]"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-[var(--ds-text-primary)]">
                      {exec.full_name}{" "}
                      <span className="font-normal text-[var(--ds-text-muted)]">
                        · {exec.position_title}
                      </span>
                    </div>
                    <div className="text-[12px] text-[var(--ds-text-muted)] break-words">
                      {exec.office_name} · {exec.email}
                      {exec.assigned_university ? ` · Campus: ${exec.assigned_university}` : ""}
                    </div>
                    {exec.committees && exec.committees.length > 0 ? (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {exec.committees.map((c) => (
                          <span
                            key={c}
                            className="px-2 py-0.5 rounded-full bg-[var(--ds-bg-secondary)] text-[11px] text-[var(--ds-text-secondary)]"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                        exec.is_active
                          ? "bg-[#d0f4d8] text-[#0f6220]"
                          : "bg-[#f2f7f4] text-[#78736f]"
                      }`}
                    >
                      {exec.is_active ? "Active" : "Paused"}
                    </span>
                    {isGenSec ? (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(exec)}
                          aria-label={`Edit ${exec.full_name}`}
                          title="Edit assignment & committees"
                          className="w-8 h-8 rounded-full inline-flex items-center justify-center border-0 bg-transparent text-[var(--ds-text-muted)] hover:bg-[var(--ds-bg-secondary)] cursor-pointer"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleActive(exec)}
                          className={getButtonClasses({
                            variant: "outline",
                            size: "sm",
                            className: "px-2.5",
                          })}
                          style={{ borderRadius: "var(--ds-btn-radius)" }}
                        >
                          {exec.is_active ? "Pause" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRemoveExecutive(exec)}
                          aria-label={`Remove ${exec.full_name}`}
                          title="Remove from team"
                          className="w-8 h-8 rounded-full inline-flex items-center justify-center border-0 bg-transparent text-[#b01601] hover:bg-[#fdd3cd]/40 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
