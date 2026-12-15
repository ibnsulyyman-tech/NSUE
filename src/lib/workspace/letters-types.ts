export type OfficialLetterStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "rejected";

export interface OfficialLetterRecord {
  id: string;
  workspaceId: string;
  referenceNumber: string;
  sessionCode: string;
  sequenceNumber: number;
  letterDate: string;
  recipientName: string;
  recipientInstitution: string;
  recipientExtra: string;
  subject: string;
  bodyHtml: string;
  presidentName: string;
  generalSecretaryName: string;
  includeStamp: boolean;
  status: OfficialLetterStatus;
  isLocked: boolean;
  parentLetterId: string | null;
  versionNumber: number;
  createdBy: string | null;
  createdByName: string;
  submittedAt: string | null;
  presidentApprovedBy: string | null;
  presidentApprovedName: string | null;
  presidentApprovedAt: string | null;
  gsApprovedBy: string | null;
  gsApprovedName: string | null;
  gsApprovedAt: string | null;
  rejectedBy: string | null;
  rejectedByName: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  pdfStoragePath: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LetterAuditLogRecord {
  id: string;
  letterId: string;
  workspaceId: string;
  actorId: string | null;
  actorName: string;
  actorRole: string;
  action: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export function mapOfficialLetterRow(
  row: Record<string, unknown>
): OfficialLetterRecord {
  return {
    id: String(row.id),
    workspaceId: String(row.workspace_id),
    referenceNumber: String(row.reference_number),
    sessionCode: String(row.session_code ?? "26/27"),
    sequenceNumber: Number(row.sequence_number ?? 101),
    letterDate: String(row.letter_date ?? "").slice(0, 10),
    recipientName: String(row.recipient_name ?? ""),
    recipientInstitution: String(row.recipient_institution ?? ""),
    recipientExtra: String(row.recipient_extra ?? ""),
    subject: String(row.subject ?? ""),
    bodyHtml: String(row.body_html ?? ""),
    presidentName: String(row.president_name ?? "Com. Musami Umar Musami"),
    generalSecretaryName: String(
      row.general_secretary_name ?? "Com. Adam Ayinde Sulaiman"
    ),
    includeStamp: Boolean(row.include_stamp),
    status: (row.status as OfficialLetterStatus) ?? "draft",
    isLocked: Boolean(row.is_locked),
    parentLetterId: row.parent_letter_id ? String(row.parent_letter_id) : null,
    versionNumber: Number(row.version_number ?? 1),
    createdBy: row.created_by ? String(row.created_by) : null,
    createdByName: String(row.created_by_name ?? ""),
    submittedAt: row.submitted_at ? String(row.submitted_at) : null,
    presidentApprovedBy: row.president_approved_by
      ? String(row.president_approved_by)
      : null,
    presidentApprovedName: row.president_approved_name
      ? String(row.president_approved_name)
      : null,
    presidentApprovedAt: row.president_approved_at
      ? String(row.president_approved_at)
      : null,
    gsApprovedBy: row.gs_approved_by ? String(row.gs_approved_by) : null,
    gsApprovedName: row.gs_approved_name ? String(row.gs_approved_name) : null,
    gsApprovedAt: row.gs_approved_at ? String(row.gs_approved_at) : null,
    rejectedBy: row.rejected_by ? String(row.rejected_by) : null,
    rejectedByName: row.rejected_by_name ? String(row.rejected_by_name) : null,
    rejectedAt: row.rejected_at ? String(row.rejected_at) : null,
    rejectionReason: row.rejection_reason ? String(row.rejection_reason) : null,
    pdfStoragePath: row.pdf_storage_path ? String(row.pdf_storage_path) : null,
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapLetterAuditLogRow(
  row: Record<string, unknown>
): LetterAuditLogRecord {
  return {
    id: String(row.id),
    letterId: String(row.letter_id),
    workspaceId: String(row.workspace_id),
    actorId: row.actor_id ? String(row.actor_id) : null,
    actorName: String(row.actor_name ?? ""),
    actorRole: String(row.actor_role ?? ""),
    action: String(row.action ?? ""),
    details: (row.details as Record<string, unknown>) ?? {},
    createdAt: String(row.created_at ?? ""),
  };
}

export function formatOfficialLetterDate(isoDate: string): string {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(Date.UTC(y, m - 1, d));
  const day = date.getUTCDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";
  const month = date.toLocaleString("en-US", {
    month: "long",
    timeZone: "UTC",
  });
  return `${day}${suffix} ${month}, ${y}`;
}
