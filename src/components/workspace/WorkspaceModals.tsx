"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, RotateCcw, Search, Trash2 } from "lucide-react";
import { Modal, PageIcon, getButtonClasses } from "@/components/ui";
import { saveBlockToSupabase } from "@/lib/workspace/content-repository";
import { useWorkspace } from "./WorkspaceProvider";

export function CommandSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { activePages, officeDirectory } = useWorkspace();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pages = activePages.filter((p) => !p.isDatabaseRecord);
    if (!q) return pages.slice(0, 10);
    return pages
      .filter((p) => p.title.toLowerCase().includes(q))
      .slice(0, 15);
  }, [activePages, query]);

  const officeMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return officeDirectory.filter(
      (o) => o.hasAccess && o.title.toLowerCase().includes(q)
    );
  }, [officeDirectory, query]);

  const openPage = (id: string) => {
    onClose();
    setQuery("");
    router.push(`/workspace/${id}`);
  };

  return (
    <Modal open={open} onClose={onClose} title="Search workspace" maxWidth="560px">
      <div className="space-y-4">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ds-text-muted)] pointer-events-none"
          />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages or offices..."
            className="w-full h-[42px] pl-10 pr-4 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[15px] text-[var(--ds-text-primary)] focus:outline-none focus:border-[#008751]"
          />
        </div>

        <div className="max-h-[340px] overflow-y-auto divide-y divide-[var(--ds-border-hairline)]">
          {results.length === 0 && officeMatches.length === 0 ? (
            <div className="py-8 text-center text-[14px] text-[var(--ds-text-muted)]">
              No matching pages found.
            </div>
          ) : (
            results.map((page) => (
              <button
                key={page.id}
                type="button"
                onClick={() => openPage(page.id)}
                className="w-full py-2.5 px-2 flex items-center justify-between gap-3 text-left border-0 bg-transparent hover:bg-[var(--ds-bg-secondary)] rounded-[10px] cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-[8px] bg-[var(--ds-bg-secondary)] text-[var(--ds-text-active)] flex items-center justify-center shrink-0">
                    <PageIcon name={page.icon} size={14} />
                  </span>
                  <span className="text-[14px] font-medium text-[var(--ds-text-primary)] truncate">
                    {page.title || "Untitled"}
                  </span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--ds-bg-secondary)] text-[var(--ds-text-muted)] shrink-0">
                  {page.section === "shared" ? "Shared" : "Private"}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
}

const DOC_TEMPLATES = [
  {
    id: "blank",
    title: "Blank page",
    description: "Start fresh for notes, plans, or announcements.",
    icon: "file-text",
  },
  {
    id: "minutes",
    title: "Meeting Notes",
    description: "Who attended, what was discussed, and next steps.",
    icon: "clipboard-list",
  },
  {
    id: "report",
    title: "Weekly Update",
    description: "What your office worked on and what students need.",
    icon: "bar-chart-3",
  },
  {
    id: "brief",
    title: "Event Plan",
    description: "Goals, schedule, budget, and who is helping.",
    icon: "pin",
  },
] as const;

const TEMPLATE_STARTER_BLOCKS: Record<
  string,
  Array<{ type: "heading_2" | "bulleted_list" | "to_do" | "text"; text: string }>
> = {
  minutes: [
    { type: "heading_2", text: "Attendees" },
    { type: "bulleted_list", text: "Chair: " },
    { type: "heading_2", text: "Discussion & Decisions" },
    { type: "text", text: "" },
    { type: "heading_2", text: "Action Items" },
    { type: "to_do", text: "Follow up on assigned tasks" },
  ],
  report: [
    { type: "heading_2", text: "What we completed this week" },
    { type: "bulleted_list", text: "" },
    { type: "heading_2", text: "Student issues & support" },
    { type: "text", text: "" },
    { type: "heading_2", text: "Next week priorities" },
    { type: "to_do", text: "" },
  ],
  brief: [
    { type: "heading_2", text: "Event goal & target students" },
    { type: "text", text: "" },
    { type: "heading_2", text: "Schedule & venue" },
    { type: "text", text: "" },
    { type: "heading_2", text: "Checklist" },
    { type: "to_do", text: "Confirm venue and date" },
  ],
};

export function NewDocumentModal({
  open,
  defaultSection = "private",
  parentId = null,
  onClose,
}: {
  open: boolean;
  defaultSection?: "private" | "shared";
  parentId?: string | null;
  onClose: () => void;
}) {
  const { createPage } = useWorkspace();
  const [title, setTitle] = useState("");
  const [section, setSection] = useState<"private" | "shared">(defaultSection);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("blank");
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const tpl = DOC_TEMPLATES.find((t) => t.id === selectedTemplate);
      const finalTitle =
        title.trim() ||
        (tpl && tpl.id !== "blank" ? tpl.title : "Untitled document");
      const created = await createPage({
        title: finalTitle,
        section,
        parentId,
        icon: tpl?.icon ?? "file-text",
      });
      const starter = TEMPLATE_STARTER_BLOCKS[selectedTemplate];
      if (created && starter) {
        await Promise.all(
          starter.map((blk, idx) =>
            saveBlockToSupabase({
              id: crypto.randomUUID(),
              workspaceId: created.workspaceId,
              pageId: created.id,
              parentBlockId: null,
              type: blk.type,
              position: `a${idx}`,
              content: {
                runs: [{ text: blk.text }],
                checked: blk.type === "to_do" ? false : undefined,
              },
              format: {},
              version: 1,
              deletedAt: null,
            })
          )
        );
      }
      setTitle("");
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Create a new page" maxWidth="520px">
      <form onSubmit={handleCreate} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="new-doc-title"
            className="block text-[13px] font-medium text-[var(--ds-text-primary)]"
          >
            Page title
          </label>
          <input
            id="new-doc-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Freshers Welcome Plan"
            className="w-full h-[40px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[14px] text-[var(--ds-text-primary)] focus:outline-none focus:border-[#008751]"
          />
        </div>

        <div className="space-y-1.5">
          <div className="text-[13px] font-medium text-[var(--ds-text-primary)]">
            Who can see it
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                {
                  id: "private",
                  label: "Just me (Private)",
                  hint: "Only you can see this",
                },
                {
                  id: "shared",
                  label: "All executives",
                  hint: "Shared with the union team",
                },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSection(opt.id)}
                className={`p-3 rounded-[12px] border text-left cursor-pointer transition-colors ${
                  section === opt.id
                    ? "bg-[var(--ds-btn-secondary-bg)] border-[#008751]/40 text-[var(--ds-text-active)]"
                    : "bg-[var(--ds-bg-canvas)] border-[var(--ds-border-hairline)] text-[var(--ds-text-primary)] hover:bg-[var(--ds-bg-secondary)]"
                }`}
              >
                <div className="text-[13px] font-medium">{opt.label}</div>
                <div className="text-[12px] text-[var(--ds-text-muted)] mt-0.5">
                  {opt.hint}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-[13px] font-medium text-[var(--ds-text-primary)]">
            Pick a template
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DOC_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedTemplate(tpl.id)}
                className={`p-3 rounded-[12px] border text-left cursor-pointer transition-colors flex items-start gap-2.5 ${
                  selectedTemplate === tpl.id
                    ? "bg-[var(--ds-btn-secondary-bg)] border-[#008751]/40"
                    : "bg-[var(--ds-bg-canvas)] border-[var(--ds-border-hairline)] hover:bg-[var(--ds-bg-secondary)]"
                }`}
              >
                <PageIcon
                  name={tpl.icon}
                  size={16}
                  className="shrink-0 mt-0.5 text-[var(--ds-text-active)]"
                />
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-[var(--ds-text-primary)]">
                    {tpl.title}
                  </div>
                  <div className="text-[11px] leading-[15px] text-[var(--ds-text-muted)] mt-0.5">
                    {tpl.description}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 flex items-center justify-end gap-2">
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
            <FileText size={15} />
            <span>{submitting ? "Creating..." : "Create page"}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function TrashModal({
  open,
  activePageId,
  onClose,
}: {
  open: boolean;
  activePageId?: string;
  onClose: () => void;
}) {
  const { trashedPages, restoreFromTrash, permanentlyDelete } = useWorkspace();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  return (
    <Modal open={open} onClose={onClose} title="Trash" maxWidth="540px">
      <div className="space-y-3">
        {trashedPages.length === 0 ? (
          <div className="py-10 text-center text-[14px] text-[var(--ds-text-muted)]">
            Trash is empty. Deleted pages remain here until permanently removed.
          </div>
        ) : (
          <ul className="m-0 p-0 list-none divide-y divide-[var(--ds-border-hairline)] max-h-[360px] overflow-y-auto">
            {trashedPages.map((p) => (
              <li
                key={p.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <PageIcon
                    name={p.icon}
                    size={16}
                    className="text-[var(--ds-text-muted)] shrink-0"
                  />
                  <span className="text-[14px] font-medium truncate">
                    {p.title || "Untitled"}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void restoreFromTrash(p.id)}
                    className={getButtonClasses({
                      variant: "secondary",
                      size: "sm",
                      className: "px-3",
                    })}
                    style={{ borderRadius: "var(--ds-btn-radius)" }}
                  >
                    <RotateCcw size={13} />
                    <span>Restore</span>
                  </button>
                  {confirmId === p.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        void permanentlyDelete(p.id, activePageId);
                        setConfirmId(null);
                      }}
                      className="h-[28px] px-3 rounded-full text-[12px] font-medium bg-[#b01601] text-white border-0 cursor-pointer"
                    >
                      Confirm delete
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmId(p.id)}
                      aria-label={`Permanently delete ${p.title}`}
                      className="w-8 h-8 rounded-full inline-flex items-center justify-center border-0 bg-transparent text-[#b01601] hover:bg-[#fdd3cd]/40 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
