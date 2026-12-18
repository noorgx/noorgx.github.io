import { SITE } from "@/lib/site";
import { Button } from "./Button";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <h2 className={styles.title}>Have a system that has to work? Send me the details.</h2>
        <div className={styles.ctas}>
          <Button href={SITE.upworkUrl} variant="yellow">Hire me on Upwork</Button>
          <Button href={SITE.githubUrl} variant="ghost">See the code on GitHub</Button>
        </div>
        <p className={styles.small}>{SITE.upworkStat}. Showcase projects are built and measured by me; they are not client work.</p>
      </div>
    </footer>
  );
}
