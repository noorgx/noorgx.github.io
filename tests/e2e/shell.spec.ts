import { test, expect } from "@playwright/test";
import { SITE } from "../../lib/site";

test("nav and footer carry the links and the one call to action", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const name of ["Work", "Areas", "About", "GitHub"]) {
    await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await expect(nav.getByRole("link", { name: "Hire me on Upwork" })).toHaveAttribute("href", SITE.upworkUrl);
  const footer = page.locator("footer");
  await expect(footer.getByRole("link", { name: "Hire me on Upwork" })).toHaveAttribute("href", SITE.upworkUrl);
  await expect(footer.getByRole("list", { name: "Areas" }).getByRole("link")).toHaveCount(13);
  await expect(footer.getByRole("list", { name: "Work" }).getByRole("link")).toHaveCount(5);
  await expect(footer.getByRole("list", { name: "General" }).getByRole("link", { name: "About" })).toHaveAttribute("href", "/about/");
});

test("listing pages sit on the pale blue page, article pages on white", async ({ page }) => {
  const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.goto("/areas/");
  expect(await bg()).toBe("rgb(235, 244, 250)");
  await page.goto("/work/integration-hub/");
  expect(await bg()).toBe("rgb(255, 255, 255)");
});

test("the nav marks the current section", async ({ page }) => {
  const nav = page.getByRole("navigation", { name: "Main" });
  const current = () => nav.locator('[aria-current="page"]');
  await page.goto("/work/integration-hub/");
  await expect(current()).toHaveText("Work");
  await page.goto("/areas/mobile/");
  await expect(current()).toHaveText("Areas");
  await page.goto("/about/");
  await expect(current()).toHaveText("About");
  await page.goto("/");
  await expect(current()).toHaveCount(0);
});

test("every breadcrumb link on sample pages returns 200", async ({ page, request }) => {
  for (const path of ["/areas/shopify-ecommerce/", "/work/integration-hub/", "/work/jigsolos/"]) {
    await page.goto(path);
    const hrefs = await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link").evaluateAll((els) =>
      els.map((e) => e.getAttribute("href")!),
    );
    expect(hrefs.length, path).toBeGreaterThan(0);
    for (const h of hrefs) expect((await request.get(h)).status(), `${path} -> ${h}`).toBe(200);
  }
});
