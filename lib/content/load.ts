// Loads hand-written copy, merges it with the generated project data, and
// refuses anything that does not trace back to a README (or, for JigsolOS,
// to the facts written in its own copy file).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import {
  parseAreaCopy,
  parseHomeCopy,
  parseProjectCopy,
  rejectEmDash,
  type AreaCopy,
  type HomeCopy,
  type ProjectCopy,
} from './copy';
import { numberAppearsIn } from './provenance';
import { loadRepoMap } from './repos';
import type { Area, ProjectData } from './types';

export const JIGSOLOS = 'jigsolos';

/** A project page's data: generated facts plus hand-written copy. */
export type Project = Omit<ProjectData, 'area'> &
  ProjectCopy & {
    /** 'real-work' only for JigsolOS, which is not one of the 13 areas. */
    area: Area | 'real-work';
    /** Sentences the numbers were taken from, set for JigsolOS only. */
    facts?: string[];
  };

const readYaml = (path: string, what: string): unknown => {
  if (!existsSync(path)) throw new Error(`${what}: no copy file at ${path.replace(/^.*content/, 'content')}`);
  const raw = parse(readFileSync(path, 'utf8')) as unknown;
  rejectEmDash(raw, what);
  return raw;
};

const copyPath = (root: string, ...parts: string[]) => join(root, 'content', 'copy', ...parts);

/** All text a number in this project's copy may come from. */
function sourceText(d: Pick<ProjectData, 'title' | 'stack' | 'findings' | 'results'>, facts: string[] = []): string {
  return [d.title, ...d.stack, ...d.findings, ...d.results.map((r) => r.source), ...facts].join('\n');
}

function loadJigsolos(root: string, raw: unknown): { data: ProjectData; facts: string[] } {
  const r = raw as { data?: Partial<ProjectData>; facts?: string[] };
  if (!r.data || !Array.isArray(r.facts) || !r.facts.length) {
    throw new Error('jigsolos: copy needs a data block and a facts list');
  }
  const d = r.data;
  const data: ProjectData = {
    slug: JIGSOLOS,
    id: 'J1',
    repo: '',
    repoUrl: '',
    title: d.title ?? '',
    area: 'real-work' as unknown as Area,
    stack: d.stack ?? [],
    results: d.results ?? [],
    findings: d.findings ?? [],
    shots: d.shots ?? [],
    diagrams: d.diagrams ?? [],
    checkedHow: 'real-work',
    readmeSha: '',
  };
  return { data, facts: r.facts };
}

export function loadProject(slug: string, root = process.cwd()): Project {
  const where = `project ${slug}`;
  const raw = readYaml(copyPath(root, 'projects', `${slug}.yml`), where);
  const copy = parseProjectCopy(raw, where);
  if (copy.slug !== slug) throw new Error(`${where}: file says slug "${copy.slug}"`);

  let data: ProjectData;
  let facts: string[] | undefined;
  if (slug === JIGSOLOS) {
    ({ data, facts } = loadJigsolos(root, raw));
  } else {
    const gen = join(root, 'content', 'generated', `${slug}.json`);
    if (!existsSync(gen)) throw new Error(`${where}: copy references missing slug, no generated data (run npm run sync)`);
    data = JSON.parse(readFileSync(gen, 'utf8')) as ProjectData;
  }

  const labels = new Set(data.results.map((r) => r.label));
  for (const label of copy.show) {
    if (!labels.has(label)) throw new Error(`${where}: show label "${label}" is not in results`);
  }
  if (!numberAppearsIn(copy.keyNumber.value, sourceText(data, facts))) {
    throw new Error(`${where}: number not found in README: ${copy.keyNumber.value}`);
  }

  return {
    ...data,
    ...copy,
    area: data.area,
    stack: data.stack.length ? data.stack : (copy.stack ?? []),
    ...(facts ? { facts } : {}),
  };
}

export function loadArea(area: Area, root = process.cwd()): AreaCopy {
  const where = `area ${area}`;
  const copy = parseAreaCopy(readYaml(copyPath(root, 'areas', `${area}.yml`), where), where);
  if (copy.slug !== area) throw new Error(`${where}: file says slug "${copy.slug}"`);
  return copy;
}

export function loadHome(root = process.cwd()): HomeCopy {
  const where = 'home';
  const home = parseHomeCopy(readYaml(copyPath(root, 'home.yml'), where), where);
  const cache = new Map<string, Project>();
  const get = (slug: string) => {
    let p = cache.get(slug);
    if (!p) cache.set(slug, (p = loadProject(slug, root)));
    return p;
  };
  for (const item of home.proof) {
    const p = get(item.slug);
    if (!p.strong) throw new Error(`${where}: proof project ${item.slug} is not strong`);
    if (!numberAppearsIn(item.value, sourceText(p, p.facts))) {
      throw new Error(`${where}: number not found in README: ${item.value} (${item.slug})`);
    }
  }
  for (const slug of home.selected) {
    if (!get(slug).strong) throw new Error(`${where}: selected project ${slug} is not strong`);
  }
  return home;
}

/** The 52 showcase projects from the repo map, then JigsolOS. */
export function allProjects(root = process.cwd()): Project[] {
  const slugs = loadRepoMap(join(root, 'content', 'repos.json')).map((r) => r.slug);
  return [...slugs, JIGSOLOS].map((s) => loadProject(s, root));
}
