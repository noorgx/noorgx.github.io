import Link from "next/link";
import styles from "./WorkRail.module.css";

export type RailPanel = {
  slug: string;
  area: string;
  headline: [string, string];
  summary: string;
  shot: { thumb: string; w: number; h: number } | null;
  stack: string[];
};

export function WorkRail({ panels }: { panels: RailPanel[] }) {
  return (
    <section id="work" className={styles.work} aria-labelledby="work-title">
      <div className="wrap">
        <div className="label">Selected work</div>
        <h2 id="work-title" className={styles.h2}>Each one runs. Each one is measured.</h2>
      </div>
      <div className="wrap">
        <ul className={styles.rail}>
          {panels.map((p, i) => (
            <li key={p.slug} className={styles.item}>
              <Link href={`/work/${p.slug}/`} className={styles.panel}>
                <div className={styles.top}>
                  <div className={styles.no}>{String(i + 1).padStart(2, "0")} · {p.area}</div>
                  <h3>
                    <span>{p.headline[0]}</span> <span>{p.headline[1]}</span>
                  </h3>
                  <p>{p.summary}</p>
                </div>
                {p.shot && <img src={p.shot.thumb} alt="" width={p.shot.w} height={p.shot.h} />}
                <div className={styles.stack}>
                  {p.stack.slice(0, 5).map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <p className={styles.hint}>
          Scroll sideways. Each panel opens a case study: problem, what was built, results, screenshots, diagrams, code.
        </p>
      </div>
    </section>
  );
}
