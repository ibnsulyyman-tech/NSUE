import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  createDatabaseRecordInSupabase,
  loadFinanceTransparencySummary,
  updateRecordPropertyInSupabase,
  type FinanceTransparencyRow,
} from "./content-repository";
import type {
  DatabasePropertyRecord,
  DatabaseRowRecord,
  DatabaseSchema,
  PropertyCellValue,
} from "./phase4-types";

export type OfficeWorkspaceRole =
  | "general_secretary"
  | "education"
  | "pro"
  | "finance"
  | "international"
  | "women_affairs"
  | "social"
  | "sports"
  | "student_support";

export interface ExecutiveDataBundle {
  schemasByTitle: Record<string, DatabaseSchema>;
  rowsByDbTitle: Record<string, DatabaseRowRecord[]>;
  relationNamesByKey: Record<string, string[]>;
  financeSummary: FinanceTransparencyRow[];
  pledgesSummary: { count: number; totalEgp: number; pendingCount: number };
}

const ALL_EXECUTIVE_DB_TITLES = [
  "Executive Task Register",
  "Executive Activity Reports",
  "Projects, Programmes and Events",
  "Decisions and Resolutions Register",
  "Meetings and Minutes",
  "Media, Announcements and Communications",
  "NSUE — Administrative Quick Capture",
  "Handover Register",
  "Egyptian Universities and Nigerian Student Representation",
  "Institutional Relations and Contacts",
  "Finance and Budget Records",
  "Student Enquiries and Support Cases",
  "Executive Directory",
] as const;

export function readField(row: DatabaseRowRecord, key: string): string {
  const val = row.values[key];
  if (typeof val === "string") return val;
  if (typeof val === "number") return String(val);
  if (typeof val === "boolean") return val ? "Yes" : "No";
  if (Array.isArray(val)) {
    return val
      .map((item) =>
        typeof item === "string"
          ? item
          : item && typeof item === "object" && "filename" in item
            ? String(item.filename)
            : ""
      )
      .filter(Boolean)
      .join(", ");
  }
  if (val && typeof val === "object" && "start" in val) {
    return val.end ? `${val.start} to ${val.end}` : val.start;
  }
  return "";
}

