// Small text and list helpers shared by the listing pages, the home list and the footer.

/** Text before the first colon, so "Theme: Speed and CRO" reads "Theme". */
export const shortTitle = (title: string) => title.split(":")[0].trim();

/** First sentence of a summary, kept with its closing full stop. */
export function firstSentence(text: string): string {
  const m = /^[\s\S]*?[.!?](?=\s|$)/.exec(text.trim());
  return (m ? m[0] : text).trim();
}

type Listed = { slug: string; strong: boolean; area: string };

/** The selected projects in their order, then the next strong showcase projects in map order, up to max. */
export function recentWork(selected: string[], projects: Listed[], max = 8): string[] {
  const out = selected.slice(0, max);
  for (const p of projects) {
    if (out.length >= max) break;
    if (p.strong && p.area !== "real-work" && !out.includes(p.slug)) out.push(p.slug);
  }
  return out;
}

type ItemSource = {
  slug: string;
  area: string;
  title: string;
  headline: [string, string];
  summary: string;
  keyNumber: { value: string; meaning: string };
};

/** The fields a project list item or card shows. */
export function toItem(p: ItemSource) {
  return {
    slug: p.slug,
    area: p.area,
    title: shortTitle(p.title),
    sub: p.headline.join(" "),
    text: firstSentence(p.summary),
    num: { value: p.keyNumber.value, meaning: p.keyNumber.meaning },
  };
}

/** Previous and next slug in a list, wrapping around, so every project leads somewhere. */
export function neighbours(slugs: string[], slug: string): { prev: string | null; next: string | null } {
  const i = slugs.indexOf(slug);
  if (i < 0 || slugs.length < 2) return { prev: null, next: null };
  return { prev: slugs[(i - 1 + slugs.length) % slugs.length], next: slugs[(i + 1) % slugs.length] };
}
