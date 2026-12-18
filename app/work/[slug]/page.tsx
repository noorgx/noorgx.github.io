import { pageMeta, ogImage } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allProjects, loadArea, loadProject } from "@/lib/content/load";
import { CtaBar } from "@/components/CtaBar";
import { FactBox } from "@/components/project/FactBox";
import { Results } from "@/components/project/Results";
import { Shots } from "@/components/project/Shots";
import { DiagramTabs } from "@/components/project/DiagramTabs";
import styles from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return allProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = loadProject(slug);
  return pageMeta({
    title: `${p.title.split(":")[0]}: ${p.headline.join(" ")}`,
    description: p.summary,
    path: `/work/${slug}/`,
    image: ogImage(`work-${slug}`),
  });
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={`wrap ${styles.sect}`}>
      <h2 className={`label ${styles.sectTitle}`}>{title}</h2>
      <div className={styles.sectBody}>{children}</div>
    </section>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  let p;
  try {
    p = loadProject(slug);
  } catch {
    notFound();
  }
  const real = p.area === "real-work";
  const area = real ? null : loadArea(p.area as Parameters<typeof loadArea>[0]);
  const areaTitle = area ? area.title : "Real work";
  const shown = p.show.flatMap((label) => p.results.filter((r) => r.label === label).slice(0, 1));
  const crumb = p.title.split(":")[0];

  return (
    <>
      <nav aria-label="Breadcrumb" className={`wrap ${styles.crumbs}`}>
        <Link href="/areas/">Areas</Link>
        <span aria-hidden="true"> / </span>
        {area ? <Link href={`/areas/${area.slug}/`}>{area.title}</Link> : <span>{areaTitle}</span>}
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{crumb}</span>
      </nav>

      <div className={`wrap ${styles.hero}`}>
        <div className={styles.heroText}>
          <h1 className={styles.h1}>
            <span>{p.headline[0]}</span> <span>{p.headline[1]}</span>
          </h1>
          <p className={styles.summary}>{p.summary}</p>
        </div>
        <FactBox project={p} areaTitle={areaTitle} />
      </div>

      <Results rows={shown} />

      {p.findings.length > 0 && (
        <Section title="What testing found">
          <ol className={styles.findings}>
            {p.findings.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ol>
        </Section>
      )}

      {p.shots.length > 0 && (
        <Section title="Screenshots">
          <Shots shots={p.shots} />
        </Section>
      )}

      {p.diagrams.length > 0 && (
        <Section title="Architecture">
          <DiagramTabs diagrams={p.diagrams} name={crumb} />
        </Section>
      )}

      <CtaBar title="Need something like this built?" />
    </>
  );
}
