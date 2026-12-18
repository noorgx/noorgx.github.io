import { test, expect } from "@playwright/test";

// Link prefetches fetch per-segment .txt files; a wrong export layout makes every one 404.
for (const path of ["/", "/areas/", "/areas/shopify-ecommerce/", "/work/integration-hub/", "/about/"]) {
  test(`${path} loads with no failed requests and no console errors`, async ({ page }) => {
    const failed: string[] = [];
    page.on("response", (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
    page.on("console", (m) => { if (m.type() === "error") failed.push(`console: ${m.text()}`); });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    // Scroll so links further down get prefetched too.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForLoadState("networkidle");
    expect(failed).toEqual([]);
  });
}
