// Writes one HTML page with every draft (projects, areas, home picks) for the owner to review
// before launch. Not part of the site. Usage: npx tsx scripts/review-page.ts <out-dir>
import { mkdirSync, copyFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AREAS, type Area } from '../lib/content/types';
import { allProjects, loadArea, loadHome } from '../lib/content/load';
import { numberAppearsIn } from '../lib/content/provenance';

const out = process.argv[2];
if (!out) throw new Error('usage: review-page.ts <out-dir>');
mkdirSync(out, { recursive: true });

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const projects = allProjects();
const home = loadHome();

const areaHtml = AREAS.map((slug) => {
  const a = loadArea(slug);
  copyFileSync(join('public/static/areas', `${slug}.webp`), join(out, `area-${slug}.webp`));
  const [l1, l2] = a.intro.split('\n');
  return `<div class="item" data-choice="area:${slug}" onclick="toggleSelect(this)">
  <img src="/files/area-${slug}.webp" alt="">
  <div><h3>${esc(a.title)}</h3><p>${esc(l1)}<br>${esc(l2 ?? '')}</p>
  <p class="meta">Skills: ${a.skills.map(esc).join(' · ')}</p>
  <p class="meta">Photo: ${esc(a.photo.alt)} (by ${esc(a.photo.credit)})</p></div></div>`;
}).join('\n');

const groups: (Area | 'real-work')[] = [...AREAS, 'real-work'];
const projectHtml = groups.map((area) => {
  const rows = projects.filter((p) => p.area === area).map((p) => {
    const src = [...p.results.map((r) => r.source), ...(p.facts ?? [])].find((s) => numberAppearsIn(p.keyNumber.value, s)) ?? '';
    const shown = p.show.map((l) => p.results.find((r) => r.label === l)).filter(Boolean)
      .map((r) => `<li><b>${esc(r!.value)}</b> ${esc(r!.label)}</li>`).join('');
    return `<div class="item" data-choice="project:${p.slug}" onclick="toggleSelect(this)"><div>
  <div class="meta">${esc(p.slug)} · ${p.strong ? 'strong: can appear on home' : 'not strong: own page only'} · checked: ${esc(p.checkedHow)}</div>
  <h3>${esc(p.headline[0])}<br>${esc(p.headline[1])}</h3>
  <p>${esc(p.summary)}</p>
  <p><b>Key number:</b> ${esc(p.keyNumber.value)}: ${esc(p.keyNumber.meaning)}</p>
  <p class="src">From: ${esc(src.slice(0, 220))}</p>
  <ul>${shown}</ul></div></div>`;
  }).join('\n');
  return `<h2 class="sect">${esc(area === 'real-work' ? 'Real work' : loadArea(area).title)}</h2>${rows}`;
}).join('\n');

const homeHtml = `<div class="item"><div><h3>Home: 4 proof numbers</h3><ul>${home.proof.map((p) => `<li><b>${esc(p.value)}</b> ${esc(p.meaning)} (${esc(p.slug)})</li>`).join('')}</ul>
<h3>Home: selected work panels</h3><p>${home.selected.map(esc).join(', ')}</p></div></div>`;

writeFileSync(join(out, 'review.html'), `<style>
.item{display:flex;gap:16px;border:1px solid #ddd;border-radius:8px;padding:14px;margin:10px 0;cursor:pointer;background:#fff}
.item.selected{outline:3px solid #d33}
.item img{width:220px;height:130px;object-fit:cover;border-radius:6px}
.item h3{margin:4px 0 6px;font-size:20px}.item p{margin:4px 0}
.meta{font-size:12px;color:#666}.src{font-size:12px;color:#2440d8}
.sect{margin-top:34px}
</style>
<h2>Review every draft before launch</h2>
<p class="subtitle">Click anything you want changed (it turns red), then tell me in the terminal what to change. Anything not clicked is approved as written. ${projects.length} projects, ${AREAS.length} areas.</p>
${homeHtml}
<h2 class="sect">Areas</h2>
${areaHtml}
${projectHtml}
`);
console.log(`review page: ${projects.length} projects, ${AREAS.length} areas -> ${join(out, 'review.html')}`);
