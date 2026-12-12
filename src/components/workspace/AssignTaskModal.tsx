"use client";

import React, { useEffect, useState } from "react";
import { ClipboardCheck } from "lucide-react";
import { Modal, getButtonClasses, useToast } from "@/components/ui";
import {
  assignExecutiveTaskInSupabase,
  loadExecutiveDirectoryOptions,
} from "@/lib/workspace/content-repository";
import { NSUE_COMMITTEES } from "@/lib/workspace/nsue-offices";

const TASK_DEPARTMENT_OPTIONS = [
  "Office of the Presidency",
  "General Secretariat",
  "Education",
  "Finance",
  "International Affairs",
  "Women Affairs",
  "Social",
  "Public Relations",
  "Sports",
  "Executive Council",
] as const;

export function AssignTaskModal({
  open,
  workspaceId,
  assignedByName,
  initialTitle,
  initialNotes,
  onClose,
  onAssigned,
}: {
  open: boolean;
  workspaceId: string;
  assignedByName: string;
  initialTitle?: string;
  initialNotes?: string;
  onClose: () => void;
  onAssigned: () => void;
}) {
  const { showToast } = useToast();
  const [executives, setExecutives] = useState<
    Array<{ recordId: string; name: string; position: string; office: string }>
  >([]);
  const [title, setTitle] = useState("");
  const [departmentOffice, setDepartmentOffice] = useState<string>(
    TASK_DEPARTMENT_OPTIONS[0]
  );
  const [executiveRecordId, setExecutiveRecordId] = useState("");
  const [committee, setCommittee] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialTitle !== undefined) setTitle(initialTitle);
    if (initialNotes !== undefined) setNotes(initialNotes);
  }, [open, initialTitle, initialNotes]);

  useEffect(() => {
    if (!open || !workspaceId) return;
    void loadExecutiveDirectoryOptions(workspaceId).then((opts) => {
      setExecutives(opts);
      if (opts[0] && !executiveRecordId) {
        setExecutiveRecordId(opts[0].recordId);
      }
    });
  }, [open, workspaceId, executiveRecordId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    try {
      await assignExecutiveTaskInSupabase({
        workspaceId,
        title: title.trim(),
        departmentOffice,
        executiveRecordId,
        priority,
        dueDate,
        assignedBy: assignedByName,
        notes,
        committees: committee ? [committee] : undefined,
      });

      void fetch("/api/notifications/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId,
          title: `New Task Assigned (${priority})`,
          message: `${title.trim()}${dueDate ? ` — Due ${dueDate}` : ""} (Assigned by ${assignedByName}).`,
          officeName: departmentOffice,
          url: "/workspace",
        }),
      }).catch(() => {});

      showToast("Task assigned to Executive Task Register");
      setTitle("");
      setNotes("");
      setCommittee("");
      onAssigned();
      onClose();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to assign task"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Assign executive task" maxWidth="540px">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
            Task title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Submit Alexandria campus student census"
            className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[14px]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
              Office
            </label>
            <select
              value={departmentOffice}
              onChange={(e) => setDepartmentOffice(e.target.value)}
              className="w-full h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
            >
              {TASK_DEPARTMENT_OPTIONS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
              Assign to
            </label>
            <select
              value={executiveRecordId}
              onChange={(e) => setExecutiveRecordId(e.target.value)}
              className="w-full h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
            >
              <option value="">Select executive...</option>
              {executives.map((ex) => (
                <option key={ex.recordId} value={ex.recordId}>
                  {ex.name} {ex.position ? `(${ex.position})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
              Shared Committee (optional)
            </label>
            <select
              value={committee}
              onChange={(e) => setCommittee(e.target.value)}
              className="w-full h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
            >
              <option value="">None (Office-only task)</option>
              {NSUE_COMMITTEES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
            >
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
              Due date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
            Notes (optional)
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any helpful details or instructions..."
            className="w-full p-3 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px] resize-none"
          />
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className={getButtonClasses({ variant: "ghost", size: "md" })}
            style={{ borderRadius: "var(--ds-btn-radius)" }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className={getButtonClasses({ variant: "primary", size: "md" })}
            style={{ borderRadius: "var(--ds-btn-radius)" }}
          >
            <ClipboardCheck size={15} />
            <span>{submitting ? "Assigning..." : "Assign task"}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
