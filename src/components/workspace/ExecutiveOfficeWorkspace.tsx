"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ClipboardCheck,
  Plus,
  Search,
  Settings,
  Trash2,
  User,
} from "lucide-react";
import { Modal, getButtonClasses, useToast } from "@/components/ui";
import { NotificationBadge } from "@/components/workspace/NotificationBadge";
import {
  loadExecutiveWorkspaceData,
  readField,
  setRecordFields,
  softDeleteTypedRecord,
  type ExecutiveDataBundle,
  type OfficeWorkspaceRole,
} from "@/lib/workspace/executive-repository";
import {
  isActiveProjectRow,
  isOpenSupportCaseRow,
  isOpenTaskRow,
  isPendingCaptureRow,
  isPendingDecisionRow,
  isPendingHandoverRow,
  isPendingMediaForProRow,
  isPendingReportRow,
  isPendingTransactionRow,
  isUpcomingMeetingRow,
} from "@/lib/workspace/notification-counts";
import { AssignTaskModal } from "./AssignTaskModal";
import { SettingsMembersModal } from "./SettingsMembersModal";
import { ProPublishingStudio } from "./ProPublishingStudio";
import { DonationPledgesPanel } from "./DonationPledgesPanel";
import {
  ExecutiveCreateModals,
  type CreateModalKind,
} from "./ExecutiveCreateModals";
import type { DatabaseRowRecord } from "@/lib/workspace/phase4-types";

interface OfficeMeta {
  title: string;
  subtitle: string;
  deptFilter: string | null;
  reportOfficeLabel: string;
  projectCategory: string;
  tabs: Array<{ id: string; label: string }>;
  primaryCta: { label: string; action: "assign" | CreateModalKind };
}

const OFFICE_META: Record<OfficeWorkspaceRole, OfficeMeta> = {
  general_secretary: {
    title: "General Secretariat & Operations",
    subtitle:
      "Coordinate all 9 union offices, process quick captures, review reports, and manage executive accounts.",
    deptFilter: null,
    reportOfficeLabel: "General Secretary",
    projectCategory: "Administration",
    tabs: [
      { id: "capture", label: "Quick Capture" },
      { id: "tasks", label: "All Union Tasks" },
      { id: "reports", label: "Office Reports" },
      { id: "handover", label: "Handover Register" },
      { id: "meetings", label: "Meetings & Decisions" },
    ],
    primaryCta: { label: "Assign task", action: "assign" },
  },
  education: {
    title: "Education & Academic Affairs",
    subtitle:
      "Track Nigerian student representation across Egyptian universities, academic seminars, and office tasks.",
    deptFilter: "Education",
    reportOfficeLabel: "Education Secretary 1",
    projectCategory: "Education",
    tabs: [
      { id: "universities", label: "Egyptian Universities" },
      { id: "tasks", label: "Tasks" },
      { id: "projects", label: "Programmes & Seminars" },
      { id: "meetings", label: "Meetings" },
      { id: "reports", label: "Reports" },
    ],
    primaryCta: { label: "Add university", action: "university" },
  },
  pro: {
    title: "Public Relations & Communications",
    subtitle:
      "Publish official news, articles, and events to the NSUE website and manage announcements.",
    deptFilter: "Public Relations",
    reportOfficeLabel: "PRO 1",
    projectCategory: "Media",
    tabs: [
      { id: "website", label: "Website Publishing" },
      { id: "media", label: "Media Queue" },
      { id: "tasks", label: "Tasks" },
      { id: "projects", label: "Events & Campaigns" },
      { id: "meetings", label: "Meetings" },
    ],
    primaryCta: { label: "Draft announcement", action: "media" },
  },
  finance: {
    title: "Finance, Budget & Student Support",
    subtitle:
      "Record union income and expenses, monitor category budgets, and follow up on donation pledges.",
    deptFilter: "Finance",
    reportOfficeLabel: "Financial Secretary",
    projectCategory: "Administration",
    tabs: [
      { id: "budget", label: "Budget Summary" },
      { id: "ledger", label: "Transactions" },
      { id: "pledges", label: "Donation Pledges" },
      { id: "tasks", label: "Tasks" },
      { id: "meetings", label: "Meetings" },
      { id: "reports", label: "Reports" },
    ],
    primaryCta: { label: "Record transaction", action: "transaction" },
  },
  international: {
    title: "International & Institutional Relations",
    subtitle:
      "Maintain embassy, university, NGO, and partner contacts and schedule follow-ups.",
    deptFilter: "International Affairs",
    reportOfficeLabel: "International Affairs Secretary",
    projectCategory: "Institutional Engagement",
    tabs: [
      { id: "contacts", label: "Partner Directory" },
      { id: "tasks", label: "Tasks" },
      { id: "meetings", label: "Meetings" },
      { id: "reports", label: "Reports" },
    ],
    primaryCta: { label: "Add contact", action: "contact" },
  },
  women_affairs: {
    title: "Women Affairs & Student Welfare",
    subtitle:
      "Support women students, run welfare programmes, and track confidential student support cases.",
    deptFilter: "Women Affairs",
    reportOfficeLabel: "Women Affairs Secretary",
    projectCategory: "Welfare",
    tabs: [
      { id: "cases", label: "Student Support" },
      { id: "projects", label: "Welfare Programmes" },
      { id: "tasks", label: "Tasks" },
      { id: "meetings", label: "Meetings" },
      { id: "reports", label: "Reports" },
    ],
    primaryCta: { label: "New support case", action: "case" },
  },
  student_support: {
    title: "Student Enquiries & Welfare Support",
    subtitle:
      "Confidential student cases for accommodation, academic guidance, welfare, and consular referrals.",
    deptFilter: null,
    reportOfficeLabel: "Women Affairs Secretary",
    projectCategory: "Welfare",
    tabs: [
      { id: "cases", label: "Support Cases" },
      { id: "contacts", label: "Partner Contacts" },
    ],
    primaryCta: { label: "New support case", action: "case" },
  },
  social: {
    title: "Social & Cultural Affairs",
    subtitle:
      "Plan welcome gatherings, cultural festivals, and community events for students in Egypt.",
    deptFilter: "Social",
    reportOfficeLabel: "Social Secretary",
    projectCategory: "Social",
    tabs: [
      { id: "projects", label: "Social Events" },
      { id: "tasks", label: "Tasks" },
      { id: "meetings", label: "Meetings" },
      { id: "reports", label: "Reports" },
    ],
    primaryCta: { label: "New event", action: "project" },
  },
  sports: {
    title: "Sports & Athletics",
    subtitle:
      "Organize inter-university tournaments, football cups, and campus sports activities.",
    deptFilter: "Sports",
    reportOfficeLabel: "Sports Secretary",
    projectCategory: "Sports",
    tabs: [
      { id: "projects", label: "Tournaments & Events" },
      { id: "tasks", label: "Tasks" },
      { id: "meetings", label: "Meetings" },
      { id: "reports", label: "Reports" },
    ],
    primaryCta: { label: "New tournament", action: "project" },
  },
};

