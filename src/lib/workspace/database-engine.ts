// Phase 4: Generic Notion Database Engine (Filter, Sort, Group, Rollup, Formula, Auto-ID)

import type {
  DatabasePropertyRecord,
  DatabaseRowRecord,
  FilterGroup,
  FilterRule,
  GroupConfig,
  PropertyCellValue,
  RollupAggregation,
  SortRule,
} from "./phase4-types";

function toComparableString(val: PropertyCellValue): string {
  if (val === null || val === undefined) return "";
  if (Array.isArray(val)) return val.join(", ");
  if (typeof val === "object" && "start" in val) return val.start ?? "";
  return String(val);
}

function getDateStart(val: PropertyCellValue): string | null {
  if (!val) return null;
  if (typeof val === "string") return val;
  if (typeof val === "object" && !Array.isArray(val) && "start" in val) {
    return val.start ?? null;
  }
  return null;
}

function evaluateRule(
  row: DatabaseRowRecord,
  rule: FilterRule,
  todayIso: string
): boolean {
  const raw = row.values[rule.property];
  const str = toComparableString(raw);
  const target = rule.value !== undefined && rule.value !== null ? String(rule.value) : "";

  switch (rule.operator) {
    case "enum_is":
    case "status_is":
      return str === target;
    case "enum_is_not":
    case "status_is_not":
      return str !== target;
    case "text_contains":
      return str.toLowerCase().includes(target.toLowerCase());
    case "is_empty":
      return str.trim() === "" || (Array.isArray(raw) && raw.length === 0);
    case "is_not_empty":
      return str.trim() !== "" && (!Array.isArray(raw) || raw.length > 0);
    case "date_is_before": {
      const d = getDateStart(raw);
      if (!d) return false;
      const cmp = target === "today" || target === "" ? todayIso : target;
      return d.slice(0, 10) < cmp.slice(0, 10);
    }
    case "date_is_on_or_after": {
      const d = getDateStart(raw);
      if (!d) return false;
      const cmp = target === "today" || target === "" ? todayIso : target;
      return d.slice(0, 10) >= cmp.slice(0, 10);
    }
    default:
      return true;
  }
}

export function evaluateFilterGroup(
  row: DatabaseRowRecord,
  group: FilterGroup,
  todayIso = new Date().toISOString().slice(0, 10)
): boolean {
  if (!group.filters || group.filters.length === 0) return true;
  const results = group.filters.map((item) =>
    item.type === "group"
      ? evaluateFilterGroup(row, item, todayIso)
      : evaluateRule(row, item, todayIso)
  );
  return group.operator === "or"
    ? results.some(Boolean)
    : results.every(Boolean);
}

export function sortRows(
  rows: DatabaseRowRecord[],
  sorts: SortRule[]
): DatabaseRowRecord[] {
  if (!sorts || sorts.length === 0) return rows;
  return [...rows].sort((a, b) => {
    for (const sort of sorts) {
      const va = toComparableString(a.values[sort.property]);
      const vb = toComparableString(b.values[sort.property]);
      if (va === vb) continue;
      const cmp = va.localeCompare(vb, undefined, { numeric: true });
      return sort.direction === "descending" ? -cmp : cmp;
    }
    return 0;
  });
}

export interface RowGroup {
  key: string;
  label: string;
  rows: DatabaseRowRecord[];
}

export function groupRows(
  rows: DatabaseRowRecord[],
  groupConfig: GroupConfig | null | undefined,
  properties: DatabasePropertyRecord[]
): RowGroup[] {
  if (!groupConfig) {
    return [{ key: "__all__", label: "All", rows }];
  }
  const prop = properties.find((p) => p.name === groupConfig.property);
  const buckets = new Map<string, DatabaseRowRecord[]>();

  if (prop?.config.options) {
    for (const opt of prop.config.options) {
      buckets.set(opt.name, []);
    }
  }

  for (const row of rows) {
    const raw = row.values[groupConfig.property];
    const key = toComparableString(raw) || "No Value";
    const list = buckets.get(key) ?? [];
    list.push(row);
    buckets.set(key, list);
  }

  const groups: RowGroup[] = [];
  for (const [key, groupRowsList] of buckets.entries()) {
    if (groupConfig.hideEmptyGroups && groupRowsList.length === 0) continue;
    groups.push({ key, label: key, rows: groupRowsList });
  }
  return groups;
}

export function evaluateRollup(
  targetRows: DatabaseRowRecord[],
  targetPropertyName: string | undefined,
  aggregation: RollupAggregation
): number {
  if (aggregation === "count") return targetRows.length;
  if (!targetPropertyName) return targetRows.length;

  const vals = targetRows.map((r) => r.values[targetPropertyName]);
  switch (aggregation) {
    case "count_values":
      return vals.filter((v) => v !== null && v !== undefined && v !== "").length;
    case "checked":
      return vals.filter((v) => v === true || v === 1).length;
    case "sum":
      return vals.reduce<number>((acc, v) => acc + (typeof v === "number" ? v : Number(v) || 0), 0);
    case "avg": {
      const nums = vals.filter((v): v is number => typeof v === "number");
      if (nums.length === 0) return 0;
      return nums.reduce((a, b) => a + b, 0) / nums.length;
    }
    default:
      return targetRows.length;
  }
}

export function evaluateFormula(
  row: DatabaseRowRecord,
  expression: string,
  todayIso = new Date().toISOString().slice(0, 10)
): string | number | boolean {
  const status = toComparableString(row.values["Status"]);
  const dueDate = getDateStart(row.values["Due Date"]);
  const meetingDate = getDateStart(row.values["Meeting Date"] ?? row.values["Date"]);

  switch (expression) {
    case "completed_flag":
      return status === "Completed" ? 1 : 0;
    case "outstanding_flag":
      return status !== "Completed" && status !== "Cancelled" ? 1 : 0;
    case "overdue_flag":
      return Boolean(
        dueDate &&
          dueDate.slice(0, 10) < todayIso.slice(0, 10) &&
          status !== "Completed" &&
          status !== "Cancelled"
      )
        ? 1
        : 0;
    case "month_yyyy_mm":
      return meetingDate ? meetingDate.slice(0, 7) : "";
    default:
      return "";
  }
}

export function formatAutoId(prefix: string | null | undefined, autoId: number | null | undefined): string {
  if (autoId === null || autoId === undefined) return "";
  return `${prefix ?? ""}${autoId}`;
}
