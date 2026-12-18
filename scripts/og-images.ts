// Renders one 1200x630 link-preview image per page into public/og/ (generated, not committed).
// Usage: npx tsx scripts/og-images.ts
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { AREAS } from '../lib/content/types';
import { allProjects, loadArea } from '../lib/content/load';
import { SITE } from '../lib/site';

const OUT = 'public/og';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function ogSvg(lines: string[], note: string): string {
  // Fit the longest line into about 720 px so it stays clear of the circle (measured: about 0.43 em per character at this weight and spacing).
  const longest = Math.max(...lines.map((l) => l.length));
  const big = Math.min(lines.length > 2 ? 64 : 84, Math.floor(720 / (longest * 0.45)));
  const text = lines
    .map((l, i) => `<text x="72" y="${200 + i * (big + 8)}" font-size="${big}" font-weight="700" letter-spacing="-2">${esc(l)}</text>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#f6f5f1"/>
  <circle cx="1130" cy="90" r="300" fill="#ffe14d"/>
  <g font-family="Inter, Helvetica Neue, Arial, sans-serif" fill="#111">
    <text x="72" y="96" font-size="30" font-weight="700">${esc(SITE.name)}</text>
    ${text}
    <text x="72" y="560" font-size="28" fill="#5b5b5b">${esc(note)}</text>
  </g>
</svg>`;
}

async function write(key: string, lines: string[], note: string) {
  await sharp(Buffer.from(ogSvg(lines, note))).png().toFile(`${OUT}/${key}.png`);
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const note = `${SITE.role} · noorgx.github.io`;
  await write('home', ['I build AI agents', 'and secure cloud', 'systems.'], note);
  await write('about', ['Noor', 'CTO at Jigsol.ai'], '52 working systems across 13 areas');
  await write('areas', ['52 systems,', '13 areas.'], note);
  for (const a of AREAS) await write(`area-${a}`, [loadArea(a).title], note);
  for (const p of allProjects()) await write(`work-${p.slug}`, [...p.headline], note);
  console.log(`og images: ${3 + AREAS.length + allProjects().length}`);
}

main();
