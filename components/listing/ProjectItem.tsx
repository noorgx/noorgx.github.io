import Link from "next/link";
import styles from "./ProjectItem.module.css";

/** What a project list item or card shows. Plain data, so client lists can take it as props. */
export type Item = {
  slug: string;
  area: string;
  title: string;
  sub: string;
  text: string;
  num: { value: string; meaning: string };
};

/**
 * One project: title, the headline as a grey line, the first sentence of the summary,
 * the key number, and a Read more link. "card" is the white card of the grids,
 * "row" the plain item of the home list.
 */
export function ProjectItem({ item, variant = "card", level = 2 }: { item: Item; variant?: "card" | "row"; level?: 2 | 3 }) {
  const href = `/work/${item.slug}/`;
  const H = level === 2 ? "h2" : "h3";
  return (
    <li className={variant === "card" ? `card ${styles.card}` : styles.row}>
      <H className={styles.title}>
        <Link href={href}>{item.title}</Link>
      </H>
      <p className={styles.sub} data-sub>{item.sub}</p>
      <p className={styles.text}>{item.text}</p>
      <p className={styles.num} data-num>
        <b>{item.num.value}</b> {item.num.meaning}
      </p>
      <Link href={href} className={`more ${styles.more}`}>
        Read more<span className="sr-only">: {item.title}</span>
      </Link>
    </li>
  );
}
