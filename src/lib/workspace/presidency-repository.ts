import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  createDatabaseRecordInSupabase,
  loadFinanceTransparencySummary,
  saveBlockToSupabase,
  updateRecordPropertyInSupabase,
  type FinanceTransparencyRow,
} from "./content-repository";
import type {
  BlockRecord,
  DatabasePropertyRecord,
  DatabaseRowRecord,
  DatabaseSchema,
  PropertyCellValue,
} from "./phase4-types";

export interface PresidencyDataBundle {
  schemasByTitle: Record<string, DatabaseSchema>;
  rowsByDbTitle: Record<string, DatabaseRowRecord[]>;
  priorityNotes: BlockRecord[];
  relationNamesByKey: Record<string, string[]>;
  financeSummary: FinanceTransparencyRow[];
  pledgesSummary: { count: number; totalEgp: number; pendingCount: number };
  debtSummary: { count: number; totalEgp: number; paidEgp: number; remainingEgp: number };
  intakeSummary: { openCount: number; urgentArrestCount: number };
}

const TARGET_DB_TITLES = [
  "Decisions and Resolutions Register",
  "Executive Task Register",
  "Executive Activity Reports",
  "Media, Announcements and Communications",
  "Meetings and Minutes",
  "Executive Directory",
  "Student Enquiries and Support Cases",
  "Projects, Programmes and Events",
] as const;

export function readPropText(row: DatabaseRowRecord, key: string): string {
  const val = row.values[key];
  if (typeof val === "string") return val;
  if (typeof val === "number") return String(val);
  if (Array.isArray(val)) return val.join(", ");
  if (val && typeof val === "object" && "start" in val) {
    return val.end ? `${val.start} to ${val.end}` : val.start;
  }
  return "";
}

