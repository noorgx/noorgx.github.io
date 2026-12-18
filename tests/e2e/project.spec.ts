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
  });

  test("fact box has the code link, the type and how I tested it", async ({ page }) => {
    const facts = page.getByRole("region", { name: "Project facts" });
    await expect(facts.getByRole("link", { name: /github\.com\/noorgx\/integration-hub/ })).toHaveAttribute(
      "href",
      "https://github.com/noorgx/integration-hub",
    );
    await expect(facts).toContainText("Showcase build");
    await expect(facts).toContainText("Temporal");
    await expect(page.getByText("How I tested it")).toBeVisible();
    await expect(page.getByText("I ran it on my machine; the results are in the repo")).toBeVisible();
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
    const n = await page.locator("ol li").count();
    expect(n).toBeGreaterThanOrEqual(5);
  });

  test("screenshots have captions and thumbs link to the large image", async ({ page }) => {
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

  test("closing bar has the yellow call to action", async ({ page }) => {
    const bar = page.getByRole("region", { name: "Need something like this built?" });
    await expect(bar.getByRole("link", { name: "Hire me on Upwork" })).toBeVisible();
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

test("jigsolos is real work", async ({ page }) => {
  await page.goto("/work/jigsolos/");
  const facts = page.getByRole("region", { name: "Project facts" });
  await expect(facts).toContainText("Real work at Jigsol.ai");
  await expect(facts).not.toContainText("Showcase build");
  await expect(facts.getByRole("link", { name: /github\.com/ })).toHaveCount(0);
  await expect(page.getByText("Live product", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What testing found" })).toHaveCount(0);
});
