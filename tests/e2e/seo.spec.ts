import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { SITE } from "../../lib/site";

const sitemapPaths = () =>
  [...readFileSync("out/sitemap.xml", "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);

test("sitemap lists home, about, areas index, 13 areas and 53 projects", () => {
  const paths = sitemapPaths();
  expect(paths).toHaveLength(1 + 1 + 1 + 13 + 53);
  expect(new Set(paths).size).toBe(paths.length);
});

test("every sitemap page loads with its own title, description and preview image", async ({ page, request }) => {
  const titles = new Set<string>();
  for (const path of sitemapPaths()) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    const title = await page.title();
    expect(titles.has(title), `duplicate title on ${path}: ${title}`).toBe(false);
    titles.add(title);
    await expect(page.locator('meta[name="description"]'), path).toHaveAttribute("content", /.{20,}/);
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(og, path).toBeTruthy();
    const img = await request.get(new URL(og!).pathname);
    expect(img.status(), `${path} og:image ${og}`).toBe(200);
  }
});

test("home has one Person record linking Upwork and GitHub", async ({ page }) => {
  await page.goto("/");
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(blocks).toHaveLength(1);
  const data = JSON.parse(blocks[0]);
  expect(data["@type"]).toBe("Person");
  expect(data.sameAs).toEqual(expect.arrayContaining([SITE.upworkUrl, SITE.githubUrl]));
});

test("robots.txt points to the sitemap", async ({ request }) => {
  const txt = await (await request.get("/robots.txt")).text();
  expect(txt).toContain(`Sitemap: ${SITE.url}/sitemap.xml`);
});

test("unknown pages show the 404 page", async ({ page }) => {
  await page.goto("/nope/");
  await expect(page.getByRole("heading", { name: "This page does not exist." })).toBeVisible();
});
