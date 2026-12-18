import { test, expect } from "@playwright/test";

test.describe("project page: integration-hub", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/work/integration-hub/");
  });

  test("headline, summary and title come from the copy", async ({ page }) => {
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toContainText("5,000 payments.");
    await expect(h1).toContainText("Exactly once.");
    await expect(page).toHaveTitle(/5,000 payments\. Exactly once\. \| Noor/);
    const desc = await page.locator('meta[name="description"]').getAttribute("content");
    expect(desc).toContain("One hub between a company's systems");
    await expect(page.locator("main")).toContainText("One hub between a company's systems");
  });

  test("meta line says where it is filed and what kind of build it is", async ({ page }) => {
    const meta = page.locator("[data-meta]");
    await expect(meta).toContainText("Filed under");
    await expect(meta.getByRole("link", { name: "Architecture" })).toHaveAttribute("href", "/areas/architecture/");
    await expect(meta).toContainText("Showcase build");
  });

  test("sections come in order with the code link, the stack and how I tested it", async ({ page }) => {
    const h2s = await page.locator("main article h2").allTextContents();
    expect(h2s.slice(0, 5)).toEqual(["Results", "What testing found", "How I tested it", "Screenshots", "Architecture"]);
    await expect(page.getByText("I ran it on my machine; the results are in the repo")).toBeVisible();
    await expect(page.getByRole("list", { name: "Stack" })).toContainText("Temporal");
    await expect(page.getByRole("link", { name: "See the code on GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/noorgx/integration-hub",
    );
  });

  test("shows exactly the results listed in show", async ({ page }) => {
    const items = page.getByRole("list", { name: "Results" }).getByRole("listitem");
    await expect(items).toHaveCount(4);
    for (const label of ["Inbox rows", "Invoices", "Dead letters", "End to end"]) {
      await expect(items.filter({ hasText: label })).toHaveCount(1);
    }
    await expect(items.filter({ hasText: "Inbox rows" })).toContainText("5,000 of 5,000");
  });

  test("findings are a numbered list", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "What testing found" })).toBeVisible();
    const n = await page.locator("article ol li").count();
    expect(n).toBeGreaterThanOrEqual(5);
  });

  test("screenshots have captions and link to the large image", async ({ page }) => {
    const figs = page.locator("figure");
    await expect(figs).toHaveCount(5);
    await expect(figs.first().locator("figcaption")).toHaveText("Operator view");
    await expect(figs.first().locator("a")).toHaveAttribute("href", "/img/integration-hub/01-operator.webp");
    await expect(figs.first().locator("img")).toHaveAttribute("src", "/img/integration-hub/01-operator-640.webp");
  });

  test("9 diagram tabs switch the image by click and ArrowRight", async ({ page }) => {
    const tabs = page.getByRole("tab");
    await expect(tabs).toHaveCount(9);
    const panel = page.getByRole("tabpanel");
    await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
    await expect(panel.locator("img")).toHaveAttribute("src", "/img/integration-hub/diagram-1.webp");
    await tabs.nth(0).focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(tabs.nth(1)).toBeFocused();
    await expect(panel.locator("img")).toHaveAttribute("src", "/img/integration-hub/diagram-2.webp");
    await tabs.nth(4).click();
    await expect(tabs.nth(4)).toHaveAttribute("aria-selected", "true");
    await expect(panel.locator("img")).toHaveAttribute("src", "/img/integration-hub/diagram-5.webp");
    await page.keyboard.press("End");
    await expect(tabs.nth(8)).toHaveAttribute("aria-selected", "true");
  });

  test("closing card has the call to action", async ({ page }) => {
    const bar = page.getByRole("region", { name: "Need something like this built?" });
    await expect(bar.getByRole("link", { name: "Hire me on Upwork" })).toBeVisible();
  });

  test("More in Architecture links the other projects, previous, next and the area, all to real pages", async ({ page, request }) => {
    const more = page.getByRole("region", { name: "More in Architecture" });
    await expect(more).toBeVisible();
    const cards = more.getByRole("list", { name: "Other projects" }).getByRole("listitem");
    await expect(cards).toHaveCount(3);
    await expect(more.getByRole("link", { name: /^Previous/ })).toHaveAttribute("href", /^\/work\/[a-z0-9-]+\/$/);
    await expect(more.getByRole("link", { name: /^Next/ })).toHaveAttribute("href", /^\/work\/[a-z0-9-]+\/$/);
    await expect(more.getByRole("link", { name: "All Architecture projects" })).toHaveAttribute("href", "/areas/architecture/");
    const hrefs = await more.getByRole("link").evaluateAll((els) => els.map((e) => e.getAttribute("href")!));
    expect(hrefs).not.toContain("/work/integration-hub/");
    for (const h of new Set(hrefs)) expect((await request.get(h)).status(), h).toBe(200);
  });

  test("fits a 390 px phone with no sideways scroll", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/work/integration-hub/");
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(w).toBeLessThanOrEqual(390);
  });
});

