"use client";

import Link from "next/link";
import type { AreaInfo } from "@/lib/catalog";
import { AreaChips } from "./AreaChips";
import { ProjectItem, type Item } from "./ProjectItem";
import { useAreaParam } from "./useAreaParam";
import styles from "./Listing.module.css";

/** Areas index body: area chips that filter the grid of every project card in place. */
export function AreasGrid({ areas, items }: { areas: AreaInfo[]; items: Item[] }) {
  const [area, select] = useAreaParam(areas.map((a) => a.slug));
  const picked = areas.find((a) => a.slug === area);
  const shown = picked ? items.filter((i) => i.area === picked.slug) : items;

  return (
    <>
      <div className={`inset ${styles.filter}`}>
        <AreaChips
          areas={areas}
          total={items.length}
          allPressed={!picked}
          current={picked ? picked.slug : null}
          onAll={() => select(null)}
          onArea={(slug) => select(slug)}
        />
        <div aria-live="polite" className={styles.picked}>
          {picked && (
            <>
              <h2 className={styles.pickedTitle}>{picked.title}</h2>
              <div data-intro>
                {picked.intro.split("\n").map((line) => (
                  <p key={line} className={styles.intro}>{line}</p>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <ul className={styles.grid} aria-label="Projects">
        {shown.map((item) => (
          <ProjectItem key={item.slug} item={item} level={3} />
        ))}
      </ul>
      {picked && (
        <div className="inset">
          <Link href={`/areas/${picked.slug}/`} className={`more ${styles.open}`}>
            Open the {picked.title} page
          </Link>
        </div>
      )}
    </>
  );
}
