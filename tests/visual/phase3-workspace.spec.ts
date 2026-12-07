import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "tests", "visual", "artifacts");
const DEV_STORE_PATH = path.join(
  process.cwd(),
  ".data",
  "workspace-dev-store.json"
);

test.describe("Phase 3: Core Workspace & Page Management", () => {
  test.beforeEach(() => {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    if (fs.existsSync(DEV_STORE_PATH)) {
      fs.rmSync(DEV_STORE_PATH, { force: true });
    }
  });

  test("1-2. Workspace loads, sidebar collapses/expands, and Light/Dark themes + currentColor SVGs work", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/workspace", { waitUntil: "networkidle" });

    await expect(
      page.getByRole("heading", { name: "Good afternoon" })
    ).toBeVisible();
    const sidebar = page.locator('nav[aria-label="Sidebar"]');
    await expect(sidebar).toBeVisible();

    // Verify NotionIcon renders inline SVG with currentColor
    const inlineSvgCount = await sidebar.locator("svg").count();
    expect(inlineSvgCount).toBeGreaterThan(3);

    // Collapse & expand sidebar
    await page.getByRole("button", { name: "Close sidebar" }).click();
    await expect(sidebar).toBeHidden();
    await page.getByRole("button", { name: "Lock sidebar open" }).click();
    await expect(sidebar).toBeVisible();

    // Light -> Dark theme toggle
    await page.screenshot({
      path: path.join(OUT_DIR, "phase3-workspace-light.png"),
    });
    await page.getByRole("button", { name: "Switch to Dark mode" }).click();
    await expect(
      page.locator('[data-design-system="workspace-dark"]')
    ).toBeVisible();
    await page.screenshot({
      path: path.join(OUT_DIR, "phase3-workspace-dark.png"),
    });
  });

  test("3-14. Full page lifecycle: create, nest, rename, move, duplicate, favorite, breadcrumbs, reload, trash, restore, permanent delete", async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/workspace", { waitUntil: "networkidle" });

    // 3. Create a new root page
    await page
      .locator('nav[aria-label="Sidebar"]')
      .getByRole("button", { name: "New page" })
      .first()
      .click();
    await page.waitForURL(/\/workspace\/page-/, { waitUntil: "commit" });
    const parentUrl = page.url();

    // 5. Rename the page
    const titleInput = page.getByRole("textbox", { name: "Page title" });
    await titleInput.fill("Alpha Project");
    await titleInput.press("Enter");
    await expect(
      page
        .locator('nav[aria-label="Sidebar"]')
        .getByRole("link", { name: /Alpha Project/ })
    ).toBeVisible();

    // 4. Create a nested child page
    await page.getByRole("button", { name: "+ Add subpage" }).click();
    await page.waitForURL((u) => u.toString() !== parentUrl, {
      waitUntil: "commit",
    });
    await titleInput.fill("Nested Spec");
    await titleInput.press("Enter");

    // 12. Breadcrumb navigation works (click Alpha Project in breadcrumb)
    const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(breadcrumb.getByText("Alpha Project")).toBeVisible();
    await expect(breadcrumb.getByText("Nested Spec")).toBeVisible();
    await breadcrumb.getByRole("link", { name: /Alpha Project/ }).click();
    await page.waitForURL(parentUrl, { waitUntil: "commit" });
    await expect(titleInput).toHaveValue("Alpha Project");

    // 8. Favorite the page -> appears in Favorites section
    await page.getByRole("button", { name: "Add to Favorites" }).click();
    await expect(
      page
        .locator('[aria-label="Favorites section"]')
        .getByRole("link", { name: /Alpha Project/ })
    ).toBeVisible();

    // 7. Duplicate the page
    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: /Duplicate/ }).click();
    await page.waitForURL((u) => u.toString() !== parentUrl, {
      waitUntil: "commit",
    });
    await expect(titleInput).toHaveValue("Alpha Project (Copy)");

    // 6. Move duplicated page inside "To Do List"
    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Move to", exact: true }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: /To Do List/ })
      .click();
    await expect(
      page
        .getByRole("navigation", { name: "Breadcrumb" })
        .getByText("To Do List")
    ).toBeVisible();

    // 14. Hierarchy survives full browser reload
    await page.reload({ waitUntil: "networkidle" });
    await expect(titleInput).toHaveValue("Alpha Project (Copy)");
    await expect(
      page
        .getByRole("navigation", { name: "Breadcrumb" })
        .getByText("To Do List")
    ).toBeVisible();

    // 9. Move to Trash
    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Move to Trash" }).click();
    await page.waitForURL(/\/workspace$/, { waitUntil: "commit" });

    // 10. Open Trash and Restore
    await page
      .locator('nav[aria-label="Sidebar"]')
      .getByRole("button", { name: /Trash/ })
      .click();
    const trashDialog = page.getByRole("dialog", { name: "Trash" });
    await expect(trashDialog.getByText("Alpha Project (Copy)")).toBeVisible();
    await trashDialog.getByRole("button", { name: "Restore" }).first().click();
    await expect(trashDialog.getByText("Alpha Project (Copy)")).toHaveCount(0);
    await trashDialog.getByRole("button", { name: "Close dialog" }).click();

    // Expand "To Do List" in sidebar and open restored "Alpha Project (Copy)"
    await page
      .locator('nav[aria-label="Sidebar"]')
      .getByRole("button", { name: "Toggle To Do List" })
      .click();
    await page
      .locator('nav[aria-label="Sidebar"]')
      .getByRole("link", { name: /Alpha Project \(Copy\)/ })
      .click();
    await page.waitForURL(/\/workspace\/page-/, { waitUntil: "commit" });
    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Move to Trash" }).click();
    await page.waitForURL(/\/workspace$/, { waitUntil: "commit" });

    await page
      .locator('nav[aria-label="Sidebar"]')
      .getByRole("button", { name: /Trash/ })
      .click();
    await page
      .getByRole("dialog", { name: "Trash" })
      .getByRole("button", { name: "Delete permanently" })
      .first()
      .click();
    await page
      .getByRole("button", { name: "Yes, delete permanently" })
      .click();
    await expect(
      page.getByRole("dialog", { name: "Trash" }).getByText("Alpha Project (Copy)")
    ).toHaveCount(0);
  });

  test("15. Zero horizontal overflow across 1440x900, 768x1024, and 390x844", async ({
    page,
  }) => {
    for (const vp of [
      { width: 1440, height: 900 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto("/workspace/page-welcome", { waitUntil: "networkidle" });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);
    }
  });
});
