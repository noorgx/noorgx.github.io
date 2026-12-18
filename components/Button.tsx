import styles from "./Button.module.css";

type Variant = "blue" | "ink" | "line";

export function Button({ href, variant = "blue", small = false, children }: { href: string; variant?: Variant; small?: boolean; children: React.ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      className={`${styles.btn} ${styles[variant]} ${small ? styles.small : ""}`}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
    >
      {children}
    </a>
  );
}
