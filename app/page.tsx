import { loadHome, loadProject } from "@/lib/content/load";
import { catalog } from "@/lib/catalog";
import { recentWork, shortTitle, toItem } from "@/lib/listing";
import { Hero } from "@/components/home/Hero";
import { HomeWork } from "@/components/home/HomeWork";
import { Proof } from "@/components/home/Proof";
import { JigsolBlock } from "@/components/home/JigsolBlock";
import { pageMeta, ogImage } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMeta({
  description: "Noor, CTO at Jigsol.ai. 52 projects I built: AI agents, cloud, security, data, integrations and more, with the code on GitHub.",
  path: "/",
  image: ogImage("home"),
});

const PERSON = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE.person,
  url: SITE.url,
  image: `${SITE.url}/static/portrait.webp`,
  jobTitle: "CTO",
  worksFor: { "@type": "Organization", name: "Jigsol.ai", url: "https://jigsol.ai" },
  sameAs: [SITE.upworkUrl, SITE.githubUrl],
};

// Which of the JigsolOS facts the home block shows, in order: platform,
// integrations, team process, AI assistant.
const JIGSOL_FACTS = [0, 3, 2, 1];

export default function Home() {
  const home = loadHome();
  const { projects, areas, showcase } = catalog();
  const bySlug = new Map(projects.map((p) => [p.slug, p]));

  const proof = home.proof.map((p) => ({ ...p, name: shortTitle(loadProject(p.slug).title) }));
  const recent = recentWork(home.selected, projects).map((slug) => toItem(bySlug.get(slug)!));
  const facts = bySlug.get("jigsolos")?.facts ?? [];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
      <Hero />
      <HomeWork
        areas={areas.map(({ slug, title, count }) => ({ slug, title, count }))}
        all={showcase.map(toItem)}
        recent={recent}
      >
        <Proof items={proof} />
      </HomeWork>
      <JigsolBlock facts={JIGSOL_FACTS.map((i) => facts[i]).filter(Boolean)} />
    </>
  );
}
