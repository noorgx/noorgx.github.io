import { pageMeta, ogImage } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AREAS, type Area } from "@/lib/content/types";
import { loadArea } from "@/lib/content/load";
import { catalog } from "@/lib/catalog";
import { toItem } from "@/lib/listing";
import { Crumbs } from "@/components/Crumbs";
import { CtaBar } from "@/components/CtaBar";
import { ListingHead } from "@/components/listing/ListingHead";
import { ProjectItem } from "@/components/listing/ProjectItem";
import styles from "@/components/listing/Listing.module.css";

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
  const { areas, byArea } = catalog();
  const items = byArea.get(a.slug)!.map(toItem);
  const others = areas.filter((o) => o.slug !== a.slug);

  return (
    <div className={`wrap listing ${styles.page}`}>
      <div className="inset">
        <Crumbs trail={[{ name: "Home", href: "/" }, { name: "Areas", href: "/areas/" }, { name: a.title }]} />
      </div>
      <ListingHead title={a.title} count={items.length}>
        {a.intro.split("\n").map((line) => (
          <p key={line} className={styles.intro}>{line}</p>
        ))}
        <ul className={`chips ${styles.skills}`} aria-label="Skills">
          {a.skills.map((s) => (
            <li key={s} className="chip">{s}</li>
          ))}
        </ul>
      </ListingHead>
      <ul className={styles.grid} aria-label="Projects">
        {items.map((item) => (
          <ProjectItem key={item.slug} item={item} />
        ))}
      </ul>
      <section className={`inset ${styles.section}`} aria-labelledby="other-areas">
        <h2 id="other-areas" className={`label ${styles.sectionHead}`}>Other areas</h2>
        <ul className="chips">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/areas/${o.slug}/`} className="chip">
                {o.title} <small>{o.count}</small>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/areas/" className={`more ${styles.back}`}>All areas</Link>
      </section>
      <CtaBar title="Need something like this built?" />
    </div>
  );
}
