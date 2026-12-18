import Link from "next/link";
import styles from "./Crumbs.module.css";

export type Crumb = { name: string; href?: string };

/** Breadcrumb trail. Only crumbs with an href are links; the last one is the current page. */
export function Crumbs({ trail, center = false }: { trail: Crumb[]; center?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className={`${styles.crumbs} ${center ? styles.center : ""}`}>
      <ol>
        {trail.map((c, i) => (
          <li key={c.name}>
            {c.href ? <Link href={c.href}>{c.name}</Link> : <span aria-current={i === trail.length - 1 ? "page" : undefined}>{c.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
