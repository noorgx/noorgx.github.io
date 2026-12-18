import Link from "next/link";
import { ProjectItem, type Item } from "../listing/ProjectItem";
import styles from "./MoreIn.module.css";

type Neighbour = { slug: string; title: string } | null;

/**
 * Where to go next from a project: the other projects of its area as cards,
 * previous and next within the area, and the area page itself.
 */
export function MoreIn({
  title,
  items,
  prev = null,
  next = null,
  area,
}: {
  title: string;
  items: Item[];
  prev?: Neighbour;
  next?: Neighbour;
  area?: { slug: string; title: string };
}) {
  return (
    <section className={styles.more} aria-labelledby="more-title">
      <h2 id="more-title" className={`label inset ${styles.head}`}>{title}</h2>
      {(prev || next) && (
        <div className={styles.pager}>
          {prev && (
            <Link href={`/work/${prev.slug}/`} className={`card ${styles.step}`}>
              <small aria-hidden="true">Previous</small>
              <span>
                <span className="sr-only">Previous: </span>
                {prev.title}
              </span>
            </Link>
          )}
          {next && (
            <Link href={`/work/${next.slug}/`} className={`card ${styles.step} ${styles.next}`}>
              <small aria-hidden="true">Next</small>
              <span>
                <span className="sr-only">Next: </span>
                {next.title}
              </span>
            </Link>
          )}
        </div>
      )}
      <ul className={styles.grid} aria-label="Other projects">
        {items.map((item) => (
          <ProjectItem key={item.slug} item={item} level={3} />
        ))}
      </ul>
      {area && (
        <div className="inset">
          <Link href={`/areas/${area.slug}/`} className={`more ${styles.all}`}>All {area.title} projects</Link>
        </div>
      )}
    </section>
  );
}
