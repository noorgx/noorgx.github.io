import { pageMeta, ogImage } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AREAS, type Area } from "@/lib/content/types";
import { allProjects, loadArea } from "@/lib/content/load";
import { Banner } from "@/components/area/Banner";
import { ProjectRow } from "@/components/area/ProjectRow";
import { CtaBar } from "@/components/CtaBar";
import styles from "./page.module.css";

type Props = { params: Promise<{ area: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return AREAS.map((area) => ({ area }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area } = await params;
  const a = loadArea(area as Area);
  return pageMeta({ title: a.title, description: a.intro.split("\n")[0], path: `/areas/${area}/`, image: ogImage(`area-${area}`) });
}

export default async function AreaPage({ params }: Props) {
  const { area } = await params;
  if (!(AREAS as readonly string[]).includes(area)) notFound();
  const a = loadArea(area as Area);
  // Strong projects first; the sort is stable, so the repo map order holds within each group.
  const projects = allProjects()
    .filter((p) => p.area === a.slug)
    .sort((x, y) => Number(y.strong) - Number(x.strong));

  return (
    <>
      <nav aria-label="Breadcrumb" className={`wrap ${styles.crumbs}`}>
        <Link href="/areas/">Areas</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{a.title}</span>
      </nav>
      <Banner area={a} />
      <ul className={`wrap ${styles.skills}`} aria-label="Skills">
        {a.skills.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <ul className={`wrap ${styles.list}`} aria-label="Projects">
        {projects.map((p) => (
          <ProjectRow key={p.slug} project={p} />
        ))}
      </ul>
      <CtaBar title="Need something like this built?" />
    </>
  );
}