test("shopify theme: no empty number slot, no broken image", async ({ page }) => {
  await page.goto("/work/shopify-theme-performance-cro/");
  const items = page.getByRole("list", { name: "Results" }).getByRole("listitem");
  await expect(items).toHaveCount(2);
  for (const t of await items.allInnerTexts()) expect(t.trim().length).toBeGreaterThan(3);
  await page.waitForLoadState("load");
  const widths = await page.$$eval("img", (imgs) => imgs.map((i) => (i as HTMLImageElement).naturalWidth));
  expect(widths.length).toBeGreaterThan(0);
  for (const w of widths) expect(w).toBeGreaterThan(0);
});

test.describe("jigsolos is real work", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/work/jigsolos/");
  });

  test("meta line, no code link, no testing sections, no fact rows", async ({ page }) => {
    await expect(page.locator("[data-meta]")).toHaveText("My work as CTO at Jigsol.ai, 2025 to now");
    await expect(page.getByRole("link", { name: "See the code on GitHub" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "What testing found" })).toHaveCount(0);
    await expect(page.getByText("How I tested it")).toHaveCount(0);
    for (const t of ["Real work at Jigsol.ai", "Live product", "Showcase build"]) {
      await expect(page.locator("main").getByText(t)).toHaveCount(0);
    }
    await expect(page.getByRole("list", { name: "Stack" })).toContainText("PostgreSQL");
    await expect(page.getByRole("list", { name: "Results" }).getByRole("listitem")).toHaveCount(2);
  });

  test("each screenshot caption shows exactly once", async ({ page }) => {
    const captions = await page.locator("figcaption").allTextContents();
    expect(captions).toEqual(expect.arrayContaining(["jigsol.ai home", "Payroll feature page", "Rota planning feature page", "Pay & Bill feature page"]));
    const text = await page.locator("main").innerText();
    for (const c of captions) expect(text.split(c).length - 1, c).toBe(1);
  });

  test("one diagram shows without a tab bar", async ({ page }) => {
    await expect(page.getByRole("tab")).toHaveCount(0);
    await expect(page.locator('img[src="/static/jigsolos/architecture.webp"]')).toBeVisible();
  });

  test("Also by me lists the 5 selected projects", async ({ page }) => {
    const more = page.getByRole("region", { name: "Also by me" });
    const hrefs = await more.getByRole("list").getByRole("listitem").getByRole("heading").getByRole("link").evaluateAll((els) =>
      els.map((e) => e.getAttribute("href")),
    );
    expect(hrefs).toEqual([
      "/work/integration-hub/",
      "/work/cloud-posture/",
      "/work/billing-engine/",
      "/work/price-monitor/",
      "/work/defect-inspection/",
    ]);
  });

  test("breadcrumb is Home / JigsolOS", async ({ page }) => {
    const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(crumbs.getByRole("link")).toHaveCount(1);
    await expect(crumbs.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    await expect(crumbs).toContainText("JigsolOS");
  });
});

test("no project page repeats a screenshot caption", async ({ page }) => {
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).filter((p) => p.startsWith("/work/"));
  for (const path of paths) {
    await page.goto(path);
    // Each figure shows its caption once and nothing else: the alt text stays alt only.
    const figures = page.locator("figure");
    for (let i = 0; i < (await figures.count()); i++) {
      const caption = (await figures.nth(i).locator("figcaption").textContent())!.trim();
      expect((await figures.nth(i).innerText()).trim(), `${path}: ${caption}`).toBe(caption);
    }
  }
});