export async function loadGeneralDashboardData(
  workspaceId: string
): Promise<ExecutiveDataBundle> {
  const empty: ExecutiveDataBundle = {
    schemasByTitle: {},
    rowsByDbTitle: {},
    relationNamesByKey: {},
    financeSummary: [],
    pledgesSummary: { count: 0, totalEgp: 0, pendingCount: 0 },
  };
  if (!isSupabaseConfigured() || !workspaceId) return empty;

  const supabase = createSupabaseBrowserClient();
  const sharedTitles = [
    "Executive Task Register",
    "Meetings and Minutes",
    "Projects, Programmes and Events",
    "Decisions and Resolutions Register",
    "Media, Announcements and Communications",
    "Executive Directory",
  ];

  const { data: dbs, error: dbErr } = await supabase
    .from("databases")
    .select("*")
    .eq("workspace_id", workspaceId)
    .in("title", sharedTitles)
    .is("deleted_at", null);

  if (dbErr || !dbs || dbs.length === 0) return empty;

  const dbIds = dbs.map((d) => String(d.id));
  const [{ data: propRows }, { data: recRows }, financeSummary] =
    await Promise.all([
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
      loadFinanceTransparencySummary(workspaceId),
    ]);

  const recIds = (recRows ?? []).map((r) => String(r.id));
  const [{ data: pvRows }, { data: relRows }] =
    recIds.length > 0
      ? await Promise.all([
          supabase.from("property_values").select("*").in("record_id", recIds),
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
    } else if (prop.type === "multi_select" || prop.type === "file") {
      map[prop.name] = Array.isArray(pv.value_json)
        ? (pv.value_json as PropertyCellValue)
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

  return {
    schemasByTitle,
    rowsByDbTitle,
    relationNamesByKey,
    financeSummary,
    pledgesSummary: { count: 0, totalEgp: 0, pendingCount: 0 },
  };
}

export async function loadExecutiveWorkspaceData(
  workspaceId: string,
  includeFinance = false
): Promise<ExecutiveDataBundle> {
  const empty: ExecutiveDataBundle = {
    schemasByTitle: {},
    rowsByDbTitle: {},
    relationNamesByKey: {},
    financeSummary: [],
    pledgesSummary: { count: 0, totalEgp: 0, pendingCount: 0 },
  };
  if (!isSupabaseConfigured() || !workspaceId) return empty;

  const supabase = createSupabaseBrowserClient();

  const { data: dbs, error: dbErr } = await supabase
    .from("databases")
    .select("*")
    .eq("workspace_id", workspaceId)
    .in("title", [...ALL_EXECUTIVE_DB_TITLES])
    .is("deleted_at", null);

  if (dbErr || !dbs || dbs.length === 0) {
    return empty;
  }

  const dbIds = dbs.map((d) => String(d.id));

  const [{ data: propRows }, { data: recRows }, financeSummary, pledgeRes] =
    await Promise.all([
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
      includeFinance
        ? loadFinanceTransparencySummary(workspaceId)
        : Promise.resolve([] as FinanceTransparencyRow[]),
      includeFinance
        ? supabase
            .from("donation_pledges")
            .select("amount_egp, status")
            .eq("workspace_id", workspaceId)
        : Promise.resolve({
            data: [] as Array<{ amount_egp: number; status?: string }>,
          }),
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
    } else if (prop.type === "multi_select" || prop.type === "file") {
      map[prop.name] = Array.isArray(pv.value_json)
        ? (pv.value_json as PropertyCellValue)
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

  const pledgeRows = (pledgeRes?.data ?? []) as Array<{
    amount_egp: number;
    status?: string | null;
  }>;
  const pledgesSummary = pledgeRows.reduce(
    (acc, p) => {
      const st = String(p.status ?? "pending").toLowerCase();
      const isPending = st !== "fulfilled" && st !== "cancelled";
      return {
        count: acc.count + 1,
        totalEgp: acc.totalEgp + Number(p.amount_egp ?? 0),
        pendingCount: acc.pendingCount + (isPending ? 1 : 0),
      };
    },
    { count: 0, totalEgp: 0, pendingCount: 0 }
  );

  return {
    schemasByTitle,
    rowsByDbTitle,
    relationNamesByKey,
    financeSummary,
    pledgesSummary,
  };
}

export async function setRecordFields(
  workspaceId: string,
  schema: DatabaseSchema,
  row: DatabaseRowRecord,
  fields: Record<string, PropertyCellValue>
): Promise<void> {
  const updates: Promise<void>[] = [];
  for (const [name, val] of Object.entries(fields)) {
    const prop = schema.properties.find((p) => p.name === name);
    if (!prop) continue;
    updates.push(
      updateRecordPropertyInSupabase(row.id, row.pageId, workspaceId, prop, val)
    );
  }
  await Promise.all(updates);
}

export async function createTypedRecord(
  workspaceId: string,
  schema: DatabaseSchema,
  title: string,
  fields: Record<string, PropertyCellValue>,
  sensitivityLevel?: "standard" | "women_affairs_private" | "strictly_confidential"
): Promise<DatabaseRowRecord> {
  const created = await createDatabaseRecordInSupabase(schema, title.trim());
  if (!created) throw new Error("Could not save item");
  await setRecordFields(workspaceId, schema, created, fields);
  if (sensitivityLevel && sensitivityLevel !== "standard" && isSupabaseConfigured()) {
    const supabase = createSupabaseBrowserClient();
    await supabase
      .from("database_records")
      .update({ sensitivity_level: sensitivityLevel })
      .eq("id", created.id);
  }
  return created;
}

export async function softDeleteTypedRecord(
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
