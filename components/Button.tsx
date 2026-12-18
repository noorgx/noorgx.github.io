import styles from "./Button.module.css";

type Variant = "dark" | "line" | "yellow" | "ghost";

export function Button({ href, variant = "dark", children }: { href: string; variant?: Variant; children: React.ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      className={`${styles.btn} ${styles[variant]}`}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
    >
      {children}
    </a>
  );
}
