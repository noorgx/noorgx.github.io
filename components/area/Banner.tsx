import type { AreaCopy } from "@/lib/content/copy";
import styles from "./Banner.module.css";

/** Full-width photo banner: dark overlay, big title, two-line intro, photo credit bottom right. */
export function Banner({ area }: { area: AreaCopy }) {
  const [line1, line2] = area.intro.split("\n");
  return (
    <section className={styles.banner} aria-labelledby="area-title">
      <img className={styles.photo} src={`/static/areas/${area.slug}.webp`} alt={area.photo.alt} />
      {/* Flat overlay dark enough that white text passes 4.5:1 even over a white photo. */}
      <div className={styles.shade} data-shade aria-hidden="true" />
      <div className={`wrap ${styles.inner}`}>
        <div className={styles.txt}>
          <h1 id="area-title" className={styles.h1}>{area.title}</h1>
          <p className={styles.intro}>
            {line1}
            {line2 && (
              <>
                <br />
                {line2}
              </>
            )}
          </p>
        </div>
        <a className={styles.credit} href={area.photo.url} target="_blank" rel="noopener">
          Photo: {area.photo.credit} on Unsplash
        </a>
      </div>
    </section>
  );
}
