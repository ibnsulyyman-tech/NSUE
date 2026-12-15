"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Calendar,
  Gavel,
  Lock,
  LogOut,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
  User,
  Wallet,
} from "lucide-react";
import { Avatar, PageIcon, getButtonClasses } from "@/components/ui";
import { NotificationBadge } from "@/components/workspace/NotificationBadge";
import { SettingsMembersModal } from "@/components/workspace/SettingsMembersModal";
import { ExecutiveCreateModals } from "@/components/workspace/ExecutiveCreateModals";
import {
  loadGeneralDashboardData,
  readField,
  type ExecutiveDataBundle,
} from "@/lib/workspace/executive-repository";
import {
  isActiveProjectRow,
  isOpenTaskRow,
  isPendingDecisionRow,
  isTaskAssignedToOffice,
  isUpcomingMeetingRow,
} from "@/lib/workspace/notification-counts";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import type { PageRecord } from "@/lib/workspace/types";

type MainViewTab = "overview" | "pages" | "offices";
type PageFilterTab = "all" | "shared" | "private" | "favorites" | "trash";

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function getStatusPillClass(val: string): string {
  const s = val.toLowerCase();
  if (
    s.includes("complete") ||
    s.includes("done") ||
    s.includes("approved") ||
    s.includes("active")
  ) {
    return "bg-[#d0f4d8] text-[#0f6220]";
  }
  if (
    s.includes("progress") ||
    s.includes("waiting") ||
    s.includes("pending") ||
    s.includes("medium")
  ) {
    return "bg-[#ffe4af] text-[#a16c00]";
  }
  if (s.includes("urgent") || s.includes("high") || s.includes("blocked")) {
    return "bg-[#fdd3cd] text-[#b01601]";
  }
  return "bg-[#f2f7f4] text-[#78736f]";
}

