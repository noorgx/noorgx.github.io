// Refuses a launch while copy is in draft, while the built site leaks private strings,
// or while an internal link or image points at a missing file. Run after `next build`.
// Usage: npx tsx scripts/launch-check.ts [--allow-drafts]
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { parse } from 'yaml';
import { homedir, userInfo } from 'node:os';

const OUT = 'out';
const problems: string[] = [];
const allowDrafts = process.argv.includes('--allow-drafts');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

// 1. No drafts left.
const copyFiles = walk('content/copy').filter((f) => f.endsWith('.yml'));
const drafts = copyFiles.filter((f) => parse(readFileSync(f, 'utf8'))?.draft === true);
if (drafts.length && !allowDrafts) problems.push(`${drafts.length} copy files still have draft: true`);

// 2. No private strings or em dashes in the built text files.
const user = userInfo().username.toLowerCase();
const banned: [string, RegExp][] = [
  ['em dash', /\u2014/],
  // On a CI runner the user name ("runner") is generic and not private: only check it on a local machine.
  ...(process.env.CI ? [] : [['local user name', new RegExp(`\\b${user}\\b`, 'i')] as [string, RegExp]]),
  ['gmail address', /[a-z0-9._%+-]+@gmail\.com/i],
  ['Windows user path', /[A-Z]:[\\/]+Users[\\/]/i],
  ['home folder', new RegExp(homedir().replace(/[\\/]+/g, '[\\\\/]+'), 'i')],
];
const textExt = new Set(['.html', '.txt', '.xml', '.json', '.js', '.css']);
const files = walk(OUT);
for (const f of files.filter((f) => textExt.has(extname(f)))) {
  const text = readFileSync(f, 'utf8');
  for (const [name, re] of banned) if (re.test(text)) problems.push(`${name} in ${f}`);
}

// 3. Every internal href/src resolves to a file in out/.
const resolve = (url: string) => {
  const path = decodeURIComponent(url.split(/[?#]/)[0]);
  const candidates = path.endsWith('/') ? [join(OUT, path, 'index.html')] : [join(OUT, path), join(OUT, path, 'index.html'), join(OUT, `${path}.html`)];
  return candidates.some((c) => existsSync(c));
};
let links = 0;
for (const f of files.filter((f) => f.endsWith('.html'))) {
  const html = readFileSync(f, 'utf8');
  for (const m of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    if (m[1].startsWith('//')) continue;
    links++;
    if (!resolve(m[1])) problems.push(`broken link ${m[1]} in ${f}`);
  }
}

const pages = files.filter((f) => f.endsWith('index.html')).length;
console.log(`pages ${pages}, internal links checked ${links}, copy files ${copyFiles.length} (${drafts.length} drafts)`);
if (problems.length) {
  console.error([...new Set(problems)].slice(0, 40).join('\n'));
  console.error(`launch check FAILED: ${problems.length} problems`);
  process.exit(1);
}
console.log('launch check passed');
