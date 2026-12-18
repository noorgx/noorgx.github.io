"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { Diagram } from "@/lib/content/types";
import styles from "./DiagramTabs.module.css";

/** WAI-ARIA tabs: one tab per diagram that exists, arrow keys and click switch. A single diagram shows without tabs. */
export function DiagramTabs({ diagrams, name }: { diagrams: Diagram[]; name: string }) {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  if (diagrams.length === 0) return null;

  const go = (i: number) => {
    setActive(i);
    tabRefs.current[i]?.focus();
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const last = diagrams.length - 1;
    const next =
      e.key === "ArrowRight" ? (i === last ? 0 : i + 1)
      : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : -1;
    if (next < 0) return;
    e.preventDefault();
    go(next);
  };

  const current = diagrams[active];
  const image = (
    <a href={current.src} target="_blank" rel="noopener" className={styles.link}>
      <img src={current.src} alt={`${current.title} diagram`} className={styles.img} />
    </a>
  );

  // One diagram needs no tab bar: show it with its title.
  if (diagrams.length === 1) {
    return (
      <figure className={styles.single}>
        {image}
        <figcaption>{current.title}</figcaption>
      </figure>
    );
  }

  return (
    <div>
      <div role="tablist" aria-label={`${name} architecture diagrams`} className={styles.tabs}>
        {diagrams.map((d, i) => (
          <button
            key={d.slot}
            ref={(el) => { tabRefs.current[i] = el; }}
            role="tab"
            type="button"
            id={`diagram-tab-${d.slot}`}
            aria-selected={i === active}
            aria-controls="diagram-panel"
            tabIndex={i === active ? 0 : -1}
            className={`${styles.tab} ${i === active ? styles.on : ""}`}
            onClick={() => go(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {d.title}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="diagram-panel" aria-labelledby={`diagram-tab-${current.slot}`} className={styles.panel}>
        {image}
      </div>
    </div>
  );
}
