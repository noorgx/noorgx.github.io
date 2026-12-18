import { test, expect } from "@playwright/test";
import { SITE } from "../../lib/site";

test("nav and footer carry the links and the one call to action", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const name of ["Work", "Areas", "About", "GitHub"]) {
    await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await expect(nav.getByRole("link", { name: "Hire me on Upwork" })).toHaveAttribute("href", SITE.upworkUrl);
  await expect(page.locator("footer").getByRole("link", { name: "Hire me on Upwork" })).toHaveAttribute("href", SITE.upworkUrl);
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe("rgb(246, 245, 241)");
});
