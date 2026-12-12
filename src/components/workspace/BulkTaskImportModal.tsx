"use client";

import React, { useState } from "react";
import { Upload } from "lucide-react";
import { Modal, getButtonClasses, useToast } from "@/components/ui";

const SAMPLE_LINES = `Launch Online ID Card Portal | Education | Identity Card Committee | High | 2026-12-20
Verify Inherited Secretariat Debt | Finance | | High | 2026-12-18
Publish Weekly Academic Bulletin | Education | Media and Content Production Committee | Medium | 2026-12-22`;

export function BulkTaskImportModal({
  open,
  onClose,
  workspaceId,
  onImported,
}: {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  onImported: () => void;
}) {
  const { showToast } = useToast();
  const [rawText, setRawText] = useState("");
  const [importing, setImporting] = useState(false);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText.trim() || importing) return;
    setImporting(true);
    try {
      let tasks: Array<Record<string, string>> = [];
      const trimmed = rawText.trim();

      if (trimmed.startsWith("[")) {
        tasks = JSON.parse(trimmed);
      } else {
        tasks = trimmed
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const parts = line.split("|").map((p) => p.trim());
            return {
              title: parts[0] || "",
              office: parts[1] || "",
              committee: parts[2] || "",
              priority: parts[3] || "Medium",
              dueDate: parts[4] || "",
            };
          })
          .filter((t) => t.title.length > 0);
      }

      if (tasks.length === 0) {
        showToast("No valid tasks found to import.");
        setImporting(false);
        return;
      }

      const res = await fetch("/api/admin/tasks/bulk-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId, tasks }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Import failed");

      showToast(`Imported ${json.imported} task(s) into Executive Task Register.`);
      setRawText("");
      onImported();
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Bulk import failed");
    } finally {
      setImporting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Bulk Import Approved Tasks">
      <form onSubmit={handleImport} className="space-y-4">
        <p className="text-[13px] text-[var(--ds-text-secondary)]">
          Paste one task per line using{" "}
          <code className="px-1 py-0.5 rounded bg-[var(--ds-bg-subtle)] text-[12px]">
            Title | Office | Committee | Priority | YYYY-MM-DD
          </code>{" "}
          or a JSON array. Up to 150 items per batch.
        </p>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setRawText(SAMPLE_LINES)}
            className="text-[12px] text-[var(--ds-text-link)] hover:underline cursor-pointer"
          >
            Load sample format
          </button>
        </div>

        <textarea
          rows={8}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder={SAMPLE_LINES}
          className="w-full rounded-[6px] border border-[var(--ds-border-default)] bg-[var(--ds-bg-surface)] px-3 py-2 text-[13px] font-mono text-[var(--ds-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ds-accent)]"
        />

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className={getButtonClasses({ variant: "secondary", size: "sm" })}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={importing || !rawText.trim()}
            className={getButtonClasses({ variant: "primary", size: "sm" })}
          >
            <Upload className="w-3.5 h-3.5" />
            {importing ? "Importing..." : "Import tasks"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
