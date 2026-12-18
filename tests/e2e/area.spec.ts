import { test, expect } from "@playwright/test";

const AREAS = [
  "ai-agents", "cloud-devops", "cybersecurity", "data-engineering", "architecture",
  "apis-payments", "workflow-automation", "full-stack", "shopify-ecommerce",
  "machine-learning", "qa-testing", "web-scraping", "mobile",
];

test.describe("area page: shopify-ecommerce", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/areas/shopify-ecommerce/");
  });

  test("banner has the area title, a credit link to the photo page, and the page title", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Shopify & ecommerce");
    const credit = page.getByRole("link", { name: /^Photo:/ });
    await expect(credit).toHaveAttribute("href", /^https:\/\/unsplash\.com\/photos\/.+/);
    await expect(page).toHaveTitle(/^Shopify & ecommerce \| Noor/);
    const desc = await page.locator('meta[name="description"]').getAttribute("content");
    expect(desc && desc.length).toBeGreaterThan(20);
    expect(desc).not.toContain("\n");
  });

  test("lists 4 projects, each row linking to its work page", async ({ page }) => {
    const rows = page.getByRole("list", { name: "Projects" }).getByRole("listitem");
    await expect(rows).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      await expect(rows.nth(i).getByRole("heading", { level: 2 }).getByRole("link")).toHaveAttribute(
        "href",
        /^\/work\/[a-z0-9-]+\/$/,
      );
      await expect(rows.nth(i).locator("[data-num]")).not.toBeEmpty();
    }
  });

  test("row titles stop at the first colon", async ({ page }) => {
    const titles = await page.getByRole("list", { name: "Projects" }).getByRole("heading", { level: 2 }).allTextContents();
    for (const t of titles) expect(t).not.toContain(":");
  });

  test("skills are shown as chips", async ({ page }) => {
    expect(await page.getByRole("list", { name: "Skills" }).getByRole("listitem").count()).toBeGreaterThanOrEqual(6);
  });

  test("banner text stays readable over the brightest possible photo", async ({ page }) => {
    // Worst case is a white photo: the overlay alone must keep white text at 4.5:1.
    const bg = await page.locator("[data-shade]").evaluate((el) => getComputedStyle(el).backgroundColor);
    const alpha = Number(/rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)/.exec(bg)?.[1] ?? 0);
    const lin = (c: number) => ((c / 255) ** 2.2);
    const under = 255 * (1 - alpha);
    const ratio = 1.05 / (lin(under) + 0.05);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  test("closes with the call to action", async ({ page }) => {
    await expect(page.getByRole("link", { name: "Hire me on Upwork" }).last()).toBeVisible();
  });
});

test("mobile area has 3 project rows", async ({ page }) => {
  await page.goto("/areas/mobile/");
  await expect(page.getByRole("list", { name: "Projects" }).getByRole("listitem")).toHaveCount(3);
});

test.describe("areas index", () => {
  test("lists 13 areas with counts that sum to 52", async ({ page }) => {
    await page.goto("/areas/");
    const cards = page.getByRole("list", { name: "Areas" }).getByRole("listitem");
    await expect(cards).toHaveCount(13);
    const counts = await cards.locator("[data-count]").evaluateAll((els) => els.map((e) => Number(e.getAttribute("data-count"))));
    expect(counts.reduce((a, b) => a + b, 0)).toBe(52);
    for (const slug of AREAS) {
      await expect(cards.locator(`a[href="/areas/${slug}/"]`).first()).toBeVisible();
    }
  });

  test("links to the JigsolOS real-work page", async ({ page }) => {
    await page.goto("/areas/");
    await expect(page.locator('main a[href="/work/jigsolos/"]').first()).toBeVisible();
  });
});

test.describe("mobile width 390", () => {
  test.use({ viewport: { width: 390, height: 800 } });
  for (const area of [...AREAS, ""]) {
    test(`/areas/${area} has no sideways scroll and every image loads`, async ({ page }) => {
      await page.goto(`/areas/${area ? area + "/" : ""}`);
      await page.waitForLoadState("load");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
      const widths = await page.locator("img").evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).naturalWidth));
      expect(widths.length).toBeGreaterThan(0);
      for (const w of widths) expect(w).toBeGreaterThan(0);
    });
  }
});
