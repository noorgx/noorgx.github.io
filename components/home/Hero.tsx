import { SITE } from "@/lib/site";
import { Button } from "../Button";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.sun} aria-hidden="true" />
      <div className="wrap">
        <h1 className={styles.h1}>{SITE.headline}</h1>
        <div className={styles.intro}>
          {/* Plain img: the export is unoptimized and the file is already sized. */}
          <img className={styles.portrait} src="/static/portrait.webp" alt="Noor" width={144} height={192} />
          <p>
            I'm Noor, CTO at Jigsol.ai, and I've been building production software for 8 years. Below are 52
            projects I built myself, from phone agents to payment systems. The code for each one is on GitHub.
          </p>
        </div>
        <div className={styles.ctas}>
          <Button href={SITE.upworkUrl} variant="dark">Hire me on Upwork</Button>
          <Button href="#work" variant="line">See the work</Button>
          <span className={styles.stat}>{SITE.upworkStat}</span>
        </div>
      </div>
    </section>
  );
}
