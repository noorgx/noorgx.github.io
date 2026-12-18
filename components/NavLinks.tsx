"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/site";
import styles from "./Nav.module.css";

const SECTIONS = [
  { name: "Work", href: "/#work", prefix: "/work/" },
  { name: "Areas", href: "/areas/", prefix: "/areas/" },
  { name: "About", href: "/about/", prefix: "/about/" },
];

/** The text links; the one for the section you are in is marked as current. */
export function NavLinks() {
  const path = usePathname() ?? "";
  const here = (prefix: string) => path === prefix.slice(0, -1) || path.startsWith(prefix);
  return (
    <div className={styles.links}>
      {SECTIONS.map((s) => (
        <Link key={s.name} href={s.href} className={styles.link} aria-current={here(s.prefix) ? "page" : undefined}>
          {s.name}
        </Link>
      ))}
      <a href={SITE.githubUrl} target="_blank" rel="noopener" className={styles.link}>GitHub</a>
    </div>
  );
}
