import type { MetadataRoute } from "next";
import { AREAS } from "@/lib/content/types";
import { allProjects } from "@/lib/content/load";
import { SITE } from "@/lib/site";

// Required for metadata routes under output: export.
export const dynamic = "force-static";

// Static: no dates, so the export can prerender it.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/about/", "/areas/", ...AREAS.map((a) => `/areas/${a}/`), ...allProjects().map((p) => `/work/${p.slug}/`)];
  return paths.map((p) => ({ url: new URL(p, SITE.url).toString() }));
}
