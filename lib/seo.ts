import type { Metadata } from "next";
import { SITE } from "./site";

/** Metadata for one page: title, description, canonical URL and its own preview image. */
export function pageMeta({ title, description, path, image }: { title?: string; description: string; path: string; image: string }): Metadata {
  const url = new URL(path, SITE.url).toString();
  const og = { url: image, width: 1200, height: 630 };
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, siteName: SITE.name, title: title ?? SITE.headline, description, images: [og] },
    twitter: { card: "summary_large_image", title: title ?? SITE.headline, description, images: [image] },
  };
}

/** Path of the generated preview image for a page key ("home", "about", "area-<slug>", "work-<slug>"). */
export const ogImage = (key: string) => `/og/${key}.png`;