function DashboardSkeleton() {
  return (
    <div
      data-design-system="notion-neue"
      className="min-h-screen bg-[var(--ds-bg-canvas)] text-[var(--ds-text-primary)]"
    >
      <header className="h-[64px] border-b border-[var(--ds-border-hairline)]">
        <div className="mx-auto max-w-[1252px] h-full px-5 xl:px-8 flex items-center justify-between">
          <div className="h-6 w-48 rounded-full bg-[var(--ds-bg-secondary)] animate-pulse" />
          <div className="h-9 w-36 rounded-full bg-[var(--ds-bg-secondary)] animate-pulse" />
        </div>
      </header>
      <main className="mx-auto max-w-[1252px] px-5 xl:px-8 py-10 space-y-8">
        <div className="space-y-3">
          <div className="h-10 w-80 rounded-lg bg-[var(--ds-bg-secondary)] animate-pulse" />
          <div className="h-5 w-64 rounded-lg bg-[var(--ds-bg-secondary)] animate-pulse" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-secondary)]/50 animate-pulse"
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export default function GeneralUnionDashboardPage() {
  const {
    workspaces,
    activeWorkspace,
    activePages,
    trashedPages,
    favoritePages,
    currentExecutive,
    officeDirectory,
    loading,
    error,
    switchWorkspace,
    createPage,
    updatePage,
    restoreFromTrash,
    signOut,
  } = useWorkspace();

  const [mainTab, setMainTab] = useState<MainViewTab>("overview");
  const [pageTab, setPageTab] = useState<PageFilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [teamOpen, setTeamOpen] = useState(false);
  const [meetingModalOpen, setMeetingModalOpen] = useState(false);
  const [taskOfficeOnly, setTaskOfficeOnly] = useState(false);
  const [loadingUnionData, setLoadingUnionData] = useState(true);

  const [unionData, setUnionData] = useState<ExecutiveDataBundle>({
    schemasByTitle: {},
    rowsByDbTitle: {},
    relationNamesByKey: {},
    financeSummary: [],
    pledgesSummary: { count: 0, totalEgp: 0, pendingCount: 0 },
  });

  const loadUnionData = useCallback(async () => {
    if (!activeWorkspace?.id) return;
    setLoadingUnionData(true);
    try {
      const data = await loadGeneralDashboardData(activeWorkspace.id);
      setUnionData(data);
    } finally {
      setLoadingUnionData(false);
    }
  }, [activeWorkspace?.id]);

  useEffect(() => {
    void loadUnionData();
  }, [loadUnionData]);

  const visiblePages = useMemo(
    () => activePages.filter((p) => !p.isDatabaseRecord),
    [activePages]
  );

  const officePage = useMemo(
    () =>
      currentExecutive?.officePageId
        ? visiblePages.find((p) => p.id === currentExecutive.officePageId)
        : undefined,
    [currentExecutive?.officePageId, visiblePages]
  );

  const hqPage = useMemo(
    () =>
      visiblePages.find(
        (p) => p.title === "NSUE — Digital Administration Headquarters"
      ),
    [visiblePages]
  );

  const oversightPage = useMemo(() => {
    if (!currentExecutive) return undefined;
    const targetTitle =
      currentExecutive.role === "general_secretary"
        ? "General Secretary Dashboard"
        : currentExecutive.role === "president"
          ? "President Dashboard"
          : null;
    if (!targetTitle) return undefined;
    return visiblePages.find((p) => p.title === targetTitle);
  }, [currentExecutive, visiblePages]);

  // Union-wide shared operational data
  const allTasks = useMemo(
    () => unionData.rowsByDbTitle["Executive Task Register"] ?? [],
    [unionData.rowsByDbTitle]
  );
  const allOngoingTasks = useMemo(
    () => allTasks.filter(isOpenTaskRow),
    [allTasks]
  );
  const myOfficeOngoingTasks = useMemo(
    () =>
      allOngoingTasks.filter((t) =>
        isTaskAssignedToOffice(t, currentExecutive?.officeName)
      ),
    [allOngoingTasks, currentExecutive?.officeName]
  );
  const ongoingTasks = useMemo(
    () => (taskOfficeOnly && currentExecutive?.officeName ? myOfficeOngoingTasks : allOngoingTasks),
    [allOngoingTasks, myOfficeOngoingTasks, taskOfficeOnly, currentExecutive?.officeName]
  );

  const upcomingMeetings = useMemo(
    () => unionData.rowsByDbTitle["Meetings and Minutes"] ?? [],
    [unionData.rowsByDbTitle]
  );
  const openScheduledMeetings = useMemo(
    () => upcomingMeetings.filter(isUpcomingMeetingRow),
    [upcomingMeetings]
  );

  const upcomingEvents = useMemo(
    () => unionData.rowsByDbTitle["Projects, Programmes and Events"] ?? [],
    [unionData.rowsByDbTitle]
  );
  const activeEvents = useMemo(
    () => upcomingEvents.filter(isActiveProjectRow),
    [upcomingEvents]
  );

  const approvedDecisions = useMemo(
    () =>
      (unionData.rowsByDbTitle["Decisions and Resolutions Register"] ?? []).filter(
        (d) => readField(d, "Approval Status") === "Approved"
      ),
    [unionData.rowsByDbTitle]
  );

  const myOfficeAttentionCount = useMemo(() => {
    if (!currentExecutive) return 0;
    if (currentExecutive.role === "president") {
      const pendingDec = (
        unionData.rowsByDbTitle["Decisions and Resolutions Register"] ?? []
      ).filter(isPendingDecisionRow).length;
      const pendingTasks = allTasks.filter(
        (t) => readField(t, "Approval Status") === "Awaiting Approval"
      ).length;
      const pendingMedia = (
        unionData.rowsByDbTitle["Media, Announcements and Communications"] ?? []
      ).filter((m) => readField(m, "Approval Status") === "Awaiting Approval").length;
      return pendingDec + pendingTasks + pendingMedia + myOfficeOngoingTasks.length;
    }
    if (currentExecutive.role === "general_secretary") {
      return allOngoingTasks.length;
    }
    return myOfficeOngoingTasks.length;
  }, [currentExecutive, unionData.rowsByDbTitle, allTasks, allOngoingTasks.length, myOfficeOngoingTasks.length]);

  const financeTotals = useMemo(
    () =>
      unionData.financeSummary.reduce(
        (acc, r) => ({
          income: acc.income + r.totalIncome,
          spent: acc.spent + r.totalSpent,
        }),
        { income: 0, spent: 0 }
      ),
    [unionData.financeSummary]
  );

  const unionBalance = financeTotals.income - financeTotals.spent;

  const filteredPages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let pool: PageRecord[];
    if (pageTab === "trash") {
      pool = trashedPages.filter((p) => !p.isDatabaseRecord);
    } else if (pageTab === "shared") {
      pool = visiblePages.filter((p) => p.section === "shared");
    } else if (pageTab === "private") {
      pool = visiblePages.filter((p) => p.section === "private");
    } else if (pageTab === "favorites") {
      pool = favoritePages.filter((p) => !p.isDatabaseRecord);
    } else {
      pool = visiblePages;
    }

    const sorted = [...pool].sort((a, b) =>
      (b.lastVisitedAt ?? b.updatedAt).localeCompare(
        a.lastVisitedAt ?? a.updatedAt
      )
    );

    if (!q) return sorted;
    return sorted.filter((p) => p.title.toLowerCase().includes(q));
  }, [pageTab, searchQuery, visiblePages, trashedPages, favoritePages]);

  const handleCreatePage = async (section: "private" | "shared" = "private") => {
    if (creating) return;
    setCreating(true);
    try {
      await createPage({
        title: "Untitled page",
        section,
        icon: "file-text",
      });
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  const displayName =
    currentExecutive?.fullName || currentExecutive?.email || "Executive Member";

  return (
    <div
      data-design-system="notion-neue"
      className="min-h-screen flex flex-col bg-[var(--ds-bg-canvas)] text-[var(--ds-text-primary)] selection:bg-[#d0f4d8] selection:text-[#006837]"
      style={{ fontFamily: "var(--ds-font-body)" }}
    >
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 w-full h-[64px] bg-[var(--ds-bg-canvas)] border-b border-[var(--ds-border-hairline)]">
        <div className="mx-auto max-w-[1252px] h-full px-4 sm:px-6 xl:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-2 no-underline text-inherit shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008751]"
              aria-label="NSUE Public Website"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/website/nsue-logo.png"
                alt="NSUE"
                width={32}
                height={32}
                className="w-[32px] h-[32px] object-contain shrink-0"
              />
            </Link>
            <span
              className="text-[15px] font-medium tracking-[-0.01em] text-[var(--ds-text-primary)] truncate"
              style={{ fontFamily: "var(--ds-font-display)" }}
            >
              NSUE General Dashboard
            </span>
          </div>

          <div className="flex items-center gap-2">
            {officePage ? (
              <Link
                href={`/workspace/${officePage.id}`}
                className={getButtonClasses({
                  variant: "primary",
                  size: "md",
                  className: "relative px-3.5 sm:px-4",
                })}
                style={{ borderRadius: "var(--ds-btn-radius)" }}
              >
                <PageIcon name={officePage.icon} size={15} />
                <span>Open My Office</span>
                <NotificationBadge
                  count={loadingUnionData ? 0 : myOfficeAttentionCount}
                  label={`${myOfficeAttentionCount} items waiting in your office`}
                />
              </Link>
            ) : null}

            <button
              type="button"
              onClick={() => setMeetingModalOpen(true)}
              className={getButtonClasses({
                variant: "secondary",
                size: "md",
                className: "hidden sm:inline-flex px-3.5",
              })}
              style={{ borderRadius: "var(--ds-btn-radius)" }}
            >
              <Calendar size={15} />
              <span>Schedule meeting</span>
            </button>

            <div className="hidden md:flex items-center gap-2 pl-2 border-l border-[var(--ds-border-hairline)]">
              <Avatar name={displayName} size={28} />
              <div className="leading-tight max-w-[140px]">
                <div className="text-[13px] font-medium text-[var(--ds-text-primary)] truncate">
                  {displayName}
                </div>
                {currentExecutive?.positionTitle ? (
                  <div className="text-[11px] text-[var(--ds-text-muted)] truncate">
                    {currentExecutive.positionTitle}
                  </div>
                ) : null}
              </div>
            </div>

            <button
              type="button"
              onClick={() => void signOut()}
              aria-label="Sign out"
              title="Sign out"
              className={getButtonClasses({
                variant: "ghost",
                size: "md",
                className:
                  "px-2.5 text-[var(--ds-text-muted)] hover:text-[var(--ds-text-primary)]",
              })}
              style={{ borderRadius: "var(--ds-btn-radius)" }}
            >
              <LogOut size={16} strokeWidth={1.75} />
              <span className="hidden lg:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full">
        <div className="mx-auto max-w-[1252px] px-4 sm:px-6 xl:px-8 pt-8 pb-20 space-y-8">
          {error ? (
            <div
              role="alert"
              className="px-4 py-3 rounded-[12px] border border-[#b01601]/20 bg-[#fdd3cd]/40 text-[#b01601] text-[14px]"
            >
              {error}
            </div>
          ) : null}

          {/* Greeting & Primary Executive Actions */}
          <section className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-1.5 max-w-[68ch]">
              <h1
                className="m-0 text-[32px] sm:text-[40px] font-medium leading-[1.12] tracking-[-0.025em] text-[var(--ds-text-primary)]"
                style={{ fontFamily: "var(--ds-font-display)" }}
              >
                {getGreeting()}
                {currentExecutive?.fullName
                  ? `, ${currentExecutive.fullName}`
                  : ""}
              </h1>
              <p className="m-0 text-[15px] leading-[23px] text-[var(--ds-text-muted)]">
                {currentExecutive
                  ? `${currentExecutive.positionTitle} · ${currentExecutive.officeName}`
                  : "See everything happening across NSUE before stepping into your office."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {oversightPage ? (
                <Link
                  href={`/workspace/${oversightPage.id}`}
                  className={getButtonClasses({
                    variant: "secondary",
                    size: "md",
                  })}
                  style={{ borderRadius: "var(--ds-btn-radius)" }}
                >
                  <PageIcon name={oversightPage.icon} size={15} />
                  <span>{oversightPage.title}</span>
                </Link>
              ) : null}

              {currentExecutive?.role === "general_secretary" ? (
                <button
                  type="button"
                  onClick={() => setTeamOpen(true)}
                  className={getButtonClasses({
                    variant: "outline",
                    size: "md",
                  })}
                  style={{ borderRadius: "var(--ds-btn-radius)" }}
                >
                  <Settings size={15} />
                  <span>Manage team</span>
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => void handleCreatePage("private")}
                disabled={creating}
                className={getButtonClasses({
                  variant: "outline",
                  size: "md",
                })}
                style={{ borderRadius: "var(--ds-btn-radius)" }}
              >
                <Plus size={15} />
                <span>{creating ? "Creating..." : "New page"}</span>
              </button>
            </div>
          </section>

          {/* Main Dashboard Navigation Tabs */}
          <nav
            aria-label="Dashboard sections"
            className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-2.5 border-b border-[var(--ds-border-hairline)] pb-4"
          >
            {(
              [
                {
                  id: "overview",
                  label: "General Union Overview",
                  badge:
                    allOngoingTasks.length +
                    openScheduledMeetings.length +
                    activeEvents.length,
                },
                {
                  id: "offices",
                  label: `Union Offices (${officeDirectory.length})`,
                  badge: 0,
                },
                {
                  id: "pages",
                  label: `Shared & Personal Pages (${visiblePages.length})`,
                  badge: 0,
                },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setMainTab(t.id)}
                className={`relative h-[36px] px-4 rounded-full text-[13px] font-medium cursor-pointer border transition-colors ${
                  mainTab === t.id
                    ? "bg-[var(--ds-btn-primary-bg)] text-[var(--ds-btn-primary-fg)] border-transparent"
                    : "bg-[var(--ds-bg-canvas)] text-[var(--ds-text-primary)] border-[var(--ds-border-hairline)] hover:bg-[var(--ds-bg-secondary)]"
                }`}
              >
                {t.label}
                <NotificationBadge count={loadingUnionData ? 0 : t.badge} />
              </button>
            ))}
            {(currentExecutive?.role === "general_secretary" ||
              currentExecutive?.role === "president" ||
              currentExecutive?.positionTitle === "General Secretary" ||
              currentExecutive?.positionTitle === "President") && (
              <Link
                href="/workspace/letters"
                className="relative h-[36px] px-4 rounded-full text-[13px] font-medium inline-flex items-center border bg-[var(--ds-bg-canvas)] text-[var(--ds-text-primary)] border-[var(--ds-border-hairline)] hover:bg-[var(--ds-bg-secondary)] transition-colors"
              >
                Official Correspondence
              </Link>
            )}
          </nav>

          {/* TAB 1: GENERAL UNION OVERVIEW (What every member sees first!) */}
          {mainTab === "overview" ? (
            <div className="space-y-8">
              {/* 4-Card Live Union Snapshot */}
              <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-4 sm:p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-secondary)]">
                  <div className="text-[13px] font-medium text-[var(--ds-text-muted)]">
                    Union Balance
                  </div>
                  <div
                    className="mt-2 text-[24px] sm:text-[30px] font-medium leading-none tabular-nums text-[var(--ds-text-primary)]"
                    style={{ fontFamily: "var(--ds-font-display)" }}
                  >
                    {loadingUnionData
                      ? "—"
                      : `EGP ${unionBalance.toLocaleString()}`}
                  </div>
                  <div className="mt-1.5 text-[12px] text-[var(--ds-text-active)] tabular-nums">
                    In: {financeTotals.income.toLocaleString()} · Out:{" "}
                    {financeTotals.spent.toLocaleString()}
                  </div>
                </div>

                <div className="relative p-4 sm:p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)]">
                  <NotificationBadge
                    count={loadingUnionData ? 0 : allOngoingTasks.length}
                    label={`${allOngoingTasks.length} ongoing tasks`}
                  />
                  <div className="text-[13px] font-medium text-[var(--ds-text-muted)]">
                    Ongoing Tasks
                  </div>
                  <div
                    className="mt-2 text-[24px] sm:text-[30px] font-medium leading-none tabular-nums text-[var(--ds-text-primary)]"
                    style={{ fontFamily: "var(--ds-font-display)" }}
                  >
                    {loadingUnionData ? "—" : allOngoingTasks.length}
                  </div>
                  <div className="mt-1.5 text-[12px] text-[var(--ds-text-muted)]">
                    Active across union offices
                  </div>
                </div>

                <div className="relative p-4 sm:p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)]">
                  <NotificationBadge
                    count={loadingUnionData ? 0 : openScheduledMeetings.length}
                    label={`${openScheduledMeetings.length} upcoming meetings`}
                  />
                  <div className="text-[13px] font-medium text-[var(--ds-text-muted)]">
                    Meetings Scheduled
                  </div>
                  <div
                    className="mt-2 text-[24px] sm:text-[30px] font-medium leading-none tabular-nums text-[var(--ds-text-primary)]"
                    style={{ fontFamily: "var(--ds-font-display)" }}
                  >
                    {loadingUnionData ? "—" : openScheduledMeetings.length}
                  </div>
                  <div className="mt-1.5 text-[12px] text-[var(--ds-text-muted)]">
                    Shared union calendar
                  </div>
                </div>

                <div className="relative p-4 sm:p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)]">
                  <NotificationBadge
                    count={loadingUnionData ? 0 : activeEvents.length}
                    label={`${activeEvents.length} events in preparation`}
                  />
                  <div className="text-[13px] font-medium text-[var(--ds-text-muted)]">
                    Events &amp; Preparations
                  </div>
                  <div
                    className="mt-2 text-[24px] sm:text-[30px] font-medium leading-none tabular-nums text-[var(--ds-text-primary)]"
                    style={{ fontFamily: "var(--ds-font-display)" }}
                  >
                    {loadingUnionData ? "—" : activeEvents.length}
                  </div>
                  <div className="mt-1.5 text-[12px] text-[var(--ds-text-muted)]">
                    Upcoming union programmes
                  </div>
                </div>
              </section>

              {/* Main 2-Column Bento Body */}
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-8 items-start">
                {/* Left Column: Ongoing Tasks + Events & Preparations */}
                <div className="space-y-8 min-w-0">
                  {/* Ongoing Tasks Across All Offices */}
                  <section className="rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2
                            className="m-0 text-[20px] font-medium"
                            style={{ fontFamily: "var(--ds-font-display)" }}
                          >
                            Ongoing Union Tasks
                          </h2>
                          <NotificationBadge
                            placement="inline"
                            count={loadingUnionData ? 0 : allOngoingTasks.length}
                          />
                        </div>
                        <p className="m-0 mt-0.5 text-[13px] text-[var(--ds-text-muted)]">
                          Current work in progress across the Executive Council.
                        </p>
                      </div>
                      {currentExecutive ? (
                        <div className="inline-flex rounded-full border border-[var(--ds-border-hairline)] p-0.5 bg-[var(--ds-bg-secondary)]/50 self-start">
                          <button
                            type="button"
                            onClick={() => setTaskOfficeOnly(false)}
                            className={`h-[28px] px-3 rounded-full text-[12px] font-medium border-0 cursor-pointer transition-colors ${
                              !taskOfficeOnly
                                ? "bg-[var(--ds-bg-canvas)] text-[var(--ds-text-primary)]"
                                : "bg-transparent text-[var(--ds-text-muted)]"
                            }`}
                          >
                            All offices
                          </button>
                          <button
                            type="button"
                            onClick={() => setTaskOfficeOnly(true)}
                            className={`relative inline-flex items-center gap-1.5 h-[28px] px-3 rounded-full text-[12px] font-medium border-0 cursor-pointer transition-colors ${
                              taskOfficeOnly
                                ? "bg-[var(--ds-bg-canvas)] text-[var(--ds-text-primary)]"
                                : "bg-transparent text-[var(--ds-text-muted)]"
                            }`}
                          >
                            <span>My office</span>
                            <NotificationBadge
                              placement="inline"
                              count={
                                loadingUnionData ? 0 : myOfficeOngoingTasks.length
                              }
                            />
                          </button>
                        </div>
                      ) : null}
                    </div>

                    {loadingUnionData ? (
                      <div className="space-y-2.5">
                        {[1, 2, 3].map((i) => (
                          <div
                            key={i}
                            className="h-14 rounded-[12px] bg-[var(--ds-bg-secondary)]/50 animate-pulse"
                          />
                        ))}
                      </div>
                    ) : ongoingTasks.length === 0 ? (
                      <div className="py-6 text-[13px] text-[var(--ds-text-muted)]">
                        No ongoing tasks right now.
                        {officePage ? (
                          <>
                            {" "}
                            <Link
                              href={`/workspace/${officePage.id}`}
                              className="text-[var(--ds-text-active)] font-medium no-underline hover:underline"
                            >
                              Go to your office
                            </Link>{" "}
                            to view completed work.
                          </>
                        ) : null}
                      </div>
                    ) : (
                      <ul className="m-0 p-0 list-none divide-y divide-[var(--ds-border-hairline)]">
                        {ongoingTasks.slice(0, 8).map((t) => {
                          const owner =
                            unionData.relationNamesByKey[
                              `${t.id}:Responsible Executive`
                            ]?.join(", ") ?? "";
                          const status = readField(t, "Status") || "In Progress";
                          const priority = readField(t, "Priority") || "Medium";
                          const due = readField(t, "Due Date");
                          return (
                            <li
                              key={t.id}
                              className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="text-[14px] font-medium text-[var(--ds-text-primary)]">
                                  {readField(t, "Task Title") || "Untitled Task"}
                                </div>
                                <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--ds-text-muted)]">
                                  <span>
                                    {readField(t, "Department / Office") ||
                                      "Union"}
                                  </span>
                                  {owner ? (
                                    <span className="inline-flex items-center gap-1">
                                      · <User size={11} /> {owner}
                                    </span>
                                  ) : null}
                                  {due ? (
                                    <span className="tabular-nums">
                                      · Due {due}
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${getStatusPillClass(
                                    priority
                                  )}`}
                                >
                                  {priority}
                                </span>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${getStatusPillClass(
                                    status
                                  )}`}
                                >
                                  {status}
                                </span>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </section>

                  {/* Upcoming Events & Preparations */}
                  <section className="rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] p-5 space-y-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2
                          className="m-0 text-[20px] font-medium"
                          style={{ fontFamily: "var(--ds-font-display)" }}
                        >
                          Upcoming Events &amp; Preparations
                        </h2>
                        <NotificationBadge
                          placement="inline"
                          count={loadingUnionData ? 0 : activeEvents.length}
                        />
                      </div>
                      <p className="m-0 mt-0.5 text-[13px] text-[var(--ds-text-muted)]">
                        Union programmes, seminars, sports cups, and ongoing
                        preparations.
                      </p>
                    </div>

                    {loadingUnionData ? (
                      <div className="h-24 rounded-[12px] bg-[var(--ds-bg-secondary)]/50 animate-pulse" />
                    ) : upcomingEvents.length === 0 ? (
                      <div className="py-5 text-[13px] text-[var(--ds-text-muted)]">
                        No upcoming programmes or events added yet.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {upcomingEvents.slice(0, 6).map((ev) => (
                          <div
                            key={ev.id}
                            className="p-4 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-secondary)]/40 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="font-medium text-[var(--ds-text-active)]">
                                {readField(ev, "Project Category") || "Event"}
                              </span>
                              <span className="text-[var(--ds-text-muted)] tabular-nums">
                                {readField(ev, "Start Date") || "Date TBD"}
                              </span>
                            </div>
                            <div className="text-[14px] font-medium text-[var(--ds-text-primary)]">
                              {readField(ev, "Project / Event Name") ||
                                "Union Programme"}
                            </div>
                            {readField(ev, "Description") ? (
                              <p className="m-0 text-[12px] text-[var(--ds-text-muted)] line-clamp-2">
                                {readField(ev, "Description")}
                              </p>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>

                {/* Right Column: Meetings + Union Funds + Decisions */}
                <aside className="space-y-6">
                  {/* Upcoming Meetings */}
                  <div className="rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] p-5">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <h2
                          className="m-0 text-[18px] font-medium"
                          style={{ fontFamily: "var(--ds-font-display)" }}
                        >
                          Upcoming meetings
                        </h2>
                        <NotificationBadge
                          placement="inline"
                          count={
                            loadingUnionData ? 0 : openScheduledMeetings.length
                          }
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setMeetingModalOpen(true)}
                        className={getButtonClasses({
                          variant: "secondary",
                          size: "sm",
                          className: "h-[28px] px-2.5",
                        })}
                        style={{ borderRadius: "var(--ds-btn-radius)" }}
                      >
                        <Plus size={13} />
                        <span>Schedule</span>
                      </button>
                    </div>
                    <p className="m-0 mb-4 text-[13px] text-[var(--ds-text-muted)]">
                      Shared meeting schedule for every executive.
                    </p>

                    {upcomingMeetings.length === 0 ? (
                      <div className="py-3 text-[13px] text-[var(--ds-text-muted)]">
                        No meetings scheduled yet.
                      </div>
                    ) : (
                      <ul className="m-0 p-0 list-none divide-y divide-[var(--ds-border-hairline)]">
                        {upcomingMeetings.slice(0, 5).map((m) => (
                          <li key={m.id} className="py-2.5 first:pt-0 last:pb-0">
                            <div className="flex items-start gap-2.5">
                              <span className="w-7 h-7 rounded-[8px] bg-[var(--ds-bg-secondary)] text-[var(--ds-text-active)] flex items-center justify-center shrink-0 mt-0.5">
                                <Calendar size={14} />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="text-[13px] font-medium text-[var(--ds-text-primary)]">
                                  {readField(m, "Meeting Title") || "Meeting"}
                                </div>
                                <div className="mt-0.5 text-[12px] text-[var(--ds-text-muted)]">
                                  {readField(m, "Meeting Date") || "Date TBD"}
                                  {readField(m, "Start Time")
                                    ? ` · ${readField(m, "Start Time")}`
                                    : ""}
                                  {readField(m, "Location / Meeting Link")
                                    ? ` · ${readField(
                                        m,
                                        "Location / Meeting Link"
                                      )}`
                                    : ""}
                                </div>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Union Funds Summary */}
                  <div className="rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <Wallet
                        size={16}
                        className="text-[var(--ds-text-active)]"
                      />
                      <h2
                        className="m-0 text-[18px] font-medium"
                        style={{ fontFamily: "var(--ds-font-display)" }}
                      >
                        Union funds
                      </h2>
                    </div>

                    {unionData.financeSummary.length === 0 ? (
                      <p className="m-0 text-[13px] text-[var(--ds-text-muted)]">
                        Current balance is EGP{" "}
                        {unionBalance.toLocaleString()}. Transactions recorded by
                        the Financial Secretary appear here for transparency.
                      </p>
                    ) : (
                      <ul className="m-0 p-0 list-none divide-y divide-[var(--ds-border-hairline)] text-[13px]">
                        {unionData.financeSummary.map((row) => (
                          <li
                            key={row.category}
                            className="py-2 flex items-center justify-between gap-2"
                          >
                            <span className="font-medium truncate">
                              {row.category}
                            </span>
                            <span className="tabular-nums text-[var(--ds-text-muted)] shrink-0">
                              EGP{" "}
                              {(
                                row.totalIncome - row.totalSpent
                              ).toLocaleString()}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Recent Council Decisions */}
                  <div className="rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-secondary)]/60 p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Gavel
                          size={16}
                          className="text-[var(--ds-text-active)]"
                        />
                        <h2
                          className="m-0 text-[16px] font-medium"
                          style={{ fontFamily: "var(--ds-font-display)" }}
                        >
                          Approved union decisions
                        </h2>
                      </div>
                      <NotificationBadge
                        placement="inline"
                        count={loadingUnionData ? 0 : approvedDecisions.length}
                      />
                    </div>
                    {approvedDecisions.length === 0 ? (
                      <p className="m-0 text-[13px] text-[var(--ds-text-muted)]">
                        Approved Executive Council resolutions will appear here
                        for every officer to follow.
                      </p>
                    ) : (
                      <ul className="m-0 p-0 list-none divide-y divide-[var(--ds-border-hairline)] text-[13px]">
                        {approvedDecisions.slice(0, 4).map((d) => (
                          <li key={d.id} className="py-2 first:pt-0 last:pb-0">
                            <div className="font-medium text-[var(--ds-text-primary)]">
                              {readField(d, "Decision Title")}
                            </div>
                            {readField(d, "Date") ? (
                              <div className="text-[11px] text-[var(--ds-text-muted)] mt-0.5">
                                {readField(d, "Date")}
                              </div>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </aside>
              </div>
            </div>
          ) : mainTab === "offices" ? (
            /* TAB 2: UNION OFFICES & ASSIGNED SPACES */
            <div className="space-y-8">
              {(officePage || oversightPage || hqPage) ? (
                <section>
                  <h2
                    className="m-0 mb-4 text-[20px] font-medium"
                    style={{ fontFamily: "var(--ds-font-display)" }}
                  >
                    Your quick links
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {officePage ? (
                      <Link
                        href={`/workspace/${officePage.id}`}
                        className="group flex flex-col justify-between gap-3 p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] hover:bg-[var(--ds-bg-secondary)] transition-colors no-underline text-inherit"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="w-10 h-10 rounded-[12px] bg-[var(--ds-bg-secondary)] text-[var(--ds-text-active)] flex items-center justify-center">
                            <PageIcon name={officePage.icon} size={20} />
                          </span>
                          <ArrowUpRight
                            size={16}
                            className="text-[var(--ds-text-muted)] group-hover:text-[var(--ds-text-active)]"
                          />
                        </div>
                        <div>
                          <div className="text-[12px] font-medium text-[var(--ds-text-active)]">
                            Your Office
                          </div>
                          <div className="text-[15px] font-medium mt-0.5">
                            {officePage.title}
                          </div>
                        </div>
                      </Link>
                    ) : null}

                    {oversightPage ? (
                      <Link
                        href={`/workspace/${oversightPage.id}`}
                        className="group flex flex-col justify-between gap-3 p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] hover:bg-[var(--ds-bg-secondary)] transition-colors no-underline text-inherit"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="w-10 h-10 rounded-[12px] bg-[var(--ds-bg-secondary)] text-[var(--ds-text-active)] flex items-center justify-center">
                            <PageIcon name={oversightPage.icon} size={20} />
                          </span>
                          <ArrowUpRight
                            size={16}
                            className="text-[var(--ds-text-muted)] group-hover:text-[var(--ds-text-active)]"
                          />
                        </div>
                        <div>
                          <div className="text-[12px] font-medium text-[var(--ds-text-active)]">
                            Union Oversight
                          </div>
                          <div className="text-[15px] font-medium mt-0.5">
                            {oversightPage.title}
                          </div>
                        </div>
                      </Link>
                    ) : null}

                    {hqPage ? (
                      <Link
                        href={`/workspace/${hqPage.id}`}
                        className="group flex flex-col justify-between gap-3 p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] hover:bg-[var(--ds-bg-secondary)] transition-colors no-underline text-inherit"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="w-10 h-10 rounded-[12px] bg-[var(--ds-bg-secondary)] text-[var(--ds-text-active)] flex items-center justify-center">
                            <PageIcon name={hqPage.icon} size={20} />
                          </span>
                          <ArrowUpRight
                            size={16}
                            className="text-[var(--ds-text-muted)] group-hover:text-[var(--ds-text-active)]"
                          />
                        </div>
                        <div>
                          <div className="text-[12px] font-medium text-[var(--ds-text-active)]">
                            NSUE Main Hub
                          </div>
                          <div className="text-[15px] font-medium mt-0.5">
                            {hqPage.title}
                          </div>
                        </div>
                      </Link>
                    ) : null}
                  </div>
                </section>
              ) : null}

              <section>
                <h2
                  className="m-0 mb-2 text-[20px] font-medium"
                  style={{ fontFamily: "var(--ds-font-display)" }}
                >
                  All 9 Union Offices
                </h2>
                <p className="m-0 mb-4 text-[14px] text-[var(--ds-text-muted)]">
                  Your office is open to you. Other offices stay private.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {officeDirectory.map((office) =>
                    office.hasAccess ? (
                      <Link
                        key={office.id}
                        href={`/workspace/${office.id}`}
                        className="p-4 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] hover:bg-[var(--ds-bg-secondary)] transition-colors no-underline text-inherit flex items-start justify-between gap-3"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-[10px] bg-[var(--ds-bg-secondary)] text-[var(--ds-text-active)] flex items-center justify-center shrink-0">
                            <PageIcon name={office.icon} size={18} />
                          </span>
                          <span className="text-[14px] font-medium leading-[20px] break-words">
                            {office.title}
                          </span>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#d0f4d8] text-[#0f6220] shrink-0">
                          Open
                        </span>
                      </Link>
                    ) : (
                      <div
                        key={office.id}
                        className="p-4 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] opacity-75 flex items-start justify-between gap-3"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-[10px] bg-[var(--ds-bg-secondary)] text-[var(--ds-text-muted)] flex items-center justify-center shrink-0">
                            <PageIcon name={office.icon} size={18} />
                          </span>
                          <span className="text-[14px] leading-[20px] text-[var(--ds-text-muted)] break-words">
                            {office.title}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[var(--ds-bg-secondary)] text-[var(--ds-text-muted)] shrink-0">
                          <Lock size={11} />
                          <span>Private</span>
                        </span>
                      </div>
                    )
                  )}
                </div>
              </section>
            </div>
          ) : (
            /* TAB 3: SHARED & PERSONAL PAGES */
            <section aria-labelledby="documents-heading" className="min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <h2
                  id="documents-heading"
                  className="m-0 text-[22px] font-medium leading-[28px] tracking-[-0.015em] text-[var(--ds-text-primary)]"
                  style={{ fontFamily: "var(--ds-font-display)" }}
                >
                  Pages
                </h2>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative w-full sm:w-[240px]">
                    <Search
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ds-text-muted)] pointer-events-none"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Find a page..."
                      aria-label="Find a page"
                      className="w-full h-[38px] pl-9 pr-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[14px] text-[var(--ds-text-primary)] placeholder:text-[var(--ds-text-muted)] focus:outline-none focus:border-[#008751]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCreatePage("private")}
                    disabled={creating}
                    className={getButtonClasses({
                      variant: "primary",
                      size: "md",
                    })}
                    style={{ borderRadius: "var(--ds-btn-radius)" }}
                  >
                    <Plus size={15} />
                    <span>New page</span>
                  </button>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Filter pages"
                className="flex flex-wrap items-center gap-1.5 mb-4"
              >
                {(
                  [
                    { id: "all", label: "All", count: visiblePages.length },
                    {
                      id: "shared",
                      label: "Shared",
                      count: visiblePages.filter((p) => p.section === "shared")
                        .length,
                    },
                    {
                      id: "private",
                      label: "Private",
                      count: visiblePages.filter((p) => p.section === "private")
                        .length,
                    },
                    {
                      id: "favorites",
                      label: "Starred",
                      count: favoritePages.filter((p) => !p.isDatabaseRecord)
                        .length,
                    },
                    {
                      id: "trash",
                      label: "Trash",
                      count: trashedPages.filter((p) => !p.isDatabaseRecord)
                        .length,
                    },
                  ] as const
                ).map((item) => {
                  const active = pageTab === item.id;
                  return (
                    <button
                      key={item.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setPageTab(item.id)}
                      className={`inline-flex items-center gap-1.5 h-[32px] px-3.5 rounded-full text-[13px] font-medium cursor-pointer transition-colors duration-150 border ${
                        active
                          ? "bg-[var(--ds-btn-secondary-bg)] text-[var(--ds-text-active)] border-[#008751]/25"
                          : "bg-transparent text-[var(--ds-text-muted)] border-transparent hover:bg-[var(--ds-bg-hover)] hover:text-[var(--ds-text-primary)]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="tabular-nums text-[12px] opacity-80">
                        {item.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] overflow-hidden">
                {filteredPages.length === 0 ? (
                  <div className="px-6 py-12 text-center space-y-3">
                    <p className="m-0 text-[15px] font-medium text-[var(--ds-text-primary)]">
                      {searchQuery.trim()
                        ? `No pages match "${searchQuery.trim()}"`
                        : pageTab === "trash"
                          ? "Trash is empty"
                          : "No pages here yet"}
                    </p>
                    <p className="m-0 text-[14px] text-[var(--ds-text-muted)]">
                      {searchQuery.trim()
                        ? "Try a different word or clear your search."
                        : "Create a new page to write notes, meeting plans, or updates."}
                    </p>
                    <div className="pt-2 flex items-center justify-center gap-2">
                      {searchQuery.trim() ? (
                        <button
                          type="button"
                          onClick={() => setSearchQuery("")}
                          className={getButtonClasses({
                            variant: "secondary",
                            size: "md",
                          })}
                          style={{ borderRadius: "var(--ds-btn-radius)" }}
                        >
                          Clear search
                        </button>
                      ) : pageTab !== "trash" ? (
                        <button
                          type="button"
                          onClick={() =>
                            void handleCreatePage(
                              pageTab === "shared" ? "shared" : "private"
                            )
                          }
                          className={getButtonClasses({
                            variant: "primary",
                            size: "md",
                          })}
                          style={{ borderRadius: "var(--ds-btn-radius)" }}
                        >
                          <Plus size={15} />
                          <span>New page</span>
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="hidden md:block">
                      <table className="w-full table-fixed border-collapse text-left">
                        <thead>
                          <tr className="border-b border-[var(--ds-border-hairline)] bg-[var(--ds-bg-secondary)]/60 text-[12px] font-medium text-[var(--ds-text-muted)]">
                            <th className="py-3 px-4 font-medium w-[44%]">
                              Page
                            </th>
                            <th className="py-3 px-3 font-medium w-[18%]">
                              Who can see it
                            </th>
                            <th className="py-3 px-3 font-medium w-[18%]">
                              Updated
                            </th>
                            <th className="py-3 px-4 text-right font-medium w-[20%]">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--ds-border-hairline)] text-[14px]">
                          {filteredPages.map((page) => (
                            <tr
                              key={page.id}
                              className="hover:bg-[var(--ds-bg-secondary)]/50 transition-colors"
                            >
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3 min-w-0">
                                  <span className="w-8 h-8 rounded-[10px] bg-[var(--ds-bg-secondary)] text-[var(--ds-text-active)] flex items-center justify-center shrink-0">
                                    <PageIcon
                                      name={page.icon}
                                      size={16}
                                      strokeWidth={1.75}
                                    />
                                  </span>
                                  {pageTab === "trash" ? (
                                    <span className="font-medium text-[var(--ds-text-muted)] truncate">
                                      {page.title || "Untitled"}
                                    </span>
                                  ) : (
                                    <Link
                                      href={`/workspace/${page.id}`}
                                      className="font-medium text-[var(--ds-text-primary)] hover:text-[var(--ds-text-active)] truncate no-underline"
                                    >
                                      {page.title || "Untitled"}
                                    </Link>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-medium ${
                                    page.section === "shared"
                                      ? "bg-[#d0f4d8] text-[#0f6220]"
                                      : "bg-[#f2f7f4] text-[#78736f]"
                                  }`}
                                >
                                  {page.section === "shared"
                                    ? "Shared"
                                    : "Private"}
                                </span>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap text-[13px] text-[var(--ds-text-muted)] tabular-nums">
                                {formatRelativeDate(
                                  page.lastVisitedAt ?? page.updatedAt
                                )}
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                {pageTab === "trash" ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void restoreFromTrash(page.id)
                                    }
                                    className={getButtonClasses({
                                      variant: "secondary",
                                      size: "sm",
                                      className: "px-3",
                                    })}
                                    style={{
                                      borderRadius: "var(--ds-btn-radius)",
                                    }}
                                  >
                                    Restore
                                  </button>
                                ) : (
                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void updatePage(page.id, {
                                          isFavorite: !page.isFavorite,
                                        })
                                      }
                                      aria-label={
                                        page.isFavorite
                                          ? "Remove from starred"
                                          : "Add to starred"
                                      }
                                      className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[var(--ds-text-muted)] hover:bg-[var(--ds-bg-hover)] hover:text-[var(--ds-text-active)] cursor-pointer border-0 bg-transparent transition-colors"
                                    >
                                      <Star
                                        size={15}
                                        className={
                                          page.isFavorite
                                            ? "fill-[#008751] text-[#008751]"
                                            : ""
                                        }
                                      />
                                    </button>
                                    <Link
                                      href={`/workspace/${page.id}`}
                                      className={getButtonClasses({
                                        variant: "ghost",
                                        size: "sm",
                                        className: "px-3",
                                      })}
                                      style={{
                                        borderRadius: "var(--ds-btn-radius)",
                                      }}
                                    >
                                      Open
                                    </Link>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="md:hidden divide-y divide-[var(--ds-border-hairline)]">
                      {filteredPages.map((page) => (
                        <div key={page.id} className="p-4 space-y-2.5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-8 h-8 rounded-[10px] bg-[var(--ds-bg-secondary)] text-[var(--ds-text-active)] flex items-center justify-center shrink-0">
                                <PageIcon
                                  name={page.icon}
                                  size={16}
                                  strokeWidth={1.75}
                                />
                              </span>
                              {pageTab === "trash" ? (
                                <span className="text-[14px] font-medium text-[var(--ds-text-muted)]">
                                  {page.title || "Untitled"}
                                </span>
                              ) : (
                                <Link
                                  href={`/workspace/${page.id}`}
                                  className="text-[14px] font-medium text-[var(--ds-text-primary)] no-underline hover:text-[var(--ds-text-active)]"
                                >
                                  {page.title || "Untitled"}
                                </Link>
                              )}
                            </div>
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium shrink-0 ${
                                page.section === "shared"
                                  ? "bg-[#d0f4d8] text-[#0f6220]"
                                  : "bg-[#f2f7f4] text-[#78736f]"
                              }`}
                            >
                              {page.section === "shared" ? "Shared" : "Private"}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--ds-text-muted)]">
                            <span className="tabular-nums">
                              Updated{" "}
                              {formatRelativeDate(
                                page.lastVisitedAt ?? page.updatedAt
                              )}
                            </span>
                            {pageTab === "trash" ? (
                              <button
                                type="button"
                                onClick={() => void restoreFromTrash(page.id)}
                                className={getButtonClasses({
                                  variant: "secondary",
                                  size: "sm",
                                  className: "px-3",
                                })}
                                style={{
                                  borderRadius: "var(--ds-btn-radius)",
                                }}
                              >
                                Restore
                              </button>
                            ) : (
                              <Link
                                href={`/workspace/${page.id}`}
                                className={getButtonClasses({
                                  variant: "secondary",
                                  size: "sm",
                                  className: "px-3",
                                })}
                                style={{
                                  borderRadius: "var(--ds-btn-radius)",
                                }}
                              >
                                Open
                              </Link>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {trashedPages.length > 0 && pageTab !== "trash" ? (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setPageTab("trash")}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--ds-text-active)] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                  >
                    <Trash2 size={14} />
                    <span>
                      View {trashedPages.length} item
                      {trashedPages.length === 1 ? "" : "s"} in Trash
                    </span>
                  </button>
                </div>
              ) : null}
            </section>
          )}
        </div>
      </main>

      <SettingsMembersModal
        open={teamOpen}
        onClose={() => setTeamOpen(false)}
      />

      {activeWorkspace?.id ? (
        <ExecutiveCreateModals
          kind={meetingModalOpen ? "meeting" : null}
          workspaceId={activeWorkspace.id}
          schemasByTitle={unionData.schemasByTitle}
          defaultOfficeLabel={currentExecutive?.positionTitle || "Executive"}
          defaultCategory="Administration"
          onClose={() => setMeetingModalOpen(false)}
          onCreated={() => void loadUnionData()}
        />
      ) : null}
    </div>
  );
}