export async function loadPresidencyData(
  workspaceId: string,
  officePageId?: string
): Promise<PresidencyDataBundle> {
  const empty: PresidencyDataBundle = {
    schemasByTitle: {},
    rowsByDbTitle: {},
    priorityNotes: [],
    relationNamesByKey: {},
    financeSummary: [],
    pledgesSummary: { count: 0, totalEgp: 0, pendingCount: 0 },
    debtSummary: { count: 0, totalEgp: 0, paidEgp: 0, remainingEgp: 0 },
    intakeSummary: { openCount: 0, urgentArrestCount: 0 },
  };
  if (!isSupabaseConfigured() || !workspaceId) return empty;

  const supabase = createSupabaseBrowserClient();

  const { data: dbs, error: dbErr } = await supabase
    .from("databases")
    .select("*")
    .eq("workspace_id", workspaceId)
    .in("title", [...TARGET_DB_TITLES])
    .is("deleted_at", null);

  if (dbErr || !dbs || dbs.length === 0) {
    return empty;
  }

  const dbIds = dbs.map((d) => String(d.id));

  const [
    { data: propRows },
    { data: recRows },
    { data: noteBlocks },
    financeSummary,
    { data: pledgeRows },
    { data: debtRows },
    { data: intakeRows },
  ] = await Promise.all([
    supabase
      .from("database_properties")
      .select("*")
      .in("database_id", dbIds)
      .is("deleted_at", null)
      .order("position", { ascending: true }),
    supabase
      .from("database_records")
      .select("*")
      .in("database_id", dbIds)
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
    officePageId
      ? supabase
          .from("blocks")
          .select("*")
          .eq("page_id", officePageId)
          .in("type", ["to_do", "text"])
          .is("deleted_at", null)
          .order("position", { ascending: true })
      : Promise.resolve({ data: [] as Record<string, unknown>[] }),
    loadFinanceTransparencySummary(workspaceId),
    supabase
      .from("donation_pledges")
      .select("amount_egp, status")
      .eq("workspace_id", workspaceId),
    supabase
      .from("inherited_debts")
      .select("total_amount_egp, amount_paid_egp, status")
      .eq("workspace_id", workspaceId),
    supabase
      .from("public_support_intake")
      .select("status, is_police_arrest")
      .eq("workspace_id", workspaceId),
  ]);

  const recIds = (recRows ?? []).map((r) => String(r.id));
  const [{ data: pvRows }, { data: relRows }] =
    recIds.length > 0
      ? await Promise.all([
          supabase
            .from("property_values")
            .select("*")
            .in("record_id", recIds),
          supabase
            .from("database_relations")
            .select("*")
            .in("source_record_id", recIds),
        ])
      : [
          { data: [] as Record<string, unknown>[] },
          { data: [] as Record<string, unknown>[] },
        ];

  const propsByDb = new Map<string, DatabasePropertyRecord[]>();
  const propById = new Map<string, DatabasePropertyRecord>();

  for (const p of propRows ?? []) {
    const rec: DatabasePropertyRecord = {
      id: String(p.id),
      databaseId: String(p.database_id),
      name: String(p.name),
      slug: String(p.slug),
      type: p.type as DatabasePropertyRecord["type"],
      position: String(p.position ?? "a0"),
      config: (p.config as DatabasePropertyRecord["config"]) ?? {},
    };
    propById.set(rec.id, rec);
    const arr = propsByDb.get(rec.databaseId) ?? [];
    arr.push(rec);
    propsByDb.set(rec.databaseId, arr);
  }

  const pvByRecord = new Map<string, Record<string, PropertyCellValue>>();
  for (const pv of pvRows ?? []) {
    const prop = propById.get(String(pv.property_id));
    if (!prop) continue;
    const rid = String(pv.record_id);
    const map = pvByRecord.get(rid) ?? {};

    if (prop.type === "number") {
      map[prop.name] =
        pv.value_number !== null && pv.value_number !== undefined
          ? Number(pv.value_number)
          : null;
    } else if (prop.type === "checkbox") {
      map[prop.name] =
        typeof pv.value_boolean === "boolean" ? pv.value_boolean : false;
    } else if (prop.type === "date") {
      map[prop.name] = pv.value_date_start
        ? {
            start: String(pv.value_date_start).slice(0, 10),
            end: pv.value_date_end ? String(pv.value_date_end).slice(0, 10) : null,
          }
        : null;
    } else if (prop.type === "multi_select") {
      map[prop.name] = Array.isArray(pv.value_json)
        ? (pv.value_json as string[])
        : [];
    } else {
      map[prop.name] =
        pv.value_text !== null && pv.value_text !== undefined
          ? String(pv.value_text)
          : null;
    }
    pvByRecord.set(rid, map);
  }

  const schemasByTitle: Record<string, DatabaseSchema> = {};
  const rowsByDbTitle: Record<string, DatabaseRowRecord[]> = {};
  const titleByDbId = new Map<string, string>();
  const titlePropByDbId = new Map<string, string>();

  for (const d of dbs) {
    const id = String(d.id);
    const title = String(d.title);
    const props = propsByDb.get(id) ?? [];
    titleByDbId.set(id, title);
    titlePropByDbId.set(
      id,
      props.find((p) => p.type === "title")?.name ?? "Name"
    );
    schemasByTitle[title] = {
      id,
      workspaceId,
      hostPageId: d.host_page_id ? String(d.host_page_id) : null,
      title,
      icon: String(d.icon ?? "database"),
      isInline: Boolean(d.is_inline),
      autoIdPrefix: d.auto_id_prefix ? String(d.auto_id_prefix) : null,
      properties: props,
      views: [],
    };
    rowsByDbTitle[title] = [];
  }

  const recordDisplayTitleById = new Map<string, string>();

  for (const r of recRows ?? []) {
    const dbId = String(r.database_id);
    const dbTitle = titleByDbId.get(dbId);
    if (!dbTitle) continue;
    const rid = String(r.id);
    const values = pvByRecord.get(rid) ?? {};
    const tProp = titlePropByDbId.get(dbId) ?? "Name";
    const tVal = values[tProp];
    if (typeof tVal === "string" && tVal.trim()) {
      recordDisplayTitleById.set(rid, tVal.trim());
    }
    rowsByDbTitle[dbTitle].push({
      id: rid,
      databaseId: dbId,
      pageId: String(r.page_id),
      autoId:
        r.auto_id !== null && r.auto_id !== undefined
          ? Number(r.auto_id)
          : null,
      position: String(r.position ?? "a0"),
      values,
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    });
  }

  // Resolve relation IDs into readable names
  const relationNamesByKey: Record<string, string[]> = {};
  for (const rel of relRows ?? []) {
    const srcId = String(rel.source_record_id);
    const prop = propById.get(String(rel.property_id));
    const targetId = String(rel.target_record_id);
    if (!prop) continue;
    const targetName = recordDisplayTitleById.get(targetId);
    if (!targetName) continue;
    const key = `${srcId}:${prop.name}`;
    if (!relationNamesByKey[key]) relationNamesByKey[key] = [];
    relationNamesByKey[key].push(targetName);
  }

  const priorityNotes: BlockRecord[] = (noteBlocks ?? []).map((b) => ({
    id: String(b.id),
    workspaceId: String(b.workspace_id),
    pageId: String(b.page_id),
    parentBlockId: b.parent_block_id ? String(b.parent_block_id) : null,
    type: b.type as BlockRecord["type"],
    position: String(b.position ?? "a0"),
    content: (b.content as BlockRecord["content"]) ?? {},
    format: (b.format as BlockRecord["format"]) ?? {},
    version: Number(b.version ?? 1),
    deletedAt: null,
  }));

  const pledgesSummary = (pledgeRows ?? []).reduce(
    (acc, p) => {
      const st = String((p as { status?: string | null }).status ?? "pending").toLowerCase();
      const isPending = st !== "fulfilled" && st !== "cancelled";
      return {
        count: acc.count + 1,
        totalEgp: acc.totalEgp + Number(p.amount_egp ?? 0),
        pendingCount: acc.pendingCount + (isPending ? 1 : 0),
      };
    },
    { count: 0, totalEgp: 0, pendingCount: 0 }
  );

  const debtSummary = (debtRows ?? []).reduce(
    (acc, d) => {
      const total = Number(d.total_amount_egp ?? 0);
      const paid = Number(d.amount_paid_egp ?? 0);
      return {
        count: acc.count + 1,
        totalEgp: acc.totalEgp + total,
        paidEgp: acc.paidEgp + paid,
        remainingEgp: acc.remainingEgp + Math.max(0, total - paid),
      };
    },
    { count: 0, totalEgp: 0, paidEgp: 0, remainingEgp: 0 }
  );

  const intakeSummary = (intakeRows ?? []).reduce(
    (acc, r) => {
      const st = String(r.status ?? "");
      const isOpen = st !== "Resolved" && st !== "Closed";
      return {
        openCount: acc.openCount + (isOpen ? 1 : 0),
        urgentArrestCount:
          acc.urgentArrestCount + (isOpen && Boolean(r.is_police_arrest) ? 1 : 0),
      };
    },
    { openCount: 0, urgentArrestCount: 0 }
  );

  return {
    schemasByTitle,
    rowsByDbTitle,
    priorityNotes,
    relationNamesByKey,
    financeSummary,
    pledgesSummary,
    debtSummary,
    intakeSummary,
  };
}