function pillColor(val: string): string {
  const s = val.toLowerCase();
  if (
    s.includes("complete") ||
    s.includes("done") ||
    s.includes("approved") ||
    s.includes("verified") ||
    s.includes("reviewed") ||
    s.includes("resolved") ||
    s.includes("processed") ||
    s.includes("active") ||
    s.includes("income")
  ) {
    return "bg-[#d0f4d8] text-[#0f6220]";
  }
  if (
    s.includes("progress") ||
    s.includes("pending") ||
    s.includes("awaiting") ||
    s.includes("medium") ||
    s.includes("follow")
  ) {
    return "bg-[#ffe4af] text-[#a16c00]";
  }
  if (
    s.includes("urgent") ||
    s.includes("high") ||
    s.includes("blocked") ||
    s.includes("flagged") ||
    s.includes("reject") ||
    s.includes("expenditure")
  ) {
    return "bg-[#fdd3cd] text-[#b01601]";
  }
  if (s.includes("new") || s.includes("draft") || s.includes("received")) {
    return "bg-[#e6f3fe] text-[#005bab]";
  }
  return "bg-[#f2f7f4] text-[#78736f]";
}

function normStatus(raw: string): string {
  const s = raw.trim().toLowerCase();
  if (!s || s === "not started") return "Not Started";
  if (s === "in progress") return "In Progress";
  if (s === "waiting") return "Waiting";
  if (s === "blocked") return "Blocked";
  if (s === "completed" || s === "done") return "Completed";
  return raw;
}

