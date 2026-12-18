import Link from "next/link";
import { Button } from "@/components/Button";
import styles from "@/components/listing/Listing.module.css";

export default function NotFound() {
  return (
    <div className={`wrap listing ${styles.page}`}>
      <section className={`card inset ${styles.missing}`}>
        <div className="label">404</div>
        <h1 className={styles.h1}>This page does not exist.</h1>
        <p className={styles.intro}>
          The work is on the <Link href="/" className={styles.inline}>home page</Link> and under{" "}
          <Link href="/areas/" className={styles.inline}>areas</Link>.
        </p>
        <div className={styles.open}>
          <Button href="/">Back to the home page</Button>
        </div>
      </section>
    </div>
  );
}
