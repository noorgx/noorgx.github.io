import { AREAS } from "@/lib/content/types";
import { allProjects, loadArea, loadHome, loadProject } from "@/lib/content/load";
import { Hero } from "@/components/home/Hero";
import { Proof } from "@/components/home/Proof";
import { AreasBand } from "@/components/home/AreasBand";
import { WorkRail } from "@/components/home/WorkRail";
import { JigsolBlock } from "@/components/home/JigsolBlock";

// Which of the JigsolOS facts the home block shows, in order: platform,
// integrations, team process, AI assistant.
const JIGSOL_FACTS = [0, 3, 2, 1];

const firstSentence = (s: string) => s.split(/(?<=[.!?])\s/)[0];

export default function Home() {
  const home = loadHome();
  const projects = allProjects();

  const proof = home.proof.map((p) => ({ ...p, name: loadProject(p.slug).title.split(":")[0] }));

  const areas = AREAS.map((slug) => ({
    slug,
    title: loadArea(slug).title,
    count: projects.filter((p) => p.area === slug).length,
  }));
  const total = areas.reduce((n, a) => n + a.count, 0);

  const titles = new Map(areas.map((a) => [a.slug as string, a.title]));
  const panels = home.selected.map((slug) => {
    const p = loadProject(slug);
    const shot = p.shots[0];
    return {
      slug,
      area: titles.get(p.area) ?? p.area,
      headline: p.headline,
      summary: firstSentence(p.summary),
      shot: shot ? { thumb: shot.thumb, w: shot.w, h: shot.h } : null,
      stack: p.stack,
    };
  });

  const facts = loadProject("jigsolos").facts ?? [];

  return (
    <>
      <Hero />
      <Proof items={proof} />
      <AreasBand areas={areas} total={total} />
      <WorkRail panels={panels} />
      <JigsolBlock facts={JIGSOL_FACTS.map((i) => facts[i]).filter(Boolean)} />
    </>
  );
}