export async function updatePresidencyRecordField(
  workspaceId: string,
  schema: DatabaseSchema,
  row: DatabaseRowRecord,
  propName: string,
  value: PropertyCellValue
): Promise<void> {
  const prop = schema.properties.find((p) => p.name === propName);
  if (!prop) throw new Error(`Field "${propName}" not found`);
  await updateRecordPropertyInSupabase(
    row.id,
    row.pageId,
    workspaceId,
    prop,
    value
  );
}

export async function deletePresidencyRecord(
  recordId: string,
  pageId: string
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createSupabaseBrowserClient();
  const now = new Date().toISOString();
  const [{ error: rErr }, { error: pErr }] = await Promise.all([
    supabase
      .from("database_records")
      .update({ deleted_at: now })
      .eq("id", recordId),
    supabase.from("pages").update({ deleted_at: now }).eq("id", pageId),
  ]);
  if (rErr) throw new Error(rErr.message);
  if (pErr) throw new Error(pErr.message);
}

export async function createPresidencyDecision(input: {
  workspaceId: string;
  schema: DatabaseSchema;
  title: string;
  description: string;
  body: string;
  date: string;
}): Promise<void> {
  const created = await createDatabaseRecordInSupabase(
    input.schema,
    input.title.trim()
  );
  if (!created) throw new Error("Could not create decision");

  const updates: Promise<void>[] = [];
  if (input.description.trim()) {
    updates.push(
      updatePresidencyRecordField(
        input.workspaceId,
        input.schema,
        created,
        "Description",
        input.description.trim()
      )
    );
  }
  if (input.body) {
    updates.push(
      updatePresidencyRecordField(
        input.workspaceId,
        input.schema,
        created,
        "Decision-Making Body",
        input.body
      )
    );
  }
  updates.push(
    updatePresidencyRecordField(
      input.workspaceId,
      input.schema,
      created,
      "Approval Status",
      "Awaiting Approval"
    )
  );
  if (input.date) {
    updates.push(
      updatePresidencyRecordField(
        input.workspaceId,
        input.schema,
        created,
        "Date",
        { start: input.date, end: null }
      )
    );
  }
  await Promise.all(updates);
}

export async function createPresidencyMeeting(input: {
  workspaceId: string;
  schema: DatabaseSchema;
  title: string;
  meetingType: string;
  date: string;
  location: string;
  agenda: string;
}): Promise<void> {
  const created = await createDatabaseRecordInSupabase(
    input.schema,
    input.title.trim()
  );
  if (!created) throw new Error("Could not create meeting");

  const updates: Promise<void>[] = [];
  if (input.meetingType) {
    updates.push(
      updatePresidencyRecordField(
        input.workspaceId,
        input.schema,
        created,
        "Meeting Type",
        input.meetingType
      )
    );
  }
  if (input.date) {
    updates.push(
      updatePresidencyRecordField(
        input.workspaceId,
        input.schema,
        created,
        "Meeting Date",
        { start: input.date, end: null }
      )
    );
  }
  if (input.location.trim()) {
    updates.push(
      updatePresidencyRecordField(
        input.workspaceId,
        input.schema,
        created,
        "Location / Meeting Link",
        input.location.trim()
      )
    );
  }
  if (input.agenda.trim()) {
    updates.push(
      updatePresidencyRecordField(
        input.workspaceId,
        input.schema,
        created,
        "Agenda",
        input.agenda.trim()
      )
    );
  }
  await Promise.all(updates);
}

export async function savePriorityTodo(
  workspaceId: string,
  pageId: string,
  text: string,
  existing?: BlockRecord
): Promise<BlockRecord> {
  const block: BlockRecord = existing
    ? {
        ...existing,
        content: {
          ...existing.content,
          checked: !existing.content.checked,
        },
      }
    : {
        id: crypto.randomUUID(),
        workspaceId,
        pageId,
        parentBlockId: null,
        type: "to_do",
        position: `z${Date.now()}`,
        content: { runs: [{ text }], checked: false },
        format: {},
        version: 1,
        deletedAt: null,
      };
  await saveBlockToSupabase(block);
  return block;
}
