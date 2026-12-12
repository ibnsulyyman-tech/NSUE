"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { getButtonClasses, useToast } from "@/components/ui";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { PresidencyWorkspace } from "@/components/workspace/PresidencyWorkspace";
import { ExecutiveOfficeWorkspace } from "@/components/workspace/ExecutiveOfficeWorkspace";
import { CleanDocumentView } from "@/components/workspace/CleanDocumentView";
import type { OfficeWorkspaceRole } from "@/lib/workspace/executive-repository";
import {
  deleteBlockFromSupabase,
  loadPageContent,
  saveBlockToSupabase,
  type LoadedPageContent,
} from "@/lib/workspace/content-repository";
import type { BlockRecord } from "@/lib/workspace/phase4-types";

const OFFICE_ROLE_BY_TITLE: Record<string, OfficeWorkspaceRole> = {
  "General Secretary Dashboard": "general_secretary",
  "Office of the General Secretary": "general_secretary",
  "Office of the Education Secretary": "education",
  "Office of the Public Relations Officer (PRO)": "pro",
  "Office of the Financial Secretary": "finance",
  "Finance and Budget": "finance",
  "Office of the International Affairs Secretary": "international",
  "Office of the Women Affairs Secretary": "women_affairs",
  "Student Enquiries and Support": "student_support",
  "Office of the Social Secretary": "social",
  "Office of the Sports Secretary": "sports",
};

