"use client";

import React, { useState } from "react";
import { Modal, getButtonClasses, useToast } from "@/components/ui";
import { createTypedRecord } from "@/lib/workspace/executive-repository";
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
  | "meeting";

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

  const reset = () => {
    setTitle("");
    setNotes("");
    setSelectA("");
    setSelectB("");
    setNumberVal("");
    setExtraTextA("");
    setExtraTextB("");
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
          "Start Date": { start: date, end: null },
          "Budget Estimate": numberVal ? Number(numberVal) : null,
          Description: notes,
        });
        showToast("Programme / event added");
      } else if (kind === "transaction") {
        const schema = schemasByTitle["Finance and Budget Records"];
        if (!schema) throw new Error("Finance register not found");
        await createTypedRecord(workspaceId, schema, title, {
          "Income / Expenditure": selectA || "Expenditure",
          Category: selectB || "Administration",
          Amount: numberVal ? Number(numberVal) : 0,
          Currency: extraTextA || "EGP",
          "Payment Method": extraTextB || "Cash",
          Date: { start: date, end: null },
          "Verification Status": "Awaiting Verification",
          "Financial Notes": notes,
        });
        showToast("Transaction recorded");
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
          "Contact Person": extraTextA,
          "Official Email": extraTextB,
          Notes: notes,
          "Last Contact Date": { start: date, end: null },
        });
        showToast("Partner contact added");
      } else if (kind === "case") {
        const schema = schemasByTitle["Student Enquiries and Support Cases"];
        if (!schema) throw new Error("Student Support register not found");
        await createTypedRecord(workspaceId, schema, title, {
          "Enquiry Category": selectA || "Welfare Support",
          Priority: selectB || "High",
          "Confidentiality Level":
            extraTextA || "Restricted — Welfare/Exec",
          "Date Received": { start: date, end: null },
          Description: notes,
        });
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
        await createTypedRecord(workspaceId, schema, title, {
          "Content Category": selectA || "Official Announcements",
          "Approval Status": selectB || "Awaiting Approval",
          "Draft Date": { start: date, end: null },
          Content: notes,
        });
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
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
            />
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={selectA || "Expenditure"}
                onChange={(e) => setSelectA(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Income">Income (Money in)</option>
                <option value="Expenditure">Expenditure (Money spent)</option>
              </select>
              <select
                value={selectB || "Administration"}
                onChange={(e) => setSelectB(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              >
                <option value="Administration">Administration</option>
                <option value="Education">Education</option>
                <option value="Welfare">Welfare</option>
                <option value="Events & Social">Events &amp; Social</option>
                <option value="Media & PR">Media &amp; PR</option>
                <option value="Institutional Relations">
                  Institutional Relations
                </option>
                <option value="Transport & Logistics">
                  Transport &amp; Logistics
                </option>
                <option value="Contingency">Contingency</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="number"
                required
                min="1"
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
              </select>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-[38px] px-3 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
            </div>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Receipt or payment notes..."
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
                <option value="NGOs">NGOs</option>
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
                type="email"
                value={extraTextB}
                onChange={(e) => setExtraTextB(e.target.value)}
                placeholder="Official email"
                className="h-[38px] px-3.5 rounded-full border border-[var(--ds-border-hairline)] bg-[var(--ds-bg-canvas)] text-[13px]"
              />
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
                <option value="Financial Guidance">Financial Guidance</option>
                <option value="Diplomatic / Consular Referral">
                  Consular Referral
                </option>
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

        {kind === "capture" || kind === "media" || kind === "handover" ? (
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
