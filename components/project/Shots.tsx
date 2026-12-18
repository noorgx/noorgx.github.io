import type { Shot } from "@/lib/content/types";
import styles from "./Shots.module.css";

/** Thumbnails at 640 wide, each linking to the full image, with its caption. */
export function Shots({ shots }: { shots: Shot[] }) {
  return (
    <div className={styles.grid}>
      {shots.map((s) => (
        <figure key={s.src} className={styles.fig}>
          <a href={s.src} target="_blank" rel="noopener" className={styles.link}>
            <img src={s.thumb} alt={s.caption} />
          </a>
          <figcaption>{s.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
