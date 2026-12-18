"use client";

import { useEffect, useState } from "react";

/**
 * The area chosen with ?area=<slug>. Starts as null (the default view) so the
 * prerendered HTML and the first client render match, then reads the URL.
 */
export function useAreaParam(valid: readonly string[]) {
  const [area, setArea] = useState<string | null>(null);

  useEffect(() => {
    const a = new URLSearchParams(window.location.search).get("area");
    if (a && valid.includes(a)) setArea(a);
    // Read the URL once, on the first client render.
  }, []);

  const select = (next: string | null) => {
    setArea(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("area", next);
    else url.searchParams.delete("area");
    window.history.replaceState(null, "", url.pathname + url.search);
  };

  return [area, select] as const;
}

/** Click handler for a chip link: plain clicks filter in place, modified clicks open the link. */
export const onChip = (pick: () => void) => (e: React.MouseEvent<HTMLAnchorElement>) => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  pick();
};
