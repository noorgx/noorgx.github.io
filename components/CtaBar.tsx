import { SITE } from "@/lib/site";
import { Button } from "./Button";
import styles from "./CtaBar.module.css";

/** Closing card with the one call to action. Used on project and area pages. */
export function CtaBar({ title }: { title: string }) {
  return (
    <section className={`card ${styles.bar}`} aria-labelledby="cta-bar-title">
      <h2 id="cta-bar-title" className={styles.title}>{title}</h2>
      <Button href={SITE.upworkUrl}>Hire me on Upwork</Button>
    </section>
  );
}
