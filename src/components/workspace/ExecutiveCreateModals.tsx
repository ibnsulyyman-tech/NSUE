"use client";

import React, { useState } from "react";
import { Modal, getButtonClasses, useToast } from "@/components/ui";
import { createTypedRecord } from "@/lib/workspace/executive-repository";
import { uploadTransactionReceipt } from "@/lib/workspace/finance-receipts";
import { formatNotesWithCounterparty } from "@/lib/workspace/financial-report-formatter";
import type { DatabaseSchema } from "@/lib/workspace/phase4-types";

export type CreateModalKind =
  | null
  | "report"
  | "project"
  | "transaction"
  | "university"
  | "contact"
  | "case"
  | "capture"
  | "media"
  | "handover"
  | "meeting"
  | "decision";

export function ExecutiveCreateModals({
  kind,
  workspaceId,
  schemasByTitle,
  defaultOfficeLabel,
  defaultCategory,
  onClose,
  onCreated,
}: {
  kind: CreateModalKind;
  workspaceId: string;
  schemasByTitle: Record<string, DatabaseSchema>;
  defaultOfficeLabel: string;
  defaultCategory: string;
  onClose: () => void;
  onCreated: () => void;
}) {
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);

  // Common fields
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectA, setSelectA] = useState("");
  const [selectB, setSelectB] = useState("");
  const [numberVal, setNumberVal] = useState("");
  const [extraTextA, setExtraTextA] = useState("");
  const [extraTextB, setExtraTextB] = useState("");
  const [mediaPlatforms, setMediaPlatforms] = useState<string[]>(["Website"]);
  const [mediaStage, setMediaStage] = useState("Idea");
  const [mediaExecsTagged, setMediaExecsTagged] = useState(false);
  const [mediaPrivacyVerified, setMediaPrivacyVerified] = useState(false);
  const [projectFunding, setProjectFunding] = useState("Unfunded — Needs Sponsor");
  const [univIntlOffice, setUnivIntlOffice] = useState("");
  const [univOpportunities, setUnivOpportunities] = useState("");
  const [contactPosition, setContactPosition] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactLocation, setContactLocation] = useState("");
  const [contactNextFollowUp, setContactNextFollowUp] = useState("");
  const [contactTrack, setContactTrack] = useState("General Partner");
  const [contactStage, setContactStage] = useState("Identified");
  const [contactCorrespondence, setContactCorrespondence] = useState("");
  const [caseNextFollowUp, setCaseNextFollowUp] = useState("");
  const [projectEndDate, setProjectEndDate] = useState("");
  const [txType, setTxType] = useState("Operational Expense");
  const [txCounterparty, setTxCounterparty] = useState("");
  const [txReceiptFile, setTxReceiptFile] = useState<File | null>(null);

  const reset = () => {
    setTitle("");
    setNotes("");
    setSelectA("");
    setSelectB("");
    setNumberVal("");
    setExtraTextA("");
    setExtraTextB("");
    setMediaPlatforms(["Website"]);
    setMediaStage("Idea");
    setMediaExecsTagged(false);
    setMediaPrivacyVerified(false);
    setProjectFunding("Unfunded — Needs Sponsor");
    setUnivIntlOffice("");
    setUnivOpportunities("");
    setContactPosition("");
    setContactPhone("");
    setContactLocation("");
    setContactNextFollowUp("");
    setContactTrack("General Partner");
    setContactStage("Identified");
    setContactCorrespondence("");
    setCaseNextFollowUp("");
    setProjectEndDate("");
    setTxType("Operational Expense");
    setTxCounterparty("");
    setTxReceiptFile(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kind || !title.trim() || busy) return;
    setBusy(true);
    try {
      if (kind === "report") {
        const schema = schemasByTitle["Executive Activity Reports"];
        if (!schema) throw new Error("Activity Reports register not found");
        await createTypedRecord(workspaceId, schema, title, {
          Office: defaultOfficeLabel,
          "Reporting Period": selectA || "Weekly",
          "Submission Date": { start: date, end: null },
          "Review Status": "Pending Review",
          "Reviewed By": "Pending",
          Achievements: notes,
          Challenges: extraTextA,
          "Support Required": extraTextB,
        });
        showToast("Weekly report submitted");
      } else if (kind === "project") {
        const schema = schemasByTitle["Projects, Programmes and Events"];
        if (!schema) throw new Error("Projects register not found");
        await createTypedRecord(workspaceId, schema, title, {
          "Project Category": selectA || defaultCategory,
          Priority: selectB || "Medium",
          "Funding Status": projectFunding,
          Status: "Planning",
          "Start Date": { start: date, end: null },
          ...(projectEndDate
            ? { "Target Completion Date": { start: projectEndDate, end: null } }
            : {}),
          "Budget Estimate": numberVal ? Number(numberVal) : null,
          Description: notes,
        });
        showToast("Programme / event added");
      } else if (kind === "transaction") {
        const schema = schemasByTitle["Finance and Budget Records"];
        if (!schema) throw new Error("Finance register not found");
        const txDirection = selectA || "Income";
        const formattedNotes = formatNotesWithCounterparty(
          txCounterparty,
          txDirection,
          notes
        );
        const created = await createTypedRecord(workspaceId, schema, title, {
          "Income / Expenditure": txDirection,
          "Transaction Type":
            txType ||
            (txDirection === "Income"
              ? "Grant / Subvention"
              : "Operational Expense"),
          Category: selectB || "Administration",
          Amount: numberVal ? Number(numberVal) : 0,
          Currency: extraTextA || "EGP",
          "Payment Method": extraTextB || "Cash",
          Date: { start: date, end: null },
          "Verification Status": "Awaiting Verification",
          "Financial Notes": formattedNotes,
        });
        if (txReceiptFile) {
          try {
            await uploadTransactionReceipt(
              workspaceId,
              created,
              schema,
              txReceiptFile
            );
            showToast("Transaction and receipt saved");
          } catch (uploadErr) {
            showToast(
              uploadErr instanceof Error
                ? `Transaction saved, but receipt upload failed: ${uploadErr.message}`
                : "Transaction saved, but receipt upload failed"
            );
          }
        } else {
          showToast("Transaction recorded");
        }
      } else if (kind === "university") {
        const schema =
          schemasByTitle[
            "Egyptian Universities and Nigerian Student Representation"
          ];
        if (!schema) throw new Error("Universities directory not found");
        await createTypedRecord(workspaceId, schema, title, {
          "University Location": selectA || "Cairo",
          "University Type": selectB || "Public",
          "Estimated Nigerian Student Population": numberVal
            ? Number(numberVal)
            : null,
          "Nigerian Student Representative": extraTextA,
          "Official Contact": extraTextB,
          "International Students Office": univIntlOffice.trim(),
          "Available Opportunities": univOpportunities.trim(),
          "Population Verification Status": numberVal ? "Partially Verified" : "Unverified",
          "Institutional Relationship Status": extraTextA ? "Active Contact" : "Not Initiated",
          "Known Student Challenges": notes,
          "Date Last Verified": { start: date, end: null },
        });
        showToast("University added");
      } else if (kind === "contact") {
        const schema = schemasByTitle["Institutional Relations and Contacts"];
        if (!schema) throw new Error("Contacts directory not found");
        await createTypedRecord(workspaceId, schema, title, {
          "Organisation Type": selectA || "Egyptian Universities",
          "Relationship Status": selectB || "Active",
          "Outreach Track": contactTrack,
          "Outreach Stage": contactStage,
          "Contact Person": extraTextA,
          "Official Position": contactPosition.trim(),
          "Official Email": extraTextB,
          "Official Telephone": contactPhone.trim(),
          Location: contactLocation.trim(),
          "Related Correspondence": contactCorrespondence.trim(),
          Notes: notes,
          "Last Contact Date": { start: date, end: null },
          ...(contactNextFollowUp
            ? { "Next Follow-up Date": { start: contactNextFollowUp, end: null } }
            : {}),
        });
        showToast("Partner contact added");
      } else if (kind === "case") {
        const schema = schemasByTitle["Student Enquiries and Support Cases"];
        if (!schema) throw new Error("Student Support register not found");
        const confLevel = extraTextA || "Restricted — Welfare/Exec";
        const sensLevel =
          confLevel === "Strictly Confidential — President/GenSec"
            ? "strictly_confidential"
            : confLevel === "Restricted — Welfare/Exec"
              ? "women_affairs_private"
              : "standard";
        await createTypedRecord(
          workspaceId,
          schema,
          title,
          {
            "Enquiry Category": selectA || "Welfare Support",
            Priority: selectB || "High",
            "Confidentiality Level": confLevel,
            Status: "Received",
            "Date Received": { start: date, end: null },
            ...(caseNextFollowUp
              ? { "Next Follow-up Date": { start: caseNextFollowUp, end: null } }
              : {}),
            Description: notes,
          },
          sensLevel
        );
        showToast("Support case opened");
      } else if (kind === "capture") {
        const schema = schemasByTitle["NSUE — Administrative Quick Capture"];
        if (!schema) throw new Error("Quick Capture queue not found");
        await createTypedRecord(workspaceId, schema, title, {
          "Information Category": selectA || "Administrative Update",
          "Capture Date": { start: date, end: null },
          "Raw Information": notes,
          "Verification Status": "Pending Confirmation",
        });
        showToast("Captured to Secretariat queue");
      } else if (kind === "media") {
        const schema =
          schemasByTitle["Media, Announcements and Communications"];
        if (!schema) throw new Error("Media queue not found");
        const approvalStatus = selectB || "Awaiting Approval";
        await createTypedRecord(workspaceId, schema, title, {
          "Content Category": selectA || "Official Announcements",
          "Approval Status": approvalStatus,
          "Production Stage": mediaStage,
          Platform: mediaPlatforms,
          "Executives Tagged": mediaExecsTagged,
          "Female-Event Privacy Verified": mediaPrivacyVerified,
          "Draft Date": { start: date, end: null },
          Content: notes,
        });
        if (approvalStatus === "Awaiting Approval") {
          void fetch("/api/notifications/trigger", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              workspaceId,
              title: "Announcement Awaiting Presidential Approval",
              message: `${title.trim()} (${selectA || "Official Announcements"}) was submitted by PRO for review.`,
              officeName: "Office of the Presidency",
              url: "/workspace",
            }),
          }).catch(() => {});
        }
        showToast("Announcement draft saved");
      } else if (kind === "handover") {
        const schema = schemasByTitle["Handover Register"];
        if (!schema) throw new Error("Handover register not found");
        await createTypedRecord(workspaceId, schema, title, {
          "Outgoing Executive": extraTextA,
          "Incoming Executive": extraTextB,
          "Handover Date": { start: date, end: null },
          "Account and Access Transfer Status": selectA || "In Progress",
          "Documents Transferred": notes,
        });
        showToast("Handover record saved");
      } else if (kind === "meeting") {
        const schema = schemasByTitle["Meetings and Minutes"];
        if (!schema) throw new Error("Meetings schedule not found");
        await createTypedRecord(workspaceId, schema, title, {
          "Meeting Type": selectA || "Committee Meeting",
          "Meeting Date": { start: date, end: null },
          "Start Time": extraTextA.trim(),
          "Location / Meeting Link": extraTextB.trim(),
          Agenda: notes.trim(),
        });
        showToast("Meeting scheduled for all executives");
      } else if (kind === "decision") {
        const schema = schemasByTitle["Decisions and Resolutions Register"];
        if (!schema) throw new Error("Decisions register not found");
        await createTypedRecord(workspaceId, schema, title, {
          "Decision-Making Body": selectA || "Executive Council",
          Date: { start: date, end: null },
          "Approval Status": "Awaiting Approval",
          Description: notes.trim(),
        });
        showToast("Decision draft saved for approval");
      }

      reset();
      onCreated();
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save item");
    } finally {
      setBusy(false);
    }
  };

  const titleByKind: Record<Exclude<CreateModalKind, null>, string> = {
    report: "Submit office report",
    project: "Add programme or event",
    transaction: "Record income or expense",
    university: "Add Egyptian university",
    contact: "Add partner contact",
    case: "Open student support case",
    capture: "Add quick capture note",
    media: "Draft announcement",
    handover: "Add handover record",
    meeting: "Schedule a meeting",
    decision: "Draft resolution / decision",
  };

  return (
    <Modal
      open={Boolean(kind)}
      onClose={handleClose}
      title={kind ? titleByKind[kind] : ""}
      maxWidth="540px"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="space-y-1">
          <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
            {kind === "university"
              ? "University name"
              : kind === "contact"
                ? "Organisation name"
                : kind === "transaction"
                  ? "What was this payment for?"
                  : "Title"}
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter a clear name..."
            className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[14px]"
          />
        </div>

        {kind === "report" ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
                  Period
                </label>
                <select
                  value={selectA || "Weekly"}
                  onChange={(e) => setSelectA(e.target.value)}
                  className="w-full h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
                >
                  <option value="Weekly">Weekly</option>
                  <option value="Bi-weekly">Bi-weekly</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Special Report">Special Report</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-[12px] font-medium text-[var(--ds-text-muted)]">
                What did your office achieve?
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Key updates and completed work..."
                className="w-full p-3 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px] resize-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={extraTextA}
                onChange={(e) => setExtraTextA(e.target.value)}
                placeholder="Challenges (optional)"
                className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
              <input
                type="text"
                value={extraTextB}
                onChange={(e) => setExtraTextB(e.target.value)}
                placeholder="Help needed (optional)"
                className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
            </div>
          </>
        ) : null}

        {kind === "project" ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={selectA || defaultCategory}
                onChange={(e) => setSelectA(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Education">Education</option>
                <option value="Welfare">Welfare</option>
                <option value="Social">Social</option>
                <option value="Cultural">Cultural</option>
                <option value="Sports">Sports</option>
                <option value="Institutional Engagement">
                  Institutional Engagement
                </option>
                <option value="Media">Media</option>
                <option value="Administration">Administration</option>
              </select>
              <select
                value={selectB || "Medium"}
                onChange={(e) => setSelectB(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="High">High priority</option>
                <option value="Medium">Medium priority</option>
                <option value="Low">Low priority</option>
              </select>
              <input
                type="number"
                value={numberVal}
                onChange={(e) => setNumberVal(e.target.value)}
                placeholder="Budget (EGP)"
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[11px] text-[var(--ds-text-muted)] px-1">
                  Start date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] text-[var(--ds-text-muted)] px-1">
                  End / target date
                </label>
                <input
                  type="date"
                  value={projectEndDate}
                  onChange={(e) => setProjectEndDate(e.target.value)}
                  className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] text-[var(--ds-text-muted)] px-1">
                  Funding status
                </label>
                <select
                  value={projectFunding}
                  onChange={(e) => setProjectFunding(e.target.value)}
                  className="w-full h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
                >
                  <option value="Confirmed Sponsorship">Confirmed Sponsorship</option>
                  <option value="Self-Funded">Self-Funded</option>
                  <option value="Unfunded — Needs Sponsor">Unfunded (Needs Sponsor)</option>
                </select>
              </div>
            </div>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Goals, venue, and details..."
              className="w-full p-3 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px] resize-none"
            />
          </>
        ) : null}

        {kind === "transaction" ? (
          <>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-secondary)]">
              {(["Income", "Expenditure"] as const).map((dir) => {
                const active = (selectA || "Income") === dir;
                return (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => {
                      setSelectA(dir);
                      if (
                        dir === "Income" &&
                        (txType === "Operational Expense" ||
                          txType === "Programme Expense" ||
                          txType === "Welfare Disbursement")
                      ) {
                        setTxType("Grant / Subvention");
                      } else if (
                        dir === "Expenditure" &&
                        (txType === "Grant / Subvention" ||
                          txType === "Sponsorship / Donation" ||
                          txType === "Handover / Transition Funds")
                      ) {
                        setTxType("Operational Expense");
                      }
                    }}
                    className={`h-[32px] rounded-full text-[13px] font-medium border-0 cursor-pointer transition-colors ${
                      active
                        ? dir === "Income"
                          ? "bg-[#0f6220] text-white"
                          : "bg-[#b01601] text-white"
                        : "bg-transparent text-[var(--ds-text-muted)] hover:text-[var(--ds-text-primary)]"
                    }`}
                  >
                    {dir === "Income"
                      ? "Income (Funds Received)"
                      : "Expenditure (Money Spent)"}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={txCounterparty}
                onChange={(e) => setTxCounterparty(e.target.value)}
                placeholder={
                  (selectA || "Income") === "Income"
                    ? "Received from (e.g. General Secretary, President)"
                    : "Paid to (e.g. Vendor, Hall, Recipient)"
                }
                className="h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
              <select
                value={txType}
                onChange={(e) => setTxType(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Grant / Subvention">Grant / Subvention</option>
                <option value="Sponsorship / Donation">Sponsorship / Donation</option>
                <option value="Handover / Transition Funds">
                  Handover / Transition Funds
                </option>
                <option value="Membership Dues">Membership Dues</option>
                <option value="Event Revenue">Event Revenue</option>
                <option value="Operational Expense">Operational Expense</option>
                <option value="Programme Expense">Programme Expense</option>
                <option value="Welfare Disbursement">Welfare Disbursement</option>
                <option value="Reimbursement">Reimbursement</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={numberVal}
                onChange={(e) => setNumberVal(e.target.value)}
                placeholder="Amount"
                className="h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
              <select
                value={extraTextA || "EGP"}
                onChange={(e) => setExtraTextA(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="EGP">EGP</option>
                <option value="USD">USD</option>
                <option value="NGN">NGN</option>
                <option value="EUR">EUR</option>
              </select>
              <select
                value={extraTextB || "Cash"}
                onChange={(e) => setExtraTextB(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Cash">Cash</option>
                <option value="Mobile Wallet">Mobile Wallet / InstaPay</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cheque">Cheque</option>
                <option value="Other">Other</option>
              </select>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
              <select
                value={selectB || "Administration"}
                onChange={(e) => setSelectB(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Administration">Category: Administration</option>
                <option value="Education">Category: Education</option>
                <option value="Welfare">Category: Welfare</option>
                <option value="Events & Social">Category: Events &amp; Social</option>
                <option value="Media & PR">Category: Media &amp; PR</option>
                <option value="Institutional Relations">
                  Category: Institutional Relations
                </option>
                <option value="Transport & Logistics">
                  Category: Transport &amp; Logistics
                </option>
                <option value="Contingency">Category: Contingency</option>
              </select>
              <label className="flex items-center justify-between gap-2 h-[38px] px-3.5 rounded-full border border-dashed border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[12px] text-[var(--ds-text-muted)] cursor-pointer hover:border-[var(--ds-text-active)]">
                <span className="truncate">
                  {txReceiptFile
                    ? `Receipt: ${txReceiptFile.name}`
                    : "Attach receipt (image / PDF)"}
                </span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => setTxReceiptFile(e.target.files?.[0] ?? null)}
                />
                {txReceiptFile ? (
                  <button
                    type="button"
                    onClick={(ev) => {
                      ev.preventDefault();
                      setTxReceiptFile(null);
                    }}
                    className="text-[11px] text-[#b01601] bg-transparent border-0 cursor-pointer shrink-0"
                  >
                    Clear
                  </button>
                ) : (
                  <span className="text-[11px] font-medium text-[var(--ds-text-active)] shrink-0">
                    Browse
                  </span>
                )}
              </label>
            </div>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Context or purpose (e.g. Remaining funds from the election conducted by the Electoral Committee)..."
              className="w-full p-3 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px] resize-none"
            />
          </>
        ) : null}

        {kind === "university" ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={selectA || "Cairo"}
                onChange={(e) => setSelectA(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Cairo">Cairo</option>
                <option value="Giza">Giza</option>
                <option value="Alexandria">Alexandria</option>
                <option value="Mansoura">Mansoura</option>
                <option value="Tanta">Tanta</option>
                <option value="Zagazig">Zagazig</option>
                <option value="Assiut">Assiut</option>
                <option value="Beni Suef">Beni Suef</option>
                <option value="Ismailia">Ismailia</option>
                <option value="Other">Other</option>
              </select>
              <select
                value={selectB || "Public"}
                onChange={(e) => setSelectB(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Public">Public</option>
                <option value="Private">Private</option>
                <option value="Al-Azhar">Al-Azhar</option>
                <option value="National (Ahliya)">National (Ahliya)</option>
                <option value="International Branch">International Branch</option>
                <option value="Technological">Technological</option>
              </select>
              <input
                type="number"
                value={numberVal}
                onChange={(e) => setNumberVal(e.target.value)}
                placeholder="Est. students"
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={extraTextA}
                onChange={(e) => setExtraTextA(e.target.value)}
                placeholder="Nigerian student rep name"
                className="h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
              <input
                type="text"
                value={extraTextB}
                onChange={(e) => setExtraTextB(e.target.value)}
                placeholder="Phone or email"
                className="h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={univIntlOffice}
                onChange={(e) => setUnivIntlOffice(e.target.value)}
                placeholder="International Students Office / Wafedeen contact"
                className="h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
              <input
                type="text"
                value={univOpportunities}
                onChange={(e) => setUnivOpportunities(e.target.value)}
                placeholder="Scholarships or academic opportunities"
                className="h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
            </div>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Known student challenges or opportunities..."
              className="w-full p-3 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px] resize-none"
            />
          </>
        ) : null}

        {kind === "contact" ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={selectA || "Egyptian Universities"}
                onChange={(e) => setSelectA(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Nigerian Diplomatic Representation">
                  Nigerian Diplomatic Representation
                </option>
                <option value="Egyptian Universities">
                  Egyptian Universities
                </option>
                <option value="African Student Associations">
                  African Student Associations
                </option>
                <option value="Educational Organisations">
                  Educational Organisations
                </option>
                <option value="Government Institutions">
                  Government Institutions
                </option>
                <option value="NGOs">NGOs</option>
                <option value="Businesses">Businesses</option>
                <option value="Other Relevant Organisations">Other</option>
              </select>
              <select
                value={selectB || "Active"}
                onChange={(e) => setSelectB(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Active">Active</option>
                <option value="Prospective">Prospective</option>
                <option value="Follow-up Required">Follow-up Required</option>
                <option value="Dormant">Dormant</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={contactTrack}
                onChange={(e) => setContactTrack(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="General Partner">Track: General Partner</option>
                <option value="Embassy & Consular Visitation">Track: Embassy &amp; Consular Visitation</option>
                <option value="Al-Azhar Visitation">Track: Al-Azhar Visitation</option>
                <option value="Residency Queue Proposal">Track: Residency Queue Proposal</option>
                <option value="July AI Conference Outreach">Track: July AI Conference Outreach</option>
              </select>
              <select
                value={contactStage}
                onChange={(e) => setContactStage(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Identified">Stage: Identified</option>
                <option value="Initial Letter Sent">Stage: Initial Letter Sent</option>
                <option value="Follow-up Scheduled">Stage: Follow-up Scheduled</option>
                <option value="Meeting Confirmed">Stage: Meeting Confirmed</option>
                <option value="Active Partnership / Confirmed">Stage: Confirmed</option>
                <option value="Completed">Stage: Completed</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={extraTextA}
                onChange={(e) => setExtraTextA(e.target.value)}
                placeholder="Contact person"
                className="h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
              <input
                type="text"
                value={contactPosition}
                onChange={(e) => setContactPosition(e.target.value)}
                placeholder="Official position / title"
                className="h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="email"
                value={extraTextB}
                onChange={(e) => setExtraTextB(e.target.value)}
                placeholder="Official email"
                className="h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="Telephone"
                className="h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
              <input
                type="text"
                value={contactLocation}
                onChange={(e) => setContactLocation(e.target.value)}
                placeholder="City / Location"
                className="h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[11px] text-[var(--ds-text-muted)] px-1">
                  Next follow-up date
                </label>
                <input
                  type="date"
                  value={contactNextFollowUp}
                  onChange={(e) => setContactNextFollowUp(e.target.value)}
                  className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] text-[var(--ds-text-muted)] px-1">
                  Correspondence / Reference
                </label>
                <input
                  type="text"
                  value={contactCorrespondence}
                  onChange={(e) => setContactCorrespondence(e.target.value)}
                  placeholder="Letter ref or summary..."
                  className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
                />
              </div>
            </div>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Relationship notes..."
              className="w-full p-3 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px] resize-none"
            />
          </>
        ) : null}

        {kind === "case" ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={selectA || "Welfare Support"}
                onChange={(e) => setSelectA(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Welfare Support">Welfare Support</option>
                <option value="Accommodation">Accommodation</option>
                <option value="Academic / University">Academic</option>
                <option value="Documentation / Guidance">Documentation / Guidance</option>
                <option value="Financial Guidance">Financial Guidance</option>
                <option value="Diplomatic / Consular Referral">
                  Consular Referral
                </option>
                <option value="Complaint">Complaint</option>
                <option value="General Enquiry">General Enquiry</option>
              </select>
              <select
                value={selectB || "High"}
                onChange={(e) => setSelectB(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <select
                value={extraTextA || "Restricted — Welfare/Exec"}
                onChange={(e) => setExtraTextA(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Restricted — Welfare/Exec">
                  Welfare / Exec Only
                </option>
                <option value="Strictly Confidential — President/GenSec">
                  Strictly Confidential
                </option>
                <option value="Standard Internal">Standard Internal</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] text-[var(--ds-text-muted)] px-1">
                Next follow-up date (optional)
              </label>
              <input
                type="date"
                value={caseNextFollowUp}
                onChange={(e) => setCaseNextFollowUp(e.target.value)}
                className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
            </div>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Summary of student enquiry or issue..."
              className="w-full p-3 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px] resize-none"
            />
          </>
        ) : null}

        {kind === "meeting" ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={selectA || "Committee Meeting"}
                onChange={(e) => setSelectA(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Committee Meeting">Committee Meeting</option>
                <option value="Executive Council Meeting">
                  Executive Council Meeting
                </option>
                <option value="Student Consultation">
                  Student Consultation
                </option>
                <option value="General Meeting">General Meeting</option>
                <option value="Emergency Meeting">Emergency Meeting</option>
                <option value="Other">Other</option>
              </select>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
              <input
                type="text"
                value={extraTextA}
                onChange={(e) => setExtraTextA(e.target.value)}
                placeholder="Time (e.g. 6:00 PM)"
                className="h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
            </div>
            <input
              type="text"
              value={extraTextB}
              onChange={(e) => setExtraTextB(e.target.value)}
              placeholder="Location or Zoom/Meet link"
              className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
            />
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Topics to discuss (agenda)..."
              className="w-full p-3 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px] resize-none"
            />
          </>
        ) : null}

        {kind === "decision" ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={selectA || "Executive Council"}
                onChange={(e) => setSelectA(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Executive Council">Executive Council</option>
                <option value="Presidential Directive">Presidential Directive</option>
                <option value="Secretariat Resolution">Secretariat Resolution</option>
                <option value="General Assembly">General Assembly</option>
              </select>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
            </div>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Resolution details and rationale..."
              className="w-full p-3 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px] resize-none"
            />
          </>
        ) : null}

        {kind === "media" ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={selectA || "Official Announcements"}
                onChange={(e) => setSelectA(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Official Announcements">Official Announcements</option>
                <option value="Executive Updates">Executive Updates</option>
                <option value="Education and Scholarships">Education &amp; Scholarships</option>
                <option value="Student Information">Student Information</option>
                <option value="Welfare Information">Welfare Information</option>
                <option value="Events">Events</option>
                <option value="Press Releases">Press Releases</option>
                <option value="Institutional Statements">Institutional Statements</option>
                <option value="Community Updates">Community Updates</option>
              </select>
              <select
                value={selectB || "Awaiting Approval"}
                onChange={(e) => setSelectB(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Draft">Draft</option>
                <option value="Awaiting Approval">Awaiting Approval</option>
              </select>
              <select
                value={mediaStage}
                onChange={(e) => setMediaStage(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Idea">Stage: Idea</option>
                <option value="Filming">Stage: Filming</option>
                <option value="Editing">Stage: Editing</option>
                <option value="Ready">Stage: Ready</option>
                <option value="Posted">Stage: Posted</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <div className="text-[12px] font-medium text-[var(--ds-text-muted)]">
                Target Platforms
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Website",
                  "Instagram",
                  "TikTok",
                  "YouTube",
                  "LinkedIn",
                  "X (Twitter)",
                  "Facebook",
                  "WhatsApp Channels",
                ].map((plat) => (
                  <label
                    key={plat}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[11px] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={mediaPlatforms.includes(plat)}
                      onChange={() =>
                        setMediaPlatforms((prev) =>
                          prev.includes(plat)
                            ? prev.filter((p) => p !== plat)
                            : [...prev, plat]
                        )
                      }
                    />
                    <span>{plat}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-[12px] text-[var(--ds-text-primary)]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={mediaExecsTagged}
                  onChange={(e) => setMediaExecsTagged(e.target.checked)}
                />
                <span>Executives Tagged</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={mediaPrivacyVerified}
                  onChange={(e) => setMediaPrivacyVerified(e.target.checked)}
                />
                <span>Female-Event Privacy Verified (BTS / Voiceover only)</span>
              </label>
            </div>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Announcement copy, caption, or script..."
              className="w-full p-3 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px] resize-none"
            />
          </>
        ) : null}

        {kind === "capture" || kind === "handover" ? (
          <>
            {kind === "handover" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={extraTextA}
                  onChange={(e) => setExtraTextA(e.target.value)}
                  placeholder="Outgoing executive"
                  className="h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
                />
                <input
                  type="text"
                  value={extraTextB}
                  onChange={(e) => setExtraTextB(e.target.value)}
                  placeholder="Incoming executive"
                  className="h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
                />
              </div>
            ) : null}
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Details..."
              className="w-full p-3 rounded-[12px] border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px] resize-none"
            />
          </>
        ) : null}

        <div className="pt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            className={getButtonClasses({ variant: "ghost", size: "md" })}
            style={{ borderRadius: "var(--ds-btn-radius)" }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className={getButtonClasses({ variant: "primary", size: "md" })}
            style={{ borderRadius: "var(--ds-btn-radius)" }}
          >
            {busy ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
