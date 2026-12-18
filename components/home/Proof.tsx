import Link from "next/link";
import type { ProofItem } from "@/lib/content/copy";
import styles from "./Sidebar.module.css";

export type ProofView = ProofItem & { name: string };

/** Sidebar list of the four measured results, each linking to its project. */
export function Proof({ items }: { items: ProofView[] }) {
  return (
    <section className={styles.block} aria-labelledby="proof-title">
      <h2 id="proof-title" className={`label ${styles.head}`}>Proof</h2>
      <ul className={styles.proof}>
        {items.map((p) => (
          <li key={p.slug}>
            <Link href={`/work/${p.slug}/`} className={styles.item}>
              <svg className={styles.arrow} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                <path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>
                <b>{p.value}</b> {p.meaning}
                <em>{p.name}</em>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
