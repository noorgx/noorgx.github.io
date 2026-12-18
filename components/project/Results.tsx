import type { ResultRow } from "@/lib/content/types";
import styles from "./Results.module.css";

/** The few results the copy chose to show, each with its value and label. */
export function Results({ rows }: { rows: ResultRow[] }) {
  if (rows.length === 0) return null;
  return (
    <div className={`wrap ${styles.wrapper}`}>
      <ul className={styles.grid} aria-label="Results">
        {rows.map((r) => (
          <li key={r.label} className={styles.cell}>
            <b className={r.value.length > 16 ? styles.long : styles.value}>{r.value}</b>
            <span>{r.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
