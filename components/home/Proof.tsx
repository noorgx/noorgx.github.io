import Link from "next/link";
import type { ProofItem } from "@/lib/content/copy";
import styles from "./Proof.module.css";

export type ProofView = ProofItem & { name: string };

export function Proof({ items }: { items: ProofView[] }) {
  return (
    <div className="wrap">
      <section className={styles.proof} aria-label="Proof">
        {items.map((p) => (
          <Link key={p.slug} href={`/work/${p.slug}/`} className={styles.item}>
            <b>{p.value}</b>
            <span>{p.meaning}</span>
            <em>{p.name}</em>
          </Link>
        ))}
      </section>
    </div>
  );
}