export default function WorkspacePageCanvas() {
  const params = useParams<{ pageId: string }>();
  const pageId = params?.pageId ?? "";
  const {
    activePages,
    currentExecutive,
    officeDirectory,
    loading: workspaceLoading,
    getPageById,
    updatePage,
    duplicatePage,
    moveToTrash,
    createPage,
    recordVisit,
  } = useWorkspace();

  const { showToast } = useToast();
  const page = getPageById(pageId);
  const lockedOffice = !page
    ? officeDirectory.find((o) => o.id === pageId && !o.hasAccess)
    : undefined;

  const [loadingContent, setLoadingContent] = useState(true);
  const [content, setContent] = useState<LoadedPageContent>({
    blocks: [],
    hostedDatabases: [],
    hostedRowsByDbId: {},
    linkedDatabases: {},
    linkedRowsByDbId: {},
    relationTargetsByDbId: {},
    relationLinksByKey: {},
  });

  const isPresidencySurface = Boolean(
    page &&
      (page.title === "President Dashboard" ||
        page.title === "Office of the Presidency")
  );
  const matchedOfficeRole = page ? OFFICE_ROLE_BY_TITLE[page.title] : undefined;

  const refreshContent = useCallback(() => {
    if (!pageId || isPresidencySurface || matchedOfficeRole) return;
    setLoadingContent(true);
    void loadPageContent(pageId)
      .then(setContent)
      .finally(() => setLoadingContent(false));
  }, [pageId, isPresidencySurface, matchedOfficeRole]);

  useEffect(() => {
    if (!page?.id) return;
    void recordVisit(page.id);
    refreshContent();
  }, [page?.id, recordVisit, refreshContent]);

  const childPages = useMemo(
    () =>
      activePages.filter(
        (p) => p.parentId === pageId && !p.isDatabaseRecord
      ),
    [activePages, pageId]
  );

  if (workspaceLoading) {
    return (
      <div
        data-design-system="notion-neue"
        className="min-h-screen bg-[var(--ds-bg-canvas)] px-5 py-12"
      >
        <div className="mx-auto max-w-[860px] space-y-6">
          <div className="h-10 w-64 rounded-lg bg-[var(--ds-bg-secondary)] animate-pulse" />
          <div className="h-56 rounded-[16px] bg-[var(--ds-bg-secondary)]/60 animate-pulse" />
        </div>
      </div>
    );
  }

  if (lockedOffice) {
    return (
      <div
        data-design-system="notion-neue"
        className="min-h-screen bg-[var(--ds-bg-canvas)] text-[var(--ds-text-primary)] flex items-center justify-center px-5"
        style={{ fontFamily: "var(--ds-font-body)" }}
      >
        <div className="max-w-[520px] text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[var(--ds-bg-secondary)] text-[var(--ds-text-muted)] flex items-center justify-center mx-auto">
            <Lock size={22} />
          </div>
          <h1
            className="m-0 text-[26px] font-medium tracking-[-0.02em]"
            style={{ fontFamily: "var(--ds-font-display)" }}
          >
            {lockedOffice.title}
          </h1>
          <p className="m-0 text-[15px] leading-[23px] text-[var(--ds-text-muted)]">
            This office space is private to the students assigned to this office
            and union leadership.
          </p>
          <div className="pt-2">
            <Link
              href="/workspace"
              className={getButtonClasses({ variant: "primary", size: "md" })}
              style={{ borderRadius: "var(--ds-btn-radius)" }}
            >
              <ArrowLeft size={15} />
              <span>Return to Workspace</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!page) {
    return (
      <div
        data-design-system="notion-neue"
        className="min-h-screen bg-[var(--ds-bg-canvas)] text-[var(--ds-text-primary)] flex items-center justify-center px-5"
        style={{ fontFamily: "var(--ds-font-body)" }}
      >
        <div className="max-w-[520px] text-center space-y-4">
          <h1
            className="m-0 text-[26px] font-medium tracking-[-0.02em]"
            style={{ fontFamily: "var(--ds-font-display)" }}
          >
            Page not found
          </h1>
          <p className="m-0 text-[15px] text-[var(--ds-text-muted)]">
            This page may have been deleted or you might not have access to it.
          </p>
          <div className="pt-2">
            <Link
              href="/workspace"
              className={getButtonClasses({ variant: "primary", size: "md" })}
              style={{ borderRadius: "var(--ds-btn-radius)" }}
            >
              <ArrowLeft size={15} />
              <span>Return to Workspace</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isPresidencySurface) {
    const presidencyOfficeId =
      page.title === "Office of the Presidency"
        ? page.id
        : (activePages.find((p) => p.title === "Office of the Presidency")?.id ??
          page.id);
    return (
      <PresidencyWorkspace
        workspaceId={page.workspaceId}
        pageTitle={page.title}
        officePageId={presidencyOfficeId}
        executiveName={currentExecutive?.fullName || "President"}
        initialTab={
          page.title === "President Dashboard" ? "approvals" : "decisions"
        }
      />
    );
  }

  if (matchedOfficeRole) {
    return (
      <ExecutiveOfficeWorkspace
        workspaceId={page.workspaceId}
        pageTitle={page.title}
        roleKey={matchedOfficeRole}
        executiveName={
          currentExecutive?.fullName ||
          currentExecutive?.positionTitle ||
          "Executive"
        }
        isGeneralSecretary={currentExecutive?.role === "general_secretary"}
        initialTab={
          page.title === "General Secretary Dashboard" ? "tasks" : undefined
        }
      />
    );
  }

  const handleSaveBlock = async (blk: BlockRecord) => {
    setContent((prev) => {
      const exists = prev.blocks.some((b) => b.id === blk.id);
      const nextBlocks = exists
        ? prev.blocks.map((b) => (b.id === blk.id ? blk : b))
        : [...prev.blocks, blk];
      nextBlocks.sort((a, b) =>
        a.position < b.position ? -1 : a.position > b.position ? 1 : 0
      );
      return {
        ...prev,
        blocks: nextBlocks,
      };
    });
    try {
      await saveBlockToSupabase(blk);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save section");
    }
  };

  const handleDeleteBlock = async (blkId: string) => {
    setContent((prev) => ({
      ...prev,
      blocks: prev.blocks.filter((b) => b.id !== blkId),
    }));
    try {
      await deleteBlockFromSupabase(blkId);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not remove item");
    }
  };

  return (
    <CleanDocumentView
      page={page}
      childPages={childPages}
      content={content}
      loadingContent={loadingContent}
      onUpdatePage={(patch) => updatePage(page.id, patch)}
      onDuplicatePage={() => duplicatePage(page.id)}
      onMoveToTrash={() => moveToTrash(page.id, page.id)}
      onCreateSubpage={async () => {
        await createPage({
          title: "Untitled page",
          parentId: page.id,
          section: page.section,
          icon: "file-text",
        });
      }}
      onSaveBlock={handleSaveBlock}
      onDeleteBlock={handleDeleteBlock}
    />
  );
}
