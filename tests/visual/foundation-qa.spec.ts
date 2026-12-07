import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "tests", "visual", "artifacts");

test.beforeAll(() => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
});

const HOMEPAGE_VIEWPORTS = [
  { name: "1440x900", width: 1440, height: 900, expectedH1: "80px" },
  { name: "1280x800", width: 1280, height: 800, expectedH1: "80px" },
  { name: "768x1024", width: 768, height: 1024, expectedH1: "64px" },
  { name: "390x844", width: 390, height: 844, expectedH1: "40px" },
  { name: "360x800", width: 360, height: 800, expectedH1: "40px" },
];

for (const vp of HOMEPAGE_VIEWPORTS) {
  test(`Homepage responsive & layout QA at ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto("/", { waitUntil: "networkidle" });

    const root = page.locator('[data-design-system="notion-neue"]');
    await expect(root).toBeVisible();

    const metrics = await page.evaluate(() => {
      const h1 = document.querySelector("h1");
      const header = document.querySelector("header");
      return {
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        h1Size: h1 ? getComputedStyle(h1).fontSize : null,
        headerH: header ? Math.round(header.getBoundingClientRect().height) : 0,
      };
    });

    expect(metrics.scrollW).toBeLessThanOrEqual(metrics.innerW);
    expect(metrics.h1Size).toBe(vp.expectedH1);
    expect(metrics.headerH).toBe(64);

    await page.screenshot({
      path: path.join(OUT_DIR, `homepage-${vp.name}.png`),
      fullPage: false,
    });
  });
}

test("Public navigation, Resources mega-menu, announcement dismiss, and footer language picker", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });

  // Dismiss announcement banner
  await page.getByRole("button", { name: "Close banner" }).click();
  await expect(page.getByRole("region", { name: "Announcement" })).toHaveCount(0);

  // Open Resources mega-menu
  await page.getByRole("button", { name: "Resources" }).click();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }).getByText("Notion for")
  ).toBeVisible();
  await page.screenshot({
    path: path.join(OUT_DIR, "public-resources-mega-menu.png"),
  });
  await page.keyboard.press("Escape");

  // Scroll to footer and open language picker
  const footer = page.getByRole("contentinfo");
  await footer.scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(OUT_DIR, "public-footer-1440x900.png") });
  await page.getByRole("button", { name: /English \(US\)/ }).click();
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.screenshot({ path: path.join(OUT_DIR, "public-language-picker.png") });
});

test("Public theme isolation across /pricing (classic-editorial) and /product/dev (developer-cobalt)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pricing", { waitUntil: "networkidle" });
  await expect(page.locator('[data-design-system="classic-editorial"]')).toBeVisible();
  await expect(page.getByText("$20")).toBeVisible();
  await page.getByRole("radio", { name: "Pay monthly" }).click();
  await expect(page.getByText("$24")).toBeVisible();

  await page.goto("/product/dev", { waitUntil: "networkidle" });
  await expect(page.locator('[data-design-system="developer-cobalt"]')).toBeVisible();
  const cobaltBg = await page
    .locator('[data-design-system="developer-cobalt"]')
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(cobaltBg).toBe("rgb(17, 24, 168)");
});

test("Authenticated workspace shell: 270px sidebar, 44px topbar, Light & Dark themes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/workspace", { waitUntil: "networkidle" });

  const shell = page.locator('[data-design-system="workspace-light"]');
  await expect(shell).toBeVisible();

  const lightMetrics = await page.evaluate(() => {
    const sidebar = document.querySelector('nav[aria-label="Sidebar"]');
    const topbar = document.querySelector('header[role="banner"]');
    const root = document.querySelector("[data-design-system]");
    return {
      sidebarW: sidebar ? Math.round(sidebar.getBoundingClientRect().width) : 0,
      topbarH: topbar ? Math.round(topbar.getBoundingClientRect().height) : 0,
      bg: root ? getComputedStyle(root).backgroundColor : null,
    };
  });

  expect(lightMetrics.sidebarW).toBe(270);
  expect(lightMetrics.topbarH).toBe(44);
  expect(lightMetrics.bg).toBe("rgb(255, 255, 255)");

  await page.screenshot({ path: path.join(OUT_DIR, "workspace-light-1440x900.png") });

  // Toggle Dark mode
  await page.getByRole("button", { name: "Switch to Dark mode" }).click();
  await expect(page.locator('[data-design-system="workspace-dark"]')).toBeVisible();
  const darkBg = await page
    .locator('[data-design-system="workspace-dark"]')
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(darkBg).toBe("rgb(25, 25, 25)");

  await page.screenshot({ path: path.join(OUT_DIR, "workspace-dark-1440x900.png") });
});
