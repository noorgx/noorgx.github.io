import Link from "next/link";
import { SITE } from "@/lib/site";
import { AREAS } from "@/lib/content/types";
import { loadArea, loadHome, loadProject } from "@/lib/content/load";
import { shortTitle } from "@/lib/listing";
import { Button } from "./Button";
import styles from "./Footer.module.css";

/** Two flat wave shapes that rise out of the page into the footer color. */
function Waves() {
  return (
    <svg className={styles.waves} viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path
        fill="var(--sky-2)"
        d="M0 120 C 120 100 220 40 300 46 C 380 52 420 120 560 110 C 700 100 760 30 880 36 C 1000 42 1060 130 1200 118 C 1300 110 1360 60 1440 54 L1440 200 L0 200 Z"
      />
      <path
        fill="var(--sky)"
        d="M0 150 C 140 150 210 90 300 92 C 390 94 450 150 600 150 C 720 150 780 110 860 112 C 960 115 1010 170 1150 168 C 1280 166 1340 120 1440 112 L1440 200 L0 200 Z"
      />
    </svg>
  );
}

export function Footer() {
  const home = loadHome();
  const areas = AREAS.map((slug) => ({ slug, title: loadArea(slug).title }));
  const work = home.selected.map((slug) => ({ slug, title: shortTitle(loadProject(slug).title) }));

  return (
    <footer className={styles.footer}>
      <Waves />
      <div className={styles.body}>
        <div className={styles.blob} aria-hidden="true" />
        <div className={`wrap ${styles.grid}`}>
          <div className={`inset ${styles.intro}`}>
            <Link href="/" className={styles.brand}>{SITE.name}</Link>
            <h2 className={styles.title}>Got a project? Tell me about it.</h2>
            <Button href={SITE.upworkUrl}>Hire me on Upwork</Button>
            <p className={styles.small}>{SITE.upworkStat}</p>
          </div>
          <nav aria-label="Footer" className={`inset ${styles.cols}`}>
            <div className={styles.col}>
              <h3 id="foot-areas" className={styles.head}>Areas</h3>
              <ul aria-labelledby="foot-areas" className={styles.two}>
                {areas.map((a) => (
                  <li key={a.slug}><Link href={`/areas/${a.slug}/`}>{a.title}</Link></li>
                ))}
              </ul>
            </div>
            <div className={styles.col}>
              <h3 id="foot-work" className={styles.head}>Work</h3>
              <ul aria-labelledby="foot-work">
                {work.map((w) => (
                  <li key={w.slug}><Link href={`/work/${w.slug}/`}>{w.title}</Link></li>
                ))}
              </ul>
            </div>
            <div className={`${styles.col} ${styles.general}`}>
              <h3 id="foot-general" className={styles.head}>General</h3>
              <ul aria-labelledby="foot-general">
                <li><Link href="/about/">About</Link></li>
                <li><a href={SITE.githubUrl} target="_blank" rel="noopener">GitHub</a></li>
                <li><a href={SITE.upworkUrl} target="_blank" rel="noopener">Upwork</a></li>
              </ul>
            </div>
          </nav>
          <p className={`inset ${styles.copy}`}>&copy; {new Date().getFullYear()} {SITE.person}</p>
        </div>
      </div>
    </footer>
  );
}
