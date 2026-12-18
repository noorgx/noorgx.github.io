import { pageMeta, ogImage } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { catalog } from "@/lib/catalog";
import { toItem } from "@/lib/listing";
import { Crumbs } from "@/components/Crumbs";
import { CtaBar } from "@/components/CtaBar";
import { ListingHead } from "@/components/listing/ListingHead";
import { AreasGrid } from "@/components/listing/AreasGrid";
import styles from "@/components/listing/Listing.module.css";

export const metadata: Metadata = pageMeta({
  title: "Areas",
  description: "The projects I built, grouped by the kind of work.",
  path: "/areas/",
  image: ogImage("areas"),
});

export default function AreasPage() {
  const { areas, showcase } = catalog();

  return (
    <div className={`wrap listing ${styles.page}`}>
      <div className="inset">
        <Crumbs trail={[{ name: "Home", href: "/" }, { name: "Areas" }]} />
      </div>
      <ListingHead title="What I build" count={showcase.length}>
        <p className={styles.intro}>Pick the kind of work you need and see what I built for it.</p>
      </ListingHead>
      <AreasGrid areas={areas} items={showcase.map(toItem)} />
      <div className={`inset ${styles.note}`}>
        <p>
          Want to see a product I run in production? <Link href="/work/jigsolos/">Read about JigsolOS</Link>.
        </p>
      </div>
      <CtaBar title="Need something like this built?" />
    </div>
  );
}
