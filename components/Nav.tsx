import Link from "next/link";
import { SITE } from "@/lib/site";
import { Button } from "./Button";
import styles from "./Nav.module.css";

export function Nav() {
  return (
    <header className="wrap">
      <nav aria-label="Main" className={styles.nav}>
        <Link href="/" className={styles.brand}>{SITE.name}</Link>
        <div className={styles.links}>
          <Link href="/#work">Work</Link>
          <Link href="/areas/">Areas</Link>
          <Link href="/about/">About</Link>
          <a href={SITE.githubUrl} target="_blank" rel="noopener">GitHub</a>
          <Button href={SITE.upworkUrl}>Hire me on Upwork</Button>
        </div>
      </nav>
    </header>
  );
}
