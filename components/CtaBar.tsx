import { SITE } from "@/lib/site";
import { Button } from "./Button";
import styles from "./CtaBar.module.css";

/** Yellow closing bar with the one call to action. Reused on project and area pages. */
export function CtaBar({ title }: { title: string }) {
  return (
    <section className={styles.bar} aria-labelledby="cta-bar-title">
      <div className={`wrap ${styles.inner}`}>
        <h2 id="cta-bar-title" className={styles.title}>{title}</h2>
        <Button href={SITE.upworkUrl} variant="dark">Hire me on Upwork</Button>
      </div>
    </section>
  );
}
