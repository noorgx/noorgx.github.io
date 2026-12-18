import { pageMeta, ogImage } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { AREAS } from "@/lib/content/types";
import { allProjects, loadArea } from "@/lib/content/load";
import { CtaBar } from "@/components/CtaBar";
import styles from "./page.module.css";

export const metadata: Metadata = pageMeta({
  title: "Areas",
  description: "Thirteen areas of work, each with the projects built and tested in it.",
  path: "/areas/",
  image: ogImage("areas"),
});

export default function AreasPage() {
  const projects = allProjects();
  const cards = AREAS.map((slug) => {
    const a = loadArea(slug);
    return { a, count: projects.filter((p) => p.area === slug).length };
  });

  return (
    <>
      <div className={`wrap ${styles.head}`}>
        <div className="label">Areas</div>
        <h1 className={styles.h1}>Thirteen areas, one builder</h1>
        <p className={styles.lead}>Pick the kind of work you need. Each area lists what I built and tested in it.</p>
      </div>
      <ul className={`wrap ${styles.grid}`} aria-label="Areas">
        {cards.map(({ a, count }) => (
          <li key={a.slug} className={styles.card}>
            <Link href={`/areas/${a.slug}/`} className={styles.link}>
              <span className={styles.photo}>
                <img src={`/static/areas/${a.slug}.webp`} alt="" />
              </span>
              <span className={styles.body}>
                <span className={styles.title}>{a.title}</span>
                <span className={styles.count} data-count={count}>
                  {count} {count === 1 ? "project" : "projects"}
                </span>
                <span className={styles.intro}>{a.intro.split("\n")[0]}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className={`wrap ${styles.real}`}>
        <p>
          Looking for work on a live product? <Link href="/work/jigsolos/">Read the JigsolOS case study</Link>.
        </p>
      </div>
      <CtaBar title="Need something like this built?" />
    </>
  );
}