export function ExecutiveOfficeWorkspace({
  workspaceId,
  pageTitle,
  roleKey,
  executiveName,
  isGeneralSecretary,
}: {
  workspaceId: string;
  pageTitle: string;
  roleKey: OfficeWorkspaceRole;
  executiveName: string;
  isGeneralSecretary: boolean;
}) {
  const meta = OFFICE_META[roleKey];
  const { showToast } = useToast();

  const [tab, setTab] = useState(meta.tabs[0].id);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bundle, setBundle] = useState<ExecutiveDataBundle>({
    schemasByTitle: {},
    rowsByDbTitle: {},
    relationNamesByKey: {},
    financeSummary: [],
    pledgesSummary: { count: 0, totalEgp: 0, pendingCount: 0 },
  });

  const [createKind, setCreateKind] = useState<CreateModalKind>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [teamOpen, setTeamOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<{
    kind: string;
    dbTitle: string;
    row: DatabaseRowRecord;
  } | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await loadExecutiveWorkspaceData(
        workspaceId,
        roleKey === "finance"
      );
      setBundle(data);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not load data");
    } finally {
      setLoading(false);
    }
  }, [workspaceId, roleKey, showToast]);

  useEffect(() => {
    setTab(meta.tabs[0].id);
    setSearch("");
  }, [roleKey, meta.tabs]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const relName = useCallback(
    (rowId: string, propName: string) =>
      bundle.relationNamesByKey[`${rowId}:${propName}`]?.join(", ") ?? "",
    [bundle.relationNamesByKey]
  );

  // Scoped datasets (unfiltered by search for accurate badge notifications)
  const allTasks = useMemo(
    () => bundle.rowsByDbTitle["Executive Task Register"] ?? [],
    [bundle.rowsByDbTitle]
  );
  const officeTasks = useMemo(
    () =>
      meta.deptFilter
        ? allTasks.filter((t) => {
            const d = readField(t, "Department / Office");
            return !d || d.toLowerCase().includes(meta.deptFilter!.toLowerCase());
          })
        : allTasks,
    [allTasks, meta.deptFilter]
  );
  const scopedTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return officeTasks;
    return officeTasks.filter((t) =>
      readField(t, "Task Title").toLowerCase().includes(q)
    );
  }, [officeTasks, search]);

  const allReports = useMemo(
    () => bundle.rowsByDbTitle["Executive Activity Reports"] ?? [],
    [bundle.rowsByDbTitle]
  );
  const scopedReports = useMemo(() => {
    if (roleKey === "general_secretary") return allReports;
    return allReports.filter((r) => {
      const off = readField(r, "Office");
      return (
        !off ||
        off.toLowerCase().includes(meta.reportOfficeLabel.split(" ")[0].toLowerCase())
      );
    });
  }, [allReports, roleKey, meta.reportOfficeLabel]);

  const allProjects = useMemo(
    () => bundle.rowsByDbTitle["Projects, Programmes and Events"] ?? [],
    [bundle.rowsByDbTitle]
  );
  const scopedProjects = useMemo(() => {
    if (roleKey === "pro" || roleKey === "general_secretary") return allProjects;
    return allProjects.filter((p) => {
      const cat = readField(p, "Project Category").toLowerCase();
      return !cat || cat.includes(meta.projectCategory.toLowerCase());
    });
  }, [allProjects, roleKey, meta.projectCategory]);

  const captures = useMemo(
    () => bundle.rowsByDbTitle["NSUE — Administrative Quick Capture"] ?? [],
    [bundle.rowsByDbTitle]
  );
  const universities = useMemo(
    () =>
      bundle.rowsByDbTitle[
        "Egyptian Universities and Nigerian Student Representation"
      ] ?? [],
    [bundle.rowsByDbTitle]
  );
  const contacts = useMemo(
    () => bundle.rowsByDbTitle["Institutional Relations and Contacts"] ?? [],
    [bundle.rowsByDbTitle]
  );
  const transactions = useMemo(
    () => bundle.rowsByDbTitle["Finance and Budget Records"] ?? [],
    [bundle.rowsByDbTitle]
  );
  const supportCases = useMemo(
    () => bundle.rowsByDbTitle["Student Enquiries and Support Cases"] ?? [],
    [bundle.rowsByDbTitle]
  );
  const media = useMemo(
    () =>
      bundle.rowsByDbTitle["Media, Announcements and Communications"] ?? [],
    [bundle.rowsByDbTitle]
  );
  const handover = useMemo(
    () => bundle.rowsByDbTitle["Handover Register"] ?? [],
    [bundle.rowsByDbTitle]
  );
  const meetings = useMemo(
    () => bundle.rowsByDbTitle["Meetings and Minutes"] ?? [],
    [bundle.rowsByDbTitle]
  );
  const decisions = useMemo(
    () => bundle.rowsByDbTitle["Decisions and Resolutions Register"] ?? [],
    [bundle.rowsByDbTitle]
  );

  const tabBadgeCounts = useMemo<Record<string, number>>(
    () => ({
      capture: captures.filter(isPendingCaptureRow).length,
      tasks: officeTasks.filter(isOpenTaskRow).length,
      reports: scopedReports.filter(isPendingReportRow).length,
      handover: handover.filter(isPendingHandoverRow).length,
      meetings:
        meetings.filter(isUpcomingMeetingRow).length +
        (roleKey === "general_secretary"
          ? decisions.filter(isPendingDecisionRow).length
          : 0),
      projects: scopedProjects.filter(isActiveProjectRow).length,
      media: media.filter(isPendingMediaForProRow).length,
      ledger: transactions.filter(isPendingTransactionRow).length,
      pledges: bundle.pledgesSummary.pendingCount,
      cases: supportCases.filter(isOpenSupportCaseRow).length,
    }),
    [
      captures,
      officeTasks,
      scopedReports,
      handover,
      meetings,
      roleKey,
      decisions,
      scopedProjects,
      media,
      transactions,
      bundle.pledgesSummary.pendingCount,
      supportCases,
    ]
  );

  const financeTotals = useMemo(
    () =>
      bundle.financeSummary.reduce(
        (acc, r) => ({
          income: acc.income + r.totalIncome,
          spent: acc.spent + r.totalSpent,
        }),
        { income: 0, spent: 0 }
      ),
    [bundle.financeSummary]
  );

  const handleFieldChange = async (
    dbTitle: string,
    row: DatabaseRowRecord,
    fields: Record<string, string>,
    toastMsg: string
  ) => {
    const schema = bundle.schemasByTitle[dbTitle];
    if (!schema) return;
    setBusyId(row.id);
    try {
      await setRecordFields(workspaceId, schema, row, fields);
      showToast(toastMsg);
      await refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not update item");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (row: DatabaseRowRecord) => {
    setBusyId(row.id);
    try {
      await softDeleteTypedRecord(row.id, row.pageId);
      showToast("Item removed");
      setDetailItem(null);
      await refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not remove item");
    } finally {
      setBusyId(null);
    }
  };

  const handlePrimaryCta = () => {
    if (meta.primaryCta.action === "assign") {
      setAssignOpen(true);
    } else {
      setCreateKind(meta.primaryCta.action);
    }
  };

  return (
    <div
      data-design-system="notion-neue"
      className="min-h-screen flex flex-col bg-[var(--ds-bg-canvas)] text-[var(--ds-text-primary)] selection:bg-[#d0f4d8] selection:text-[#006837]"
      style={{ fontFamily: "var(--ds-font-body)" }}
    >
      {/* Clean Header */}
      <header className="sticky top-0 z-30 h-[64px] w-full bg-[var(--ds-bg-canvas)] border-b border-[var(--ds-border-hairline)]">
        <div className="mx-auto max-w-[1252px] h-full px-4 sm:px-6 xl:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/workspace"
              className="inline-flex items-center gap-1.5 h-[36px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] hover:bg-[var(--ds-bg-secondary)] text-[13px] font-medium text-[var(--ds-text-primary)] no-underline shrink-0 transition-colors"
            >
              <ArrowLeft size={15} />
              <span className="hidden sm:inline">Workspace</span>
            </Link>
            <span
              className="text-[16px] sm:text-[18px] font-medium tracking-[-0.015em] text-[var(--ds-text-primary)] truncate"
              style={{ fontFamily: "var(--ds-font-display)" }}
            >
              {pageTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isGeneralSecretary ? (
              <button
                type="button"
                onClick={() => setTeamOpen(true)}
                className={getButtonClasses({
                  variant: "outline",
                  size: "md",
                  className: "hidden md:inline-flex",
                })}
                style={{ borderRadius: "var(--ds-btn-radius)" }}
              >
                <Settings size={15} />
                <span>Manage team</span>
              </button>
            ) : null}

            {roleKey !== "student_support" ? (
              <button
                type="button"
                onClick={() => setCreateKind("report")}
                className={getButtonClasses({
                  variant: "secondary",
                  size: "md",
                  className: "hidden sm:inline-flex",
                })}
                style={{ borderRadius: "var(--ds-btn-radius)" }}
              >
                <span>Submit report</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={handlePrimaryCta}
              className={getButtonClasses({
                variant: "primary",
                size: "md",
              })}
              style={{ borderRadius: "var(--ds-btn-radius)" }}
            >
              <Plus size={16} />
              <span>{meta.primaryCta.label}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full">
        <div className="mx-auto max-w-[1252px] px-4 sm:px-6 xl:px-8 pt-8 pb-20 space-y-8">
          {/* Office Heading */}
          <section className="space-y-1.5">
            <h1
              className="m-0 text-[30px] sm:text-[38px] font-medium leading-[1.12] tracking-[-0.025em]"
              style={{ fontFamily: "var(--ds-font-display)" }}
            >
              {meta.title}
            </h1>
            <p className="m-0 text-[15px] text-[var(--ds-text-muted)] max-w-[70ch]">
              {meta.subtitle}
            </p>
          </section>

          {/* Navigation Pills */}
          <nav
            aria-label="Office sections"
            className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-2.5 border-b border-[var(--ds-border-hairline)] pb-4"
          >
            {meta.tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative h-[36px] px-4 rounded-full text-[13px] font-medium cursor-pointer border transition-colors ${
                  tab === t.id
                    ? "bg-[var(--ds-btn-primary-bg)] text-[var(--ds-btn-primary-fg)] border-transparent"
                    : "bg-[var(--ds-bg-canvas)] text-[var(--ds-text-primary)] border-[var(--ds-border-hairline)] hover:bg-[var(--ds-bg-secondary)]"
                }`}
              >
                {t.label}
                <NotificationBadge
                  count={loading ? 0 : (tabBadgeCounts[t.id] ?? 0)}
                />
              </button>
            ))}
          </nav>

          {/* Content */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-32 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-secondary)]/50 animate-pulse"
                />
              ))}
            </div>
          ) : tab === "tasks" ? (
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2
                  className="m-0 text-[22px] font-medium"
                  style={{ fontFamily: "var(--ds-font-display)" }}
                >
                  {meta.deptFilter ? `${meta.deptFilter} Tasks` : "Union Tasks"} (
                  {scopedTasks.length})
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ds-text-muted)] pointer-events-none"
                    />
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Find a task..."
                      className="h-[36px] w-[190px] pl-8 pr-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
                    />
                  </div>
                  {roleKey === "general_secretary" ? (
                    <button
                      type="button"
                      onClick={() => setAssignOpen(true)}
                      className={getButtonClasses({
                        variant: "primary",
                        size: "md",
                      })}
                      style={{ borderRadius: "var(--ds-btn-radius)" }}
                    >
                      <ClipboardCheck size={15} />
                      <span>Assign task</span>
                    </button>
                  ) : null}
                </div>
              </div>

              {scopedTasks.length === 0 ? (
                <EmptyState
                  title="No tasks yet"
                  description="Tasks assigned to your office will show up here."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {scopedTasks.map((t) => {
                    const status = normStatus(readField(t, "Status"));
                    const priority = readField(t, "Priority") || "Medium";
                    const owner = relName(t.id, "Responsible Executive");
                    const due = readField(t, "Due Date");
                    return (
                      <div
                        key={t.id}
                        className="p-4 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12px] text-[var(--ds-text-muted)] truncate">
                              {readField(t, "Department / Office") || "General"}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${pillColor(
                                priority
                              )}`}
                            >
                              {priority}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setDetailItem({
                                kind: "Task",
                                dbTitle: "Executive Task Register",
                                row: t,
                              })
                            }
                            className="text-left bg-transparent border-0 p-0 cursor-pointer text-[15px] font-medium text-[var(--ds-text-primary)] hover:text-[var(--ds-text-active)]"
                          >
                            {readField(t, "Task Title") || "Untitled Task"}
                          </button>
                          {owner ? (
                            <div className="flex items-center gap-1.5 text-[12px] text-[var(--ds-text-muted)]">
                              <User size={12} />
                              <span>{owner}</span>
                            </div>
                          ) : null}
                        </div>
                        <div className="pt-2 border-t border-[var(--ds-border-hairline)] flex items-center justify-between gap-2">
                          <select
                            aria-label="Task status"
                            value={status}
                            disabled={busyId === t.id}
                            onChange={(e) =>
                              void handleFieldChange(
                                "Executive Task Register",
                                t,
                                { Status: e.target.value },
                                "Task status updated"
                              )
                            }
                            className={`h-[28px] px-2.5 rounded-full text-[11px] font-medium border-0 cursor-pointer ${pillColor(
                              status
                            )}`}
                          >
                            <option value="Not Started">Not Started</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Waiting">Waiting</option>
                            <option value="Blocked">Blocked</option>
                            <option value="Completed">Completed</option>
                          </select>
                          <span className="text-[12px] text-[var(--ds-text-muted)] tabular-nums">
                            {due || "No due date"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          ) : tab === "reports" ? (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2
                  className="m-0 text-[22px] font-medium"
                  style={{ fontFamily: "var(--ds-font-display)" }}
                >
                  Activity Reports ({scopedReports.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setCreateKind("report")}
                  className={getButtonClasses({
                    variant: "primary",
                    size: "md",
                  })}
                  style={{ borderRadius: "var(--ds-btn-radius)" }}
                >
                  <Plus size={15} />
                  <span>Submit report</span>
                </button>
              </div>
              {scopedReports.length === 0 ? (
                <EmptyState
                  title="No reports yet"
                  description="Submit a weekly or monthly report to keep union leadership updated."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {scopedReports.map((r) => {
                    const review =
                      readField(r, "Review Status") || "Pending Review";
                    return (
                      <div
                        key={r.id}
                        className="p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[12px] text-[var(--ds-text-active)] font-medium">
                              {readField(r, "Office") || "Office"} ·{" "}
                              {readField(r, "Reporting Period") || "Report"}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setDetailItem({
                                  kind: "Activity Report",
                                  dbTitle: "Executive Activity Reports",
                                  row: r,
                                })
                              }
                              className="mt-1 text-left bg-transparent border-0 p-0 cursor-pointer text-[16px] font-medium text-[var(--ds-text-primary)] hover:text-[var(--ds-text-active)]"
                            >
                              {readField(r, "Report Title") ||
                                "Untitled Report"}
                            </button>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${pillColor(
                              review
                            )}`}
                          >
                            {review}
                          </span>
                        </div>
                        {readField(r, "Achievements") ? (
                          <p className="m-0 text-[13px] text-[var(--ds-text-muted)] line-clamp-2">
                            {readField(r, "Achievements")}
                          </p>
                        ) : null}
                        {isGeneralSecretary && review !== "Reviewed" ? (
                          <div className="pt-2 border-t border-[var(--ds-border-hairline)] flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                void handleFieldChange(
                                  "Executive Activity Reports",
                                  r,
                                  {
                                    "Review Status": "Reviewed",
                                    "Reviewed By": "General Secretary",
                                  },
                                  "Marked as reviewed"
                                )
                              }
                              className={getButtonClasses({
                                variant: "primary",
                                size: "sm",
                              })}
                              style={{ borderRadius: "var(--ds-btn-radius)" }}
                            >
                              <Check size={14} />
                              <span>Mark reviewed</span>
                            </button>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          ) : tab === "projects" ? (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2
                  className="m-0 text-[22px] font-medium"
                  style={{ fontFamily: "var(--ds-font-display)" }}
                >
                  Programmes &amp; Events ({scopedProjects.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setCreateKind("project")}
                  className={getButtonClasses({
                    variant: "primary",
                    size: "md",
                  })}
                  style={{ borderRadius: "var(--ds-btn-radius)" }}
                >
                  <Plus size={15} />
                  <span>Add programme</span>
                </button>
              </div>
              {scopedProjects.length === 0 ? (
                <EmptyState
                  title="No programmes or events yet"
                  description="Add an event, workshop, or tournament to track dates and budgets."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {scopedProjects.map((p) => (
                    <div
                      key={p.id}
                      className="p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[12px] text-[var(--ds-text-muted)]">
                            {readField(p, "Project Category") || "Programme"}{" "}
                            {readField(p, "Start Date")
                              ? `· ${readField(p, "Start Date")}`
                              : ""}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setDetailItem({
                                kind: "Programme / Event",
                                dbTitle: "Projects, Programmes and Events",
                                row: p,
                              })
                            }
                            className="mt-1 text-left bg-transparent border-0 p-0 cursor-pointer text-[16px] font-medium text-[var(--ds-text-primary)] hover:text-[var(--ds-text-active)]"
                          >
                            {readField(p, "Project / Event Name") ||
                              "Untitled Event"}
                          </button>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${pillColor(
                            readField(p, "Priority") || "Medium"
                          )}`}
                        >
                          {readField(p, "Priority") || "Medium"}
                        </span>
                      </div>
                      {readField(p, "Description") ? (
                        <p className="m-0 text-[13px] text-[var(--ds-text-muted)] line-clamp-2">
                          {readField(p, "Description")}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </section>
          ) : tab === "universities" ? (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2
                  className="m-0 text-[22px] font-medium"
                  style={{ fontFamily: "var(--ds-font-display)" }}
                >
                  Egyptian Universities ({universities.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setCreateKind("university")}
                  className={getButtonClasses({
                    variant: "primary",
                    size: "md",
                  })}
                  style={{ borderRadius: "var(--ds-btn-radius)" }}
                >
                  <Plus size={15} />
                  <span>Add university</span>
                </button>
              </div>
              {universities.length === 0 ? (
                <EmptyState
                  title="No universities added yet"
                  description="Record Egyptian universities, Nigerian student reps, and campus challenges."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {universities.map((u) => (
                    <div
                      key={u.id}
                      className="p-4 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-2"
                    >
                      <div className="text-[12px] text-[var(--ds-text-active)] font-medium">
                        {readField(u, "University Location") || "Egypt"} ·{" "}
                        {readField(u, "University Type") || "University"}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDetailItem({
                            kind: "University",
                            dbTitle:
                              "Egyptian Universities and Nigerian Student Representation",
                            row: u,
                          })
                        }
                        className="text-left bg-transparent border-0 p-0 cursor-pointer text-[15px] font-medium text-[var(--ds-text-primary)] hover:text-[var(--ds-text-active)]"
                      >
                        {readField(u, "University Name") || "University"}
                      </button>
                      <div className="text-[12px] text-[var(--ds-text-muted)]">
                        Rep:{" "}
                        {readField(u, "Nigerian Student Representative") ||
                          "Unassigned"}
                        {readField(u, "Estimated Nigerian Student Population")
                          ? ` · ~${readField(
                              u,
                              "Estimated Nigerian Student Population"
                            )} students`
                          : ""}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ) : tab === "website" ? (
            <ProPublishingStudio workspaceId={workspaceId} />
          ) : tab === "media" ? (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2
                  className="m-0 text-[22px] font-medium"
                  style={{ fontFamily: "var(--ds-font-display)" }}
                >
                  Media &amp; Announcements Queue ({media.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setCreateKind("media")}
                  className={getButtonClasses({
                    variant: "primary",
                    size: "md",
                  })}
                  style={{ borderRadius: "var(--ds-btn-radius)" }}
                >
                  <Plus size={15} />
                  <span>Draft announcement</span>
                </button>
              </div>
              {media.length === 0 ? (
                <EmptyState
                  title="No announcement drafts"
                  description="Draft an official announcement or update for Presidential approval."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {media.map((m) => (
                    <div
                      key={m.id}
                      className="p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setDetailItem({
                              kind: "Announcement",
                              dbTitle:
                                "Media, Announcements and Communications",
                              row: m,
                            })
                          }
                          className="text-left bg-transparent border-0 p-0 cursor-pointer text-[16px] font-medium text-[var(--ds-text-primary)] hover:text-[var(--ds-text-active)]"
                        >
                          {readField(m, "Content Title") || "Untitled"}
                        </button>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${pillColor(
                            readField(m, "Approval Status") || "Draft"
                          )}`}
                        >
                          {readField(m, "Approval Status") || "Draft"}
                        </span>
                      </div>
                      <div className="text-[12px] text-[var(--ds-text-muted)]">
                        {readField(m, "Content Category") || "Announcement"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ) : tab === "budget" ? (
            <section className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)]">
                  <div className="text-[13px] text-[var(--ds-text-muted)]">
                    Total Income
                  </div>
                  <div className="mt-1.5 text-[24px] font-medium text-[#0f6220] tabular-nums">
                    EGP {financeTotals.income.toLocaleString()}
                  </div>
                </div>
                <div className="p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)]">
                  <div className="text-[13px] text-[var(--ds-text-muted)]">
                    Total Spent
                  </div>
                  <div className="mt-1.5 text-[24px] font-medium text-[#b01601] tabular-nums">
                    EGP {financeTotals.spent.toLocaleString()}
                  </div>
                </div>
                <div className="p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-secondary)]">
                  <div className="text-[13px] text-[var(--ds-text-muted)]">
                    Balance
                  </div>
                  <div className="mt-1.5 text-[24px] font-medium text-[var(--ds-text-primary)] tabular-nums">
                    EGP{" "}
                    {(
                      financeTotals.income - financeTotals.spent
                    ).toLocaleString()}
                  </div>
                </div>
              </div>
              {bundle.financeSummary.length === 0 ? (
                <EmptyState
                  title="No financial records yet"
                  description="Record your first income or expense in Transactions."
                />
              ) : (
                <div className="rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] overflow-hidden">
                  <table className="w-full table-fixed border-collapse text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-[var(--ds-border-hairline)] bg-[var(--ds-bg-secondary)]/50 text-[12px] text-[var(--ds-text-muted)]">
                        <th className="py-3 px-4 font-medium w-[40%]">
                          Category
                        </th>
                        <th className="py-3 px-4 font-medium text-right w-[22%]">
                          Income
                        </th>
                        <th className="py-3 px-4 font-medium text-right w-[22%]">
                          Spent
                        </th>
                        <th className="py-3 px-4 font-medium text-right w-[16%]">
                          Items
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--ds-border-hairline)] tabular-nums">
                      {bundle.financeSummary.map((row) => (
                        <tr key={row.category}>
                          <td className="py-3 px-4 font-medium truncate">
                            {row.category}
                          </td>
                          <td className="py-3 px-4 text-right text-[#0f6220]">
                            {row.totalIncome.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-right text-[#b01601]">
                            {row.totalSpent.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-right text-[var(--ds-text-muted)]">
                            {row.transactionCount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : tab === "ledger" ? (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2
                  className="m-0 text-[22px] font-medium"
                  style={{ fontFamily: "var(--ds-font-display)" }}
                >
                  Income &amp; Expenses ({transactions.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setCreateKind("transaction")}
                  className={getButtonClasses({
                    variant: "primary",
                    size: "md",
                  })}
                  style={{ borderRadius: "var(--ds-btn-radius)" }}
                >
                  <Plus size={15} />
                  <span>Record transaction</span>
                </button>
              </div>
              {transactions.length === 0 ? (
                <EmptyState
                  title="No transactions recorded"
                  description="Click Record transaction to log income or union spending."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {transactions.map((tx) => {
                    const kind = readField(tx, "Income / Expenditure") || "Item";
                    const amt = readField(tx, "Amount") || "0";
                    const cur = readField(tx, "Currency") || "EGP";
                    return (
                      <div
                        key={tx.id}
                        className="p-4 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="text-[12px] text-[var(--ds-text-muted)]">
                            {readField(tx, "Category") || "General"}{" "}
                            {readField(tx, "Date")
                              ? `· ${readField(tx, "Date")}`
                              : ""}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setDetailItem({
                                kind: "Transaction",
                                dbTitle: "Finance and Budget Records",
                                row: tx,
                              })
                            }
                            className="text-left bg-transparent border-0 p-0 cursor-pointer text-[15px] font-medium text-[var(--ds-text-primary)] hover:text-[var(--ds-text-active)]"
                          >
                            {readField(tx, "Transaction Description") ||
                              "Transaction"}
                          </button>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-[15px] font-medium tabular-nums">
                            {cur} {Number(amt).toLocaleString()}
                          </div>
                          <span
                            className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${pillColor(
                              kind
                            )}`}
                          >
                            {kind}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          ) : tab === "pledges" ? (
            <DonationPledgesPanel workspaceId={workspaceId} />
          ) : tab === "contacts" ? (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2
                  className="m-0 text-[22px] font-medium"
                  style={{ fontFamily: "var(--ds-font-display)" }}
                >
                  Partner &amp; Institutional Contacts ({contacts.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setCreateKind("contact")}
                  className={getButtonClasses({
                    variant: "primary",
                    size: "md",
                  })}
                  style={{ borderRadius: "var(--ds-btn-radius)" }}
                >
                  <Plus size={15} />
                  <span>Add contact</span>
                </button>
              </div>
              {contacts.length === 0 ? (
                <EmptyState
                  title="No partner contacts yet"
                  description="Keep Nigerian embassy, university, and NGO contacts organized in one place."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {contacts.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] text-[var(--ds-text-muted)] truncate">
                          {readField(c, "Organisation Type") || "Partner"}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${pillColor(
                            readField(c, "Relationship Status") || "Active"
                          )}`}
                        >
                          {readField(c, "Relationship Status") || "Active"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDetailItem({
                            kind: "Partner Contact",
                            dbTitle: "Institutional Relations and Contacts",
                            row: c,
                          })
                        }
                        className="text-left bg-transparent border-0 p-0 cursor-pointer text-[15px] font-medium text-[var(--ds-text-primary)] hover:text-[var(--ds-text-active)]"
                      >
                        {readField(c, "Organisation Name") || "Organisation"}
                      </button>
                      <div className="text-[12px] text-[var(--ds-text-muted)]">
                        {readField(c, "Contact Person") || "No contact person"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ) : tab === "cases" ? (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2
                  className="m-0 text-[22px] font-medium"
                  style={{ fontFamily: "var(--ds-font-display)" }}
                >
                  Student Support Cases ({supportCases.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setCreateKind("case")}
                  className={getButtonClasses({
                    variant: "primary",
                    size: "md",
                  })}
                  style={{ borderRadius: "var(--ds-btn-radius)" }}
                >
                  <Plus size={15} />
                  <span>New case</span>
                </button>
              </div>
              {supportCases.length === 0 ? (
                <EmptyState
                  title="No support cases open"
                  description="Student welfare, housing, and urgent support enquiries appear here."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {supportCases.map((sc) => {
                    const st = readField(sc, "Status") || "Received";
                    const prio = readField(sc, "Priority") || "Medium";
                    return (
                      <div
                        key={sc.id}
                        className="p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] text-[var(--ds-text-muted)]">
                            {readField(sc, "Enquiry Category") || "Support"}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${pillColor(
                              prio
                            )}`}
                          >
                            {prio}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setDetailItem({
                              kind: "Support Case",
                              dbTitle: "Student Enquiries and Support Cases",
                              row: sc,
                            })
                          }
                          className="text-left bg-transparent border-0 p-0 cursor-pointer text-[16px] font-medium text-[var(--ds-text-primary)] hover:text-[var(--ds-text-active)]"
                        >
                          {readField(sc, "Case Reference") || "Student Case"}
                        </button>
                        <div className="pt-2 border-t border-[var(--ds-border-hairline)] flex items-center justify-between">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${pillColor(
                              st
                            )}`}
                          >
                            {st}
                          </span>
                          <span className="text-[12px] text-[var(--ds-text-muted)]">
                            {readField(sc, "Confidentiality Level") ||
                              "Restricted"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          ) : tab === "capture" ? (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2
                  className="m-0 text-[22px] font-medium"
                  style={{ fontFamily: "var(--ds-font-display)" }}
                >
                  Secretariat Quick Capture ({captures.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setCreateKind("capture")}
                  className={getButtonClasses({
                    variant: "primary",
                    size: "md",
                  })}
                  style={{ borderRadius: "var(--ds-btn-radius)" }}
                >
                  <Plus size={15} />
                  <span>Quick capture</span>
                </button>
              </div>
              {captures.length === 0 ? (
                <EmptyState
                  title="Quick Capture queue is clear"
                  description="Jot down incoming updates, messages, or tasks before assigning them to an office."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {captures.map((cap) => {
                    const st = readField(cap, "Processing Status") || "New";
                    return (
                      <div
                        key={cap.id}
                        className="p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] text-[var(--ds-text-active)] font-medium">
                            {readField(cap, "Information Category") || "Note"}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${pillColor(
                              st
                            )}`}
                          >
                            {st}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setDetailItem({
                              kind: "Quick Capture",
                              dbTitle: "NSUE — Administrative Quick Capture",
                              row: cap,
                            })
                          }
                          className="text-left bg-transparent border-0 p-0 cursor-pointer text-[16px] font-medium text-[var(--ds-text-primary)] hover:text-[var(--ds-text-active)]"
                        >
                          {readField(cap, "Capture Title") || "Untitled Note"}
                        </button>
                        {st !== "Processed" ? (
                          <div className="pt-2 border-t border-[var(--ds-border-hairline)]">
                            <button
                              type="button"
                              onClick={() =>
                                void handleFieldChange(
                                  "NSUE — Administrative Quick Capture",
                                  cap,
                                  { "Processing Status": "Processed" },
                                  "Marked as processed"
                                )
                              }
                              className={getButtonClasses({
                                variant: "secondary",
                                size: "sm",
                              })}
                              style={{ borderRadius: "var(--ds-btn-radius)" }}
                            >
                              Mark processed
                            </button>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          ) : tab === "handover" ? (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2
                  className="m-0 text-[22px] font-medium"
                  style={{ fontFamily: "var(--ds-font-display)" }}
                >
                  Handover Register ({handover.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setCreateKind("handover")}
                  className={getButtonClasses({
                    variant: "primary",
                    size: "md",
                  })}
                  style={{ borderRadius: "var(--ds-btn-radius)" }}
                >
                  <Plus size={15} />
                  <span>Add handover</span>
                </button>
              </div>
              {handover.length === 0 ? (
                <EmptyState
                  title="No handover records yet"
                  description="Track documents, accounts, and assets transferred between administrations."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {handover.map((h) => (
                    <div
                      key={h.id}
                      className="p-5 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-2"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setDetailItem({
                            kind: "Handover Record",
                            dbTitle: "Handover Register",
                            row: h,
                          })
                        }
                        className="text-left bg-transparent border-0 p-0 cursor-pointer text-[16px] font-medium text-[var(--ds-text-primary)] hover:text-[var(--ds-text-active)]"
                      >
                        {readField(h, "Handover Record") || "Handover"}
                      </button>
                      <div className="text-[12px] text-[var(--ds-text-muted)]">
                        {readField(h, "Outgoing Executive") || "Outgoing"} →{" "}
                        {readField(h, "Incoming Executive") || "Incoming"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ) : (
            <section
              className={
                roleKey === "general_secretary"
                  ? "grid grid-cols-1 lg:grid-cols-2 gap-6"
                  : "space-y-4"
              }
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h2
                    className="m-0 text-[20px] font-medium"
                    style={{ fontFamily: "var(--ds-font-display)" }}
                  >
                    Union Meeting Schedule ({meetings.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setCreateKind("meeting")}
                    className={getButtonClasses({
                      variant: "primary",
                      size: "sm",
                      className: "h-[34px] px-3.5",
                    })}
                    style={{ borderRadius: "var(--ds-btn-radius)" }}
                  >
                    <Plus size={14} />
                    <span>Schedule meeting</span>
                  </button>
                </div>
                {meetings.length === 0 ? (
                  <EmptyState
                    title="No meetings scheduled yet"
                    description="Schedule a meeting so all union members can see the date, time, and link."
                  />
                ) : (
                  <div
                    className={
                      roleKey === "general_secretary"
                        ? "space-y-3"
                        : "grid grid-cols-1 md:grid-cols-2 gap-4"
                    }
                  >
                    {meetings.map((m) => (
                      <div
                        key={m.id}
                        className="p-4 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-[12px]">
                          <span className="font-medium text-[var(--ds-text-active)]">
                            {readField(m, "Meeting Type") || "Meeting"}
                          </span>
                          <span className="text-[var(--ds-text-muted)] tabular-nums">
                            {readField(m, "Meeting Date") || "Date TBD"}
                            {readField(m, "Start Time")
                              ? ` · ${readField(m, "Start Time")}`
                              : ""}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setDetailItem({
                              kind: "Meeting",
                              dbTitle: "Meetings and Minutes",
                              row: m,
                            })
                          }
                          className="text-left bg-transparent border-0 p-0 cursor-pointer text-[15px] font-medium text-[var(--ds-text-primary)] hover:text-[var(--ds-text-active)]"
                        >
                          {readField(m, "Meeting Title") || "Meeting"}
                        </button>
                        {readField(m, "Location / Meeting Link") ? (
                          <div className="text-[12px] text-[var(--ds-text-muted)]">
                            {readField(m, "Location / Meeting Link")}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {roleKey === "general_secretary" ? (
                <div className="space-y-3">
                  <h2
                    className="m-0 text-[20px] font-medium"
                    style={{ fontFamily: "var(--ds-font-display)" }}
                  >
                    Decisions ({decisions.length})
                  </h2>
                  {decisions.length === 0 ? (
                    <EmptyState
                      title="No decisions recorded"
                      description="Council resolutions appear here."
                    />
                  ) : (
                    decisions.map((d) => (
                      <div
                        key={d.id}
                        className="p-4 rounded-[16px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-surface)] flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setDetailItem({
                              kind: "Decision",
                              dbTitle: "Decisions and Resolutions Register",
                              row: d,
                            })
                          }
                          className="text-left bg-transparent border-0 p-0 cursor-pointer text-[15px] font-medium text-[var(--ds-text-primary)] hover:text-[var(--ds-text-active)]"
                        >
                          {readField(d, "Decision Title") || "Decision"}
                        </button>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium shrink-0 ${pillColor(
                            readField(d, "Approval Status") || "Draft"
                          )}`}
                        >
                          {readField(d, "Approval Status") || "Draft"}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              ) : null}
            </section>
          )}
        </div>
      </main>

      <ExecutiveCreateModals
        kind={createKind}
        workspaceId={workspaceId}
        schemasByTitle={bundle.schemasByTitle}
        defaultOfficeLabel={meta.reportOfficeLabel}
        defaultCategory={meta.projectCategory}
        onClose={() => setCreateKind(null)}
        onCreated={() => void refresh()}
      />

      <AssignTaskModal
        open={assignOpen}
        workspaceId={workspaceId}
        assignedByName={executiveName || "General Secretary"}
        onClose={() => setAssignOpen(false)}
        onAssigned={() => void refresh()}
      />

      <SettingsMembersModal
        open={teamOpen}
        onClose={() => setTeamOpen(false)}
      />

      {/* Detail Modal */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.kind ?? "Details"}
        maxWidth="560px"
      >
        {detailItem ? (
          <div className="space-y-4">
            <div className="space-y-2 text-[13px] max-h-[380px] overflow-y-auto">
              {(bundle.schemasByTitle[detailItem.dbTitle]?.properties ?? [])
                .filter((p) => !p.name.toLowerCase().includes("flag"))
                .map((prop) => {
                  const val =
                    prop.type === "relation"
                      ? relName(detailItem.row.id, prop.name)
                      : readField(detailItem.row, prop.name);
                  if (!val) return null;
                  return (
                    <div
                      key={prop.id}
                      className="py-2 border-b border-[var(--ds-border-hairline)] last:border-b-0"
                    >
                      <div className="text-[11px] font-medium text-[var(--ds-text-muted)]">
                        {prop.name}
                      </div>
                      <div className="mt-0.5 text-[14px] text-[var(--ds-text-primary)] whitespace-pre-wrap">
                        {val}
                      </div>
                    </div>
                  );
                })}
            </div>
            <div className="pt-3 border-t border-[var(--ds-border-hairline)] flex justify-between">
              <button
                type="button"
                disabled={busyId === detailItem.row.id}
                onClick={() => void handleDelete(detailItem.row)}
                className="inline-flex items-center gap-1.5 h-[34px] px-3 rounded-full border border-[#b01601]/25 bg-transparent text-[#b01601] hover:bg-[#fdd3cd]/40 text-[12px] font-medium cursor-pointer"
              >
                <Trash2 size={13} />
                <span>Remove</span>
              </button>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className={getButtonClasses({ variant: "secondary", size: "sm" })}
                style={{ borderRadius: "var(--ds-btn-radius)" }}
              >
                Close
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="p-10 rounded-[16px] border border-dashed border-[var(--ds-border-hairline)] text-center space-y-1.5">
      <div className="text-[15px] font-medium text-[var(--ds-text-primary)]">
        {title}
      </div>
      <p className="m-0 text-[13px] text-[var(--ds-text-muted)]">
        {description}
      </p>
    </div>
  );
}
