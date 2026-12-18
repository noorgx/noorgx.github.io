import { test, expect } from "@playwright/test";
import { SITE } from "../../lib/site";

test("hero shows the headline, portrait, buttons and the Upwork stat", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(SITE.headline);
  const portrait = page.getByRole("img", { name: "Noor", exact: true });
  await expect(portrait).toBeVisible();
  expect(await portrait.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  const hero = page.locator("main section").first();
  await expect(hero.getByRole("link", { name: "Hire me on Upwork" })).toHaveAttribute("href", SITE.upworkUrl);
  await expect(hero.getByRole("link", { name: "See the work" })).toHaveAttribute("href", "#work");
  await expect(hero.getByText(SITE.upworkStat)).toBeVisible();
  await expect(hero.getByText("I built myself, from phone agents to payment systems", { exact: false })).toBeVisible();
});

test("four proof items each link to a work page", async ({ page }) => {
  await page.goto("/");
  const links = page.getByRole("region", { name: "Proof" }).getByRole("link");
  await expect(links).toHaveCount(4);
  for (const href of await links.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
    expect(href).toMatch(/^\/work\/[a-z0-9-]+\/$/);
  }
  await expect(links.first()).toContainText("5,000");
});

test("areas band has All plus 13 area buttons with counts", async ({ page }) => {
  await page.goto("/");
  const links = page.getByRole("region", { name: "What do you need built?" }).getByRole("link");
  await expect(links).toHaveCount(14);
  await expect(links.first()).toHaveText(/All\s*52/);
  await expect(links.first()).toHaveAttribute("href", "/areas/");
  const hrefs = await links.evaluateAll((els) => els.slice(1).map((e) => e.getAttribute("href")));
  expect(new Set(hrefs).size).toBe(13);
  for (const h of hrefs) expect(h).toMatch(/^\/areas\/[a-z-]+\/$/);
  const counts = await links.evaluateAll((els) => els.slice(1).map((e) => Number(e.querySelector("small")?.textContent)));
  expect(counts.reduce((a, b) => a + b, 0)).toBe(52);
});

test("rail panels are reachable with Tab and show a focus outline", async ({ page }) => {
  await page.goto("/");
  const panels = page.locator("#work").getByRole("link");
  await expect(panels).toHaveCount(5);
  for (const href of await panels.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
    expect(href).toMatch(/^\/work\/[a-z0-9-]+\/$/);
  }
  await panels.first().focus();
  for (let i = 0; i < 5; i++) {
    const panel = panels.nth(i);
    await expect(panel).toBeFocused();
    const outline = await panel.evaluate((el) => {
      const s = getComputedStyle(el);
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
    });
    expect(outline.style).not.toBe("none");
    expect(outline.width).toBeGreaterThan(0);
    await expect(panel).toBeInViewport();
    // Each panel has exactly one tab stop, so Tab moves to the next panel.
    if (i < 4) await page.keyboard.press("Tab");
  }
  const rail = page.locator("#work").getByRole("list");
  expect(await rail.evaluate((el) => getComputedStyle(el).scrollSnapType)).toContain("x mandatory");
});

test("Jigsol block lists four facts and links to the case study", async ({ page }) => {
  await page.goto("/");
  const block = page.getByRole("region", { name: "CTO at Jigsol.ai, 2025 to now." });
  await expect(block.getByRole("listitem")).toHaveCount(4);
  await expect(block.getByRole("link")).toHaveAttribute("href", "/work/jigsolos/");
});

test("no horizontal scroll at 390 px, headline fits", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const h1 = await page.getByRole("heading", { level: 1 }).boundingBox();
  expect(h1!.x + h1!.width).toBeLessThanOrEqual(390);
});

test("nothing animates on load", async ({ page }) => {
  await page.goto("/");
  const animated = await page.evaluate(() => document.getAnimations().length);
  expect(animated).toBe(0);
});
