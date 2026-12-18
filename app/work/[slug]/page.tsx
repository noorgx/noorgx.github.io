import { pageMeta, ogImage } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE } from "@/lib/site";
import { allProjects, loadHome, loadProject, type Project } from "@/lib/content/load";
import { catalog } from "@/lib/catalog";
import { neighbours, shortTitle, toItem } from "@/lib/listing";
import { Sky } from "@/components/Sky";
import { Crumbs, type Crumb } from "@/components/Crumbs";
import { CtaBar } from "@/components/CtaBar";
import { Shots } from "@/components/project/Shots";
import { DiagramTabs } from "@/components/project/DiagramTabs";
import { MoreIn } from "@/components/project/MoreIn";
import styles from "@/components/article.module.css";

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

const CHECKED: Record<Exclude<Project["checkedHow"], "real-work">, string> = {
  ci: "Automated tests pass on GitHub",
  local: "I ran it on my machine; the results are in the repo",
  emulator: "I ran it against local stand-ins for the cloud services",
  sample: "I ran it on sample data",
};

function Stack({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className={`chips ${styles.stack}`} aria-label="Stack">
      {items.map((s) => (
        <li key={s} className="chip">{s}</li>
      ))}
    </ul>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  let p: Project;
  try {
    p = loadProject(slug);
  } catch {
    notFound();
  }
  const name = shortTitle(p.title);
  const { byArea, areas, projects } = catalog();
  const area = p.area === "real-work" ? null : areas.find((a) => a.slug === p.area)!;
  const shown = p.show.flatMap((label) => p.results.filter((r) => r.label === label).slice(0, 1));

  const trail: Crumb[] = area
    ? [{ name: "Home", href: "/" }, { name: "Areas", href: "/areas/" }, { name: area.title, href: `/areas/${area.slug}/` }, { name }]
    : [{ name: "Home", href: "/" }, { name }];

  // Where to go next: the area's other projects, or for real work the home selection.
  let more: React.ReactNode;
  if (area) {
    const inArea = byArea.get(area.slug)!;
    const { prev, next } = neighbours(inArea.map((x) => x.slug), p.slug);
    const titled = (s: string | null) => (s ? { slug: s, title: shortTitle(inArea.find((x) => x.slug === s)!.title) } : null);
    more = (
      <MoreIn
        title={`More in ${area.title}`}
        items={inArea.filter((x) => x.slug !== p.slug).map(toItem)}
        prev={titled(prev)}
        next={titled(next)}
        area={area}
      />
    );
  } else {
    const bySlug = new Map(projects.map((x) => [x.slug, x]));
    more = <MoreIn title="Also by me" items={loadHome().selected.map((s) => toItem(bySlug.get(s)!))} />;
  }

  return (
    <>
      <Sky />
      <header className={`wrap ${styles.top}`}>
        <Crumbs trail={trail} center />
        <h1 className={styles.h1}>
          <span>{p.headline[0]}</span> <span>{p.headline[1]}</span>
        </h1>
        {area ? (
          <p className={styles.meta} data-meta>
            <i>Filed under</i> <Link href={`/areas/${area.slug}/`}>{area.title}</Link>
            <span className={styles.dot} aria-hidden="true">·</span>
            <span>Showcase build</span>
          </p>
        ) : (
          <p className={styles.meta} data-meta>My work as CTO at Jigsol.ai, 2025 to now</p>
        )}
      </header>

      <article className={styles.column}>
        <p className={styles.lead}>{p.summary}</p>
        {!area && <Stack items={p.stack} />}

        {shown.length > 0 && (
          <>
            <h2>Results</h2>
            <ul className={styles.results} aria-label="Results">
              {shown.map((r) => (
                <li key={r.label}>
                  <b>{r.value}</b> <span>{r.label}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        {p.findings.length > 0 && (
          <>
            <h2>What testing found</h2>
            <ol className={styles.findings}>
              {p.findings.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ol>
          </>
        )}

        {p.checkedHow !== "real-work" && (
          <>
            <h2>How I tested it</h2>
            <p>{CHECKED[p.checkedHow]}</p>
            <Stack items={p.stack} />
          </>
        )}

        {p.shots.length > 0 && (
          <>
            <h2>Screenshots</h2>
            <Shots shots={p.shots} />
          </>
        )}

        {p.diagrams.length > 0 && (
          <>
            <h2>Architecture</h2>
            <DiagramTabs diagrams={p.diagrams} name={name} />
          </>
        )}

        {p.repo && (
          <p className={styles.code}>
            <a href={`${SITE.githubUrl}/${p.repo}`} target="_blank" rel="noopener">See the code on GitHub</a>
          </p>
        )}

        <CtaBar title="Need something like this built?" />
      </article>

      <div className="wrap">{more}</div>
    </>
  );
}
