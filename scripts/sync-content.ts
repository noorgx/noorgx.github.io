// Clones the project repos, parses each README, renders images to WebP and
// writes content/generated/<slug>.json. Run with `npm run sync`.
// Pass --no-fetch to reuse the clones already in .cache/repos.
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { homedir, userInfo } from 'node:os';
import { join } from 'node:path';
import {
  diagramTitles,
  parseCaptions,
  planDiagrams,
  planShots,
  renderDiagram,
  renderShot,
} from '../lib/content/images';
import { checkedHowFromReadme, parseReadme } from '../lib/content/parse-readme';
import { latestMainRunPassed, loadRepoMap, readmeSha, repoUrl, syncRepo } from '../lib/content/repos';
import type { ProjectData, RepoEntry, Shot } from '../lib/content/types';

const ROOT = process.cwd();
const CACHE = join(ROOT, '.cache', 'repos');
const OUT_JSON = join(ROOT, 'content', 'generated');
const OUT_IMG = join(ROOT, 'public', 'img');
const FETCH = !process.argv.includes('--no-fetch');
const CONCURRENCY = 4;

const readIfExists = (path: string) => (existsSync(path) ? readFileSync(path, 'utf8') : null);
const listDir = (path: string) => (existsSync(path) ? readdirSync(path) : []);
const fresh = (output: string, input: string) =>
  existsSync(output) && statSync(output).mtimeMs >= statSync(input).mtimeMs;
const diskPath = (webPath: string) => join(ROOT, 'public', ...webPath.split('/').filter(Boolean));

async function syncProject(entry: RepoEntry): Promise<ProjectData> {
  const dir = join(CACHE, entry.repo);
  if (FETCH || !existsSync(dir)) syncRepo(entry.repo, dir);

  const md = readFileSync(join(dir, 'README.md'), 'utf8');
  const parsed = parseReadme(md);

  const shotDir = join(dir, 'docs', 'screenshots');
  const planned = planShots(entry.slug, listDir(shotDir), parseCaptions(readIfExists(join(shotDir, 'captions.yml'))));
  const shots: Shot[] = [];
  for (const p of planned) {
    const input = join(shotDir, p.file);
    const full = diskPath(p.src);
    const thumb = diskPath(p.thumb);
    let size;
    if (fresh(full, input) && fresh(thumb, input)) {
      const { default: sharp } = await import('sharp');
      const meta = await sharp(full).metadata();
      size = { w: meta.width!, h: meta.height! };
    } else {
      size = await renderShot(input, full, thumb);
    }
    shots.push({ src: p.src, thumb: p.thumb, caption: p.caption, ...size });
  }

  const diagramDir = join(dir, 'docs', 'diagrams');
  const titles = diagramTitles(readIfExists(join(diagramDir, 'architecture.drawio')));
  const diagrams = planDiagrams(entry.slug, listDir(diagramDir), titles);
  for (const d of diagrams) {
    const input = join(diagramDir, d.file);
    const output = diskPath(d.src);
    if (!fresh(output, input)) await renderDiagram(input, output);
  }

  // Remove images left over from an earlier sync of this project.
  const keep = new Set([...shots.flatMap((s) => [s.src, s.thumb]), ...diagrams.map((d) => d.src)].map((s) => s.split('/').pop()));
  const imgDir = join(OUT_IMG, entry.slug);
  for (const f of listDir(imgDir)) if (!keep.has(f)) rmSync(join(imgDir, f));

  return {
    slug: entry.slug,
    id: entry.id,
    repo: entry.repo,
    repoUrl: repoUrl(entry.repo),
    title: parsed.title,
    area: entry.area,
    stack: parsed.stack,
    results: parsed.results,
    findings: parsed.findings,
    shots,
    diagrams: diagrams.map(({ slot, title, src }) => ({ slot, title, src })),
    checkedHow: checkedHowFromReadme(md, await latestMainRunPassed(entry.repo)),
    readmeSha: readmeSha(dir),
  };
}

/** Fails the sync when an output path is missing or leaks a local name. */
function verify(projects: ProjectData[]): string[] {
  const problems: string[] = [];
  for (const p of projects) {
    for (const src of [...p.shots.flatMap((s) => [s.src, s.thumb]), ...p.diagrams.map((d) => d.src)]) {
      if (!existsSync(diskPath(src))) problems.push(`${p.slug}: missing ${src}`);
    }
  }
  // This machine's user name, home folder and any Windows drive path.
  // On a CI runner the user name is a generic word ("runner") that READMEs use, and it is not private: skip it there.
  const local = [process.env.CI ? '' : userInfo().username, homedir()].filter((s) => s.length > 2);
  const leak = new RegExp(
    [...local.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), '[a-z]:\\\\{1,2}users'].join('|'),
    'i',
  );
  for (const f of listDir(OUT_JSON)) {
    if (leak.test(readFileSync(join(OUT_JSON, f), 'utf8'))) problems.push(`${f}: contains a local name or path`);
  }
  for (const d of listDir(OUT_IMG)) {
    for (const f of listDir(join(OUT_IMG, d))) if (leak.test(`${d}/${f}`)) problems.push(`img ${d}/${f}: local name`);
  }
  return problems;
}

async function main() {
  const repos = loadRepoMap();
  mkdirSync(CACHE, { recursive: true });
  mkdirSync(OUT_JSON, { recursive: true });

  const projects: ProjectData[] = [];
  const failed: string[] = [];
  const queue = [...repos];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      for (let entry = queue.shift(); entry; entry = queue.shift()) {
        try {
          const data = await syncProject(entry);
          writeFileSync(join(OUT_JSON, `${entry.slug}.json`), JSON.stringify(data, null, 2) + '\n');
          projects.push(data);
        } catch (err) {
          failed.push(`${entry.slug}: ${(err as Error).message}`);
        }
      }
    }),
  );

  // Drop JSON for projects no longer in the map.
  const slugs = new Set(repos.map((r) => r.slug));
  for (const f of listDir(OUT_JSON)) if (f.endsWith('.json') && !slugs.has(f.slice(0, -5))) rmSync(join(OUT_JSON, f));

  projects.sort((a, b) => a.slug.localeCompare(b.slug));
  const images = projects.reduce((n, p) => n + p.shots.length * 2 + p.diagrams.length, 0);
  const how: Record<string, number> = {};
  for (const p of projects) how[p.checkedHow] = (how[p.checkedHow] ?? 0) + 1;
  console.log(`projects: ${projects.length} of ${repos.length}`);
  console.log(`images: ${images} (${projects.reduce((n, p) => n + p.shots.length, 0)} screenshots, ${projects.reduce((n, p) => n + p.diagrams.length, 0)} diagrams)`);
  console.log(`checked: ${JSON.stringify(how)}`);
  const noResults = projects.filter((p) => p.results.length === 0).map((p) => p.slug);
  console.log(`no results: ${noResults.join(', ') || 'none'}`);
  const gaps = projects.filter((p) => p.diagrams.length < 9).map((p) => `${p.slug} (has ${p.diagrams.map((d) => d.slot).join(',') || 'none'})`);
  console.log(`missing diagram slots: ${gaps.join('; ') || 'none'}`);
  const noShots = projects.filter((p) => p.shots.length === 0).map((p) => p.slug);
  console.log(`no screenshots: ${noShots.join(', ') || 'none'}`);

  const problems = [...failed, ...verify(projects)];
  if (problems.length > 0) {
    console.error(`sync failed:\n  ${problems.join('\n  ')}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
