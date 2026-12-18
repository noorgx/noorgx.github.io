import Link from "next/link";
import type { Project } from "@/lib/content/load";
import styles from "./ProjectRow.module.css";

/** Text before the first colon, so "Theme: Speed and CRO" reads "Theme". */
export const shortTitle = (title: string) => title.split(":")[0].trim();

/** First sentence of a summary, kept with its closing full stop. */
export function firstSentence(text: string): string {
  const m = /^[\s\S]*?[.!?](?=\s|$)/.exec(text.trim());
  return (m ? m[0] : text).trim();
}

/** One project: screenshot thumb (or a paper block), title, one sentence, key number. */
export function ProjectRow({ project: p }: { project: Project }) {
  const href = `/work/${p.slug}/`;
  const shot = p.shots[0];
  return (
    <li className={styles.row}>
      <Link href={href} className={styles.media} tabIndex={-1} aria-hidden="true">
        {shot ? (
          <img src={shot.thumb} alt="" width={shot.w} height={shot.h} />
        ) : (
          <span className={styles.plain}>
            {p.headline[0]} {p.headline[1]}
          </span>
        )}
      </Link>
      <div className={styles.body}>
        <h2 className={styles.title}>
          <Link href={href}>{shortTitle(p.title)}</Link>
        </h2>
        <p className={styles.text}>{firstSentence(p.summary)}</p>
      </div>
      <div className={styles.num} data-num>
        <b>{p.keyNumber.value}</b>
        <small>{p.keyNumber.meaning}</small>
      </div>
    </li>
  );
}
