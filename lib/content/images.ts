// Screenshot and diagram planning (pure) plus WebP rendering with sharp.
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import sharp from 'sharp';
import { parse as parseYaml } from 'yaml';
import type { DiagramSlot } from './types';

export const SHOT_WIDTH = 1600;
export const THUMB_WIDTH = 640;
export const DIAGRAM_WIDTH = 1800;

const IMAGE = /\.(png|jpe?g|webp)$/i;

export interface PlannedShot {
  file: string;
  src: string;
  thumb: string;
  caption: string;
}

export interface PlannedDiagram {
  slot: DiagramSlot;
  file: string;
  title: string;
  src: string;
}

/** "01-theme-check.png" or "9-state-machines.png" to "Theme check" / "State machines". */
function nameFromFile(file: string): string {
  const words = file.replace(IMAGE, '').replace(/^\d+[a-z]?[-_]/i, '').replace(/[-_]+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function parseCaptions(yml: string | null): Record<string, string> {
  if (!yml) return {};
  const data = parseYaml(yml) as Record<string, unknown> | null;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(data ?? {})) {
    if (typeof v === 'string') out[k] = v.trim();
  }
  return out;
}

export function planShots(slug: string, files: string[], captions: Record<string, string>): PlannedShot[] {
  return files
    .filter((f) => IMAGE.test(f))
    .sort()
    .map((file) => {
      const base = file.replace(IMAGE, '');
      return {
        file,
        src: `/img/${slug}/${base}.webp`,
        thumb: `/img/${slug}/${base}-${THUMB_WIDTH}.webp`,
        caption: captions[file] || nameFromFile(file),
      };
    });
}

const decodeXml = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');

/** Page names of a draw.io file by slot number, without the leading number. */
export function diagramTitles(drawio: string | null): Map<number, string> {
  const titles = new Map<number, string>();
  if (!drawio) return titles;
  for (const m of drawio.matchAll(/<diagram\b[^>]*\bname="([^"]*)"/g)) {
    const name = decodeXml(m[1]).trim();
    const n = name.match(/^(\d+)[.):]?\s+(.+)$/);
    if (n && !titles.has(Number(n[1]))) titles.set(Number(n[1]), n[2].trim());
  }
  return titles;
}

/** One entry per slot 1 to 9 whose PNG exists; missing slots are left out. */
export function planDiagrams(slug: string, files: string[], titles: Map<number, string>): PlannedDiagram[] {
  const out: PlannedDiagram[] = [];
  for (let slot = 1; slot <= 9; slot++) {
    const file = files.filter((f) => new RegExp(`^${slot}-.+\\.png$`, 'i').test(f)).sort()[0];
    if (!file) continue;
    out.push({
      slot: slot as DiagramSlot,
      file,
      title: titles.get(slot) || nameFromFile(file),
      src: `/img/${slug}/diagram-${slot}.webp`,
    });
  }
  return out;
}

async function writeWebp(input: string, output: string, width: number) {
  await mkdir(dirname(output), { recursive: true });
  return sharp(input)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(output);
}

/** Writes the full and thumbnail WebP of a screenshot; returns the full size. */
export async function renderShot(input: string, full: string, thumb: string) {
  const info = await writeWebp(input, full, SHOT_WIDTH);
  await writeWebp(input, thumb, THUMB_WIDTH);
  return { w: info.width, h: info.height };
}

export async function renderDiagram(input: string, output: string) {
  await writeWebp(input, output, DIAGRAM_WIDTH);
}
