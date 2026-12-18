// Next.js 16.5 static export names prefetch files with segmentPath.replace(/\//g, '.')
// (next/dist/export/index.js). On Windows the segment paths use backslashes, so the files land in
// nested folders (__next.about/__PAGE__.txt) instead of __next.about.__PAGE__.txt, and every
// link prefetch 404s. Linux builds (GitHub Actions) are correct. This step renames the Windows
// output to the same flat names, so a local build matches CI. No-op on other platforms.
import { readdirSync, statSync, renameSync, rmSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const OUT = 'out';

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

function fix(dir: string): number {
  let moved = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name.startsWith('__next.')) {
      for (const f of files(p)) {
        const flat = join(dir, `${name}.${relative(p, f).split(sep).join('.')}`);
        if (!existsSync(flat)) renameSync(f, flat);
        moved++;
      }
      rmSync(p, { recursive: true, force: true });
    } else {
      moved += fix(p);
    }
  }
  return moved;
}

if (process.platform === 'win32' && existsSync(OUT)) {
  console.log(`segment files renamed: ${fix(OUT)}`);
}
