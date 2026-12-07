"use client";

import React, { useState } from "react";
import { Globe, Lock, ShieldCheck } from "lucide-react";
import { Modal, getButtonClasses, useToast } from "@/components/ui";
import { useWorkspace } from "./WorkspaceProvider";
import type { PageRecord } from "@/lib/workspace/types";

export function SharePageModal({
  open,
  page,
  onClose,
}: {
  open: boolean;
  page?: PageRecord;
  onClose: () => void;
}) {
  const { updatePage, currentExecutive } = useWorkspace();
  const { showToast } = useToast();
  const [updating, setUpdating] = useState(false);

  if (!page) return null;

  const isShared = page.section === "shared";

  const handleSetSection = async (next: "shared" | "private") => {
    if (updating || page.section === next) return;
    setUpdating(true);
    try {
      await updatePage(page.id, { section: next });
      showToast(
        next === "shared"
          ? "Moved to Shared (NSUE HQ)"
          : "Moved to your Private space"
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Page link copied");
    } catch {
      showToast("Copy the URL from your browser address bar");
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Share & access" maxWidth="480px">
      <div className="space-y-5">
        <div className="p-3.5 rounded-[12px] bg-[var(--ds-bg-secondary)] border border-[var(--ds-border-hairline)] flex items-start gap-3">
          <ShieldCheck
            size={18}
            className="text-[var(--ds-text-active)] shrink-0 mt-0.5"
          />
          <div className="text-[13px] leading-[19px] text-[var(--ds-text-muted)]">
            <strong className="font-medium text-[var(--ds-text-primary)]">
              Who can see this page:
            </strong>{" "}
            Office pages stay private to their office. Regular pages can be kept
            private to you or shared with all executives.
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-[13px] font-medium text-[var(--ds-text-primary)]">
            Sharing
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={updating}
              onClick={() => void handleSetSection("private")}
              className={`p-3.5 rounded-[12px] border text-left cursor-pointer transition-colors ${
                !isShared
                  ? "bg-[var(--ds-btn-secondary-bg)] border-[#008751]/40"
                  : "bg-[var(--ds-bg-canvas)] border-[var(--ds-border-hairline)] hover:bg-[var(--ds-bg-secondary)]"
              }`}
            >
              <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--ds-text-primary)]">
                <Lock size={14} className="text-[var(--ds-text-active)]" />
                <span>Just me</span>
              </div>
              <div className="text-[12px] text-[var(--ds-text-muted)] mt-1">
                Only visible to you.
              </div>
            </button>

            <button
              type="button"
              disabled={updating}
              onClick={() => void handleSetSection("shared")}
              className={`p-3.5 rounded-[12px] border text-left cursor-pointer transition-colors ${
                isShared
                  ? "bg-[var(--ds-btn-secondary-bg)] border-[#008751]/40"
                  : "bg-[var(--ds-bg-canvas)] border-[var(--ds-border-hairline)] hover:bg-[var(--ds-bg-secondary)]"
              }`}
            >
              <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--ds-text-primary)]">
                <Globe size={14} className="text-[var(--ds-text-active)]" />
                <span>All executives</span>
              </div>
              <div className="text-[12px] text-[var(--ds-text-muted)] mt-1">
                Shared with everyone on the union team.
              </div>
            </button>
          </div>
        </div>

        {currentExecutive ? (
          <div className="text-[12px] text-[var(--ds-text-muted)]">
            Signed in as{" "}
            <span className="font-medium text-[var(--ds-text-primary)]">
              {currentExecutive.fullName}
            </span>{" "}
            ({currentExecutive.positionTitle})
          </div>
        ) : null}

        <div className="pt-2 flex items-center justify-between gap-2 border-t border-[var(--ds-border-hairline)]">
          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className={getButtonClasses({ variant: "outline", size: "md" })}
            style={{ borderRadius: "var(--ds-btn-radius)" }}
          >
            Copy page link
          </button>
          <button
            type="button"
            onClick={onClose}
            className={getButtonClasses({ variant: "primary", size: "md" })}
            style={{ borderRadius: "var(--ds-btn-radius)" }}
          >
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}
