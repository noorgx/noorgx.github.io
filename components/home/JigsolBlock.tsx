import Link from "next/link";
import styles from "./JigsolBlock.module.css";

export function JigsolBlock({ facts }: { facts: string[] }) {
  return (
    <div className="wrap">
      <section className={styles.cto} aria-labelledby="cto-title">
        <div>
          <div className="label">Real work</div>
          <h2 id="cto-title">CTO at Jigsol.ai, 2025 to now.</h2>
          <Link href="/work/jigsolos/" className={styles.more}>Read the JigsolOS case study</Link>
        </div>
        <ul>
          {facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
