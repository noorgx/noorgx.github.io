import styles from "./Listing.module.css";

/** Listing page head: title on the left, the project count on the right. */
export function ListingHead({ title, count, children }: { title: string; count: number; children?: React.ReactNode }) {
  return (
    <div className={`inset ${styles.head}`}>
      <div className={styles.titleRow}>
        <h1 className={styles.h1}>{title}</h1>
        <p className={styles.count} data-total>
          {count} {count === 1 ? "project" : "projects"}
        </p>
      </div>
      {children}
    </div>
  );
}
