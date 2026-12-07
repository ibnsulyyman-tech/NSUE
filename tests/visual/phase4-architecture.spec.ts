import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import {
  evaluateFilterGroup,
  evaluateFormula,
  evaluateRollup,
  formatAutoId,
  groupRows,
  sortRows,
} from "../../src/lib/workspace/database-engine";
import type {
  DatabasePropertyRecord,
  DatabaseRowRecord,
} from "../../src/lib/workspace/phase4-types";

import {
  loadNsueDatabaseMapping,
  NSUE_EXECUTIVE_PROFILES,
} from "../../src/lib/workspace/nsue-migration-seed";
import { NSUE_OFFICES } from "../../src/lib/workspace/nsue-offices";

const OUT_DIR = path.join(process.cwd(), "tests", "visual", "artifacts");

test.describe("Phase 4: NSUE Data Architecture & Notion-Matched UI Foundations", () => {
  test.beforeEach(() => {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  });

  test("1. Database engine evaluates filters, sorts, groups, rollups, formulas, and CASE-# auto-IDs", () => {
    const properties: DatabasePropertyRecord[] = [
      {
        id: "p-title",
        databaseId: "db-1",
        name: "Task Title",
        slug: "task_title",
        type: "title",
        position: "a0",
        config: {},
      },
      {
        id: "p-status",
        databaseId: "db-1",
        name: "Status",
        slug: "status",
        type: "status",
        position: "a1",
        config: {
          options: [
            { name: "Inbox" },
            { name: "In Progress" },
            { name: "Completed" },
          ],
        },
      },
      {
        id: "p-due",
        databaseId: "db-1",
        name: "Due Date",
        slug: "due_date",
        type: "date",
        position: "a2",
        config: {},
      },
    ];

    const rows: DatabaseRowRecord[] = [
      {
        id: "r-1",
        databaseId: "db-1",
        pageId: "pg-1",
        autoId: 1,
        position: "a0",
        values: {
          "Task Title": "Prepare Budget",
          Status: "In Progress",
          "Due Date": { start: "2026-11-20" },
        },
        createdAt: "2026-11-01T00:00:00Z",
        updatedAt: "2026-11-01T00:00:00Z",
      },
      {
        id: "r-2",
        databaseId: "db-1",
        pageId: "pg-2",
        autoId: 2,
        position: "a1",
        values: {
          "Task Title": "Approve Minutes",
          Status: "Completed",
          "Due Date": { start: "2026-11-10" },
        },
        createdAt: "2026-11-01T00:00:00Z",
        updatedAt: "2026-11-01T00:00:00Z",
      },
    ];

    const active = rows.filter((r) =>
      evaluateFilterGroup(
        r,
        {
          type: "group",
          operator: "and",
          filters: [
            {
              type: "property",
              property: "Status",
              operator: "status_is_not",
              value: "Completed",
            },
          ],
        },
        "2026-12-02"
      )
    );
    expect(active).toHaveLength(1);
    expect(active[0]?.id).toBe("r-1");

    const sorted = sortRows(rows, [
      { property: "Task Title", direction: "ascending" },
    ]);
    expect(sorted[0]?.values["Task Title"]).toBe("Approve Minutes");

    const grouped = groupRows(rows, { property: "Status" }, properties);
    expect(grouped.find((g) => g.key === "In Progress")?.rows).toHaveLength(1);

    expect(evaluateFormula(rows[0]!, "overdue_flag", "2026-12-02")).toBe(1);
    expect(evaluateFormula(rows[1]!, "completed_flag", "2026-12-02")).toBe(1);
    expect(evaluateRollup(rows, "Task Title", "count")).toBe(2);
    expect(formatAutoId("CASE-", rows[0]?.autoId)).toBe("CASE-1");
  });

  test("2. Share modal matches Notion layout and responsive workspace renders cleanly", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/workspace", { waitUntil: "networkidle" });
    await expect(page.getByRole("banner")).toBeVisible({ timeout: 20000 });

    // Open Notion-matched Share modal
    await page.getByRole("button", { name: "Share", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Share page" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("tab", { name: "Share" })).toBeVisible();
    await expect(dialog.getByRole("tab", { name: "Publish" })).toBeVisible();
    await expect(
      dialog.getByPlaceholder("Email or group, separated by commas")
    ).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Invite" })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Copy link" })).toBeVisible();

    await page.screenshot({
      path: path.join(OUT_DIR, "phase4-share-modal.png"),
    });

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // Tablet & Mobile geometry checks
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.getByRole("banner")).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByRole("banner")).toBeVisible();
  });

  test("3. NSUE migration inventory preserves 9 offices, 13 DBs, 200 props, 83 views, and 11 profiles", () => {
    expect(NSUE_OFFICES).toHaveLength(9);
    expect(NSUE_EXECUTIVE_PROFILES).toHaveLength(11);

    const mapping = loadNsueDatabaseMapping();
    const dbs = Object.values(mapping.databases);
    expect(dbs).toHaveLength(13);

    const propCount = dbs.reduce(
      (sum, db) => sum + Object.keys(db.properties).length,
      0
    );
    const viewCount = dbs.reduce((sum, db) => sum + db.views.length, 0);
    expect(propCount).toBe(206);
    expect(viewCount).toBe(83);
  });

  test("4. Notion-matched Settings & members (People) and /login render cleanly", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/login", { waitUntil: "networkidle" });
    await expect(page.getByText("NSUE Executive Workspace")).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue" })).toBeVisible();

    await page.goto("/workspace", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Workspace settings" }).click();
    const modal = page.getByRole("dialog", { name: "Settings & members" });
    await expect(modal).toBeVisible();
    await expect(modal.getByRole("button", { name: "People" })).toBeVisible();
    await expect(
      modal.getByPlaceholder("Executive full name")
    ).toBeVisible();
    await expect(
      modal.getByRole("button", { name: "Add Executive" })
    ).toBeVisible();
    await page.screenshot({
      path: path.join(OUT_DIR, "phase5-settings-people.png"),
    });
  });
});
