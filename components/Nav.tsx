import Link from "next/link";
import { SITE } from "@/lib/site";
import { Button } from "./Button";
import { NavLinks } from "./NavLinks";
import styles from "./Nav.module.css";

export function Nav() {
  return (
    <header className={`wrap ${styles.header}`}>
      <nav aria-label="Main" className={`inset ${styles.nav}`}>
        <Link href="/" className={styles.brand}>{SITE.name}</Link>
        <NavLinks />
        <div className={styles.hire}>
          <Button href={SITE.upworkUrl} small>Hire me on Upwork</Button>
        </div>
      </nav>
    </header>
  );
}
