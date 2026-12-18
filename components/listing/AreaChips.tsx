"use client";

import type { AreaInfo } from "@/lib/catalog";
import { onChip } from "./useAreaParam";

/**
 * "All" plus one chip per area. Each chip is a real link to its page, so it works
 * without JavaScript; with JavaScript a plain click filters the list in place.
 */
export function AreaChips({
  areas,
  total,
  allPressed,
  current,
  onAll,
  onArea,
}: {
  areas: Pick<AreaInfo, "slug" | "title" | "count">[];
  total: number;
  allPressed: boolean;
  current: string | null;
  onAll: () => void;
  onArea: (slug: string) => void;
}) {
  return (
    <div className="chips">
      <a href="/areas/" className="chip" aria-pressed={allPressed} onClick={onChip(onAll)}>
        All <small>{total}</small>
      </a>
      <ul aria-label="Areas" className="chips">
        {areas.map((a) => (
          <li key={a.slug}>
            <a
              href={`/areas/${a.slug}/`}
              className="chip"
              data-count={a.count}
              aria-pressed={current === a.slug}
              onClick={onChip(() => onArea(a.slug))}
            >
              {a.title} <small>{a.count}</small>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
