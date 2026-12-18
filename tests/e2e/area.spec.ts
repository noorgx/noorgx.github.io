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

  test("title, project count on the right, and the page title", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Shopify & ecommerce");
    await expect(page.locator("[data-total]")).toHaveText("4 projects");
    await expect(page).toHaveTitle(/^Shopify & ecommerce \| Noor/);
    const desc = await page.locator('meta[name="description"]').getAttribute("content");
    expect(desc && desc.length).toBeGreaterThan(20);
    expect(desc).not.toContain("\n");
  });

  test("lists 4 project cards, each linking to its work page", async ({ page }) => {
    const cards = page.getByRole("list", { name: "Projects" }).getByRole("listitem");
    await expect(cards).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      const card = cards.nth(i);
      const href = await card.getByRole("heading", { level: 2 }).getByRole("link").getAttribute("href");
      expect(href).toMatch(/^\/work\/[a-z0-9-]+\/$/);
      await expect(card.getByRole("link", { name: /^Read more/ })).toHaveAttribute("href", href!);
      await expect(card.locator("[data-num]")).not.toBeEmpty();
      await expect(card.locator("[data-sub]")).not.toBeEmpty();
    }
  });

  test("card titles stop at the first colon", async ({ page }) => {
    const titles = await page.getByRole("list", { name: "Projects" }).getByRole("heading", { level: 2 }).allTextContents();
    for (const t of titles) expect(t).not.toContain(":");
  });

  test("skills are shown as chips", async ({ page }) => {
    expect(await page.getByRole("list", { name: "Skills" }).getByRole("listitem").count()).toBeGreaterThanOrEqual(6);
  });

  test("cards sit in two columns on a wide screen, no photo banner", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const boxes = await page.getByRole("list", { name: "Projects" }).getByRole("listitem").evaluateAll((els) =>
      els.map((e) => e.getBoundingClientRect().x),
    );
    expect(new Set(boxes.map(Math.round)).size).toBe(2);
    await expect(page.locator("main img")).toHaveCount(0);
  });

  test("Other areas shows the other 12 areas and a link back to all areas", async ({ page }) => {
    const other = page.getByRole("region", { name: "Other areas" });
    const chips = other.getByRole("list").getByRole("link");
    await expect(chips).toHaveCount(12);
    const hrefs = await chips.evaluateAll((els) => els.map((e) => e.getAttribute("href")));
    expect(hrefs).not.toContain("/areas/shopify-ecommerce/");
    await expect(other.getByRole("link", { name: "All areas" })).toHaveAttribute("href", "/areas/");
  });

  test("breadcrumb is Home / Areas / Shopify & ecommerce", async ({ page }) => {
    const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(crumbs.getByRole("link")).toHaveCount(2);
    await expect(crumbs.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    await expect(crumbs.getByRole("link", { name: "Areas" })).toHaveAttribute("href", "/areas/");
    await expect(crumbs.locator('[aria-current="page"]')).toHaveText("Shopify & ecommerce");
  });

  test("closes with the call to action", async ({ page }) => {
    await expect(page.getByRole("link", { name: "Hire me on Upwork" }).last()).toBeVisible();
  });
});

test("mobile area has 3 project cards", async ({ page }) => {
  await page.goto("/areas/mobile/");
  await expect(page.getByRole("list", { name: "Projects" }).getByRole("listitem")).toHaveCount(3);
});

test.describe("areas index", () => {
  test("lists 13 area chips with counts that sum to 52, and all 52 project cards", async ({ page }) => {
    await page.goto("/areas/");
    const chips = page.locator("main").getByRole("list", { name: "Areas" }).getByRole("listitem");
    await expect(chips).toHaveCount(13);
    const counts = await chips.locator("[data-count]").evaluateAll((els) => els.map((e) => Number(e.getAttribute("data-count"))));
    expect(counts.reduce((a, b) => a + b, 0)).toBe(52);
    for (const slug of AREAS) {
      await expect(chips.locator(`a[href="/areas/${slug}/"]`).first()).toBeVisible();
    }
    await expect(page.getByRole("list", { name: "Projects" }).getByRole("listitem")).toHaveCount(52);
    await expect(page.locator("[data-total]")).toHaveText("52 projects");
  });

  test("a chip filters the cards in place and shows the area intro", async ({ page }) => {
    await page.goto("/areas/");
    await page.locator("main").getByRole("list", { name: "Areas" }).getByRole("link", { name: /^Mobile/ }).click();
    await expect(page).toHaveURL(/\/areas\/\?area=mobile$/);
    await expect(page.getByRole("list", { name: "Projects" }).getByRole("listitem")).toHaveCount(3);
    await expect(page.locator("[data-intro]")).not.toBeEmpty();
    await expect(page.getByRole("link", { name: "Open the Mobile page" })).toHaveAttribute("href", "/areas/mobile/");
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
      // Area pages are text cards now; any image that is there must load.
      for (const w of widths) expect(w).toBeGreaterThan(0);
    });
  }
});
