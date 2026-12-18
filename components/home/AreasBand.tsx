import Link from "next/link";
import styles from "./AreasBand.module.css";

export type AreaCount = { slug: string; title: string; count: number };

export function AreasBand({ areas, total }: { areas: AreaCount[]; total: number }) {
  return (
    <section className={styles.areas} aria-labelledby="areas-title">
      <div className="wrap">
        <div className="label">Pick an area</div>
        <h2 id="areas-title" className={styles.h2}>What do you need built?</h2>
        <div className={styles.tags}>
          <Link href="/areas/" className={styles.tag}>
            All <small>{total}</small>
          </Link>
          {areas.map((a) => (
            <Link key={a.slug} href={`/areas/${a.slug}/`} className={styles.tag}>
              {a.title} <small>{a.count}</small>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
