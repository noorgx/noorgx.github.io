import type { Shot } from "@/lib/content/types";
import styles from "./Shots.module.css";

// Width of the generated thumbnails (THUMB_WIDTH in lib/content/images.ts, which also loads sharp).
const THUMB_WIDTH = 640;

/** Each screenshot at the full column width, linking to the large image, with its caption shown once. */
export function Shots({ shots }: { shots: Shot[] }) {
  return (
    <div className={styles.list}>
      {shots.map((s) => (
        <figure key={s.src} className={styles.fig}>
          <a href={s.src} target="_blank" rel="noopener" className={styles.link}>
            <img
              src={s.thumb}
              srcSet={s.thumb === s.src ? undefined : `${s.thumb} ${THUMB_WIDTH}w, ${s.src} ${s.w}w`}
              sizes="(max-width: 720px) 100vw, 686px"
              alt={s.caption}
              width={s.w}
              height={s.h}
            />
          </a>
          <figcaption>{s.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
