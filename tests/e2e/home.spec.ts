import { test, expect } from "@playwright/test";
import { SITE } from "../../lib/site";

test("hero shows the headline, portrait, buttons and the Upwork stat", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(SITE.headline);
  const portrait = page.getByRole("img", { name: "Noor Zakaria", exact: true });
  await expect(portrait).toBeVisible();
  expect(await portrait.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  const hero = page.locator("main section").first();
  await expect(hero.getByRole("link", { name: "Hire me on Upwork" })).toHaveAttribute("href", SITE.upworkUrl);
  await expect(hero.getByRole("link", { name: "See the work" })).toHaveAttribute("href", "#work");
  await expect(page.getByRole("img", { name: "Low-poly 3D figure of Noor waving, among servers, a database, a phone, a padlock and a cloud" })).toBeVisible();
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

test("sidebar has All plus the 13 areas as chips with counts that sum to 52", async ({ page }) => {
  await page.goto("/");
  const region = page.getByRole("region", { name: "Browse by area" });
  await expect(region.getByRole("link", { name: /^All\s*52$/ })).toHaveAttribute("href", "/areas/");
  const links = region.getByRole("list", { name: "Areas" }).getByRole("link");
  await expect(links).toHaveCount(13);
  const hrefs = await links.evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(new Set(hrefs).size).toBe(13);
  for (const h of hrefs) expect(h).toMatch(/^\/areas\/[a-z-]+\/$/);
  const counts = await links.evaluateAll((els) => els.map((e) => Number(e.getAttribute("data-count"))));
  expect(counts.reduce((a, b) => a + b, 0)).toBe(52);
  for (let i = 0; i < 13; i++) await expect(links.nth(i)).toContainText(String(counts[i]));
});

test("an area chip filters the list in place and updates the URL", async ({ page }) => {
  await page.goto("/");
  const region = page.getByRole("region", { name: "Browse by area" });
  const chip = region.getByRole("link", { name: /^Shopify & ecommerce/ });
  await expect(chip).toHaveAttribute("href", "/areas/shopify-ecommerce/");
  await chip.click();
  await expect(page).toHaveURL(/\/\?area=shopify-ecommerce$/);
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  const items = page.locator("#work").getByRole("listitem");
  await expect(items).toHaveCount(4);
  for (const href of await items.getByRole("link", { name: /^Read more/ }).evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
    expect(href).toMatch(/^\/work\/[a-z0-9-]+\/$/);
  }
  await expect(page.locator("#work").getByRole("link", { name: "Open the Shopify & ecommerce page" })).toHaveAttribute(
    "href",
    "/areas/shopify-ecommerce/",
  );
  await region.getByRole("link", { name: /^All\s*52$/ }).click();
  await expect(items).toHaveCount(52);
  await expect(chip).toHaveAttribute("aria-pressed", "false");
});

test("loading /?area=mobile shows its 3 projects", async ({ page }) => {
  await page.goto("/?area=mobile");
  await expect(page.locator("#work").getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("region", { name: "Browse by area" }).getByRole("link", { name: /^Mobile/ })).toHaveAttribute("aria-pressed", "true");
});

test("recent work lists 5 to 8 projects, the selected ones first, each with a Read more link", async ({ page }) => {
  await page.goto("/");
  const items = page.locator("#work").getByRole("listitem");
  const n = await items.count();
  expect(n).toBeGreaterThanOrEqual(5);
  expect(n).toBeLessThanOrEqual(8);
  const slugs: string[] = [];
  for (let i = 0; i < n; i++) {
    const item = items.nth(i);
    const title = item.getByRole("heading", { level: 3 });
    await expect(title).not.toContainText(":");
    const more = item.getByRole("link", { name: /^Read more/ });
    const href = await more.getAttribute("href");
    expect(href).toMatch(/^\/work\/[a-z0-9-]+\/$/);
    await expect(title.getByRole("link")).toHaveAttribute("href", href!);
    slugs.push(href!.split("/")[2]);
  }
  expect(new Set(slugs).size).toBe(n);
  expect(slugs.slice(0, 5)).toEqual(["integration-hub", "cloud-posture", "billing-engine", "price-monitor", "defect-inspection"]);
  await expect(items.first()).toContainText("5,000 payments. Exactly once.");
});

test("recent work links show a focus outline", async ({ page }) => {
  await page.goto("/");
  const link = page.locator("#work").getByRole("link", { name: /^Read more/ }).first();
  await link.focus();
  const outline = await link.evaluate((el) => {
    const s = getComputedStyle(el);
    return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
  });
  expect(outline.style).not.toBe("none");
  expect(outline.width).toBeGreaterThan(0);
});

test("the yellow circle and the sideways rail are gone", async ({ page }) => {
  await page.goto("/");
  expect(await page.locator("ul").evaluateAll((els) => els.filter((e) => getComputedStyle(e).scrollSnapType.includes("x")).length)).toBe(0);
  await expect(page.locator("#work")).not.toContainText("Scroll to see more.");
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
