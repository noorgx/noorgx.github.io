// Build-time view of the content: areas with their counts and their projects in page order.
import { AREAS, type Area } from "./content/types";
import { allProjects, loadArea, type Project } from "./content/load";

export type AreaInfo = { slug: Area; title: string; intro: string; count: number };

/** Strong projects first; the sort is stable, so the repo map order holds within each group. */
const strongFirst = (list: Project[]) => [...list].sort((x, y) => Number(y.strong) - Number(x.strong));

export function catalog() {
  const projects = allProjects();
  const byArea = new Map<Area, Project[]>(
    AREAS.map((slug) => [slug, strongFirst(projects.filter((p) => p.area === slug))]),
  );
  const areas: AreaInfo[] = AREAS.map((slug) => {
    const a = loadArea(slug);
    return { slug, title: a.title, intro: a.intro, count: byArea.get(slug)!.length };
  });
  /** The 52 showcase projects, grouped by area in area order. */
  const showcase = AREAS.flatMap((slug) => byArea.get(slug)!);
  return { projects, areas, byArea, showcase };
}
