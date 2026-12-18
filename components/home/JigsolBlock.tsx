import Link from "next/link";
import styles from "./JigsolBlock.module.css";

export function JigsolBlock({ facts }: { facts: string[] }) {
  return (
    <div className="wrap">
      <section className={`card ${styles.cto}`} aria-labelledby="cto-title">
        <div>
          <div className="label">Real work</div>
          <h2 id="cto-title" className={styles.h2}>CTO at Jigsol.ai, 2025 to now.</h2>
          <Link href="/work/jigsolos/" className="more">More about JigsolOS</Link>
        </div>
        <ul className={styles.facts}>
          {facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
