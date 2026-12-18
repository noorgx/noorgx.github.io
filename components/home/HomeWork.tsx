"use client";

import Link from "next/link";
import type { AreaInfo } from "@/lib/catalog";
import { AreaChips } from "../listing/AreaChips";
import { ProjectItem, type Item } from "../listing/ProjectItem";
import { useAreaParam } from "../listing/useAreaParam";
import styles from "./HomeWork.module.css";

type Props = {
  areas: Pick<AreaInfo, "slug" | "title" | "count">[];
  all: Item[];
  recent: Item[];
  children: React.ReactNode;
};

/** Home body: the project list on the left; area chips (a filter for that list) and the proof on the right. */
export function HomeWork({ areas, all, recent, children }: Props) {
  const valid = ["all", ...areas.map((a) => a.slug)];
  const [area, select] = useAreaParam(valid);
  const picked = areas.find((a) => a.slug === area);
  const items = area === "all" ? all : picked ? all.filter((i) => i.area === picked.slug) : recent;
  const heading = area === "all" ? `All ${all.length}` : picked ? picked.title : "Recent work";

  return (
    <div className={`wrap ${styles.layout}`}>
      <section id="work" className={`inset ${styles.main}`} aria-labelledby="work-title">
        <h2 id="work-title" className={`label ${styles.head}`} aria-live="polite">{heading}</h2>
        <ul className={styles.list}>
          {items.map((item) => (
            <ProjectItem key={item.slug} item={item} variant="row" level={3} />
          ))}
        </ul>
        {picked && (
          <Link href={`/areas/${picked.slug}/`} className={`more ${styles.open}`}>
            Open the {picked.title} page
          </Link>
        )}
      </section>
      <aside className={`inset ${styles.side}`}>
        <section className={styles.block} aria-labelledby="areas-title">
          <h2 id="areas-title" className={`label ${styles.head}`}>Browse by area</h2>
          <AreaChips
            areas={areas}
            total={all.length}
            allPressed={area === "all"}
            current={picked ? picked.slug : null}
            onAll={() => select("all")}
            onArea={(slug) => select(slug)}
          />
        </section>
        {children}
      </aside>
    </div>
  );
}
