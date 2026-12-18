// Pure parsers for the project READMEs. No file or network access here.
import type { CheckedHow, ProjectData, ResultRow } from './types';

type Parsed = Pick<ProjectData, 'title' | 'results' | 'findings' | 'stack'>;

interface Readme {
  title: string;
  intro: string[];
  sections: Map<string, string[]>;
  lines: string[];
}

/** Removes markdown markup and keeps the readable text. */
export function stripMd(s: string): string {
  return s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/\*\*|__|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitReadme(md: string): Readme {
  const lines = md.split(/\r?\n/);
  const sections = new Map<string, string[]>();
  const intro: string[] = [];
  let title = '';
  let current: string[] = intro;
  let inFence = false;
  for (const line of lines) {
    if (/^\s*```/.test(line)) inFence = !inFence;
    if (!inFence) {
      const h1 = line.match(/^#\s+(.+)$/);
      if (h1 && !title) {
        title = stripMd(h1[1]);
        continue;
      }
      const h2 = line.match(/^##\s+(.+)$/);
      if (h2) {
        current = [];
        const name = stripMd(h2[1]).toLowerCase();
        if (!sections.has(name)) sections.set(name, current);
        continue;
      }
    }
    current.push(line);
  }
  return { title, intro, sections, lines };
}

function section(readme: Readme, prefix: string): string[] {
  for (const [name, body] of readme.sections) {
    if (name.startsWith(prefix)) return body;
  }
  return [];
}

const hasDigit = (s: string) => /\d/.test(s);
const trimPunct = (s: string) => s.replace(/^[\s,;:]+|[\s,;:.]+$/g, '');

/**
 * The number a result cell or bullet states. Bold text wins: the value runs
 * to the end of the last bold part, keeping a short lead-in that holds a
 * number ("p50 **4.0 s**, p95 **6.1 s**"). Without bold, it is the first
 * clause that contains a digit.
 */
export function cellValue(raw: string): string {
  const text = raw
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`/g, '')
    .trim();
  const bolds = [...text.matchAll(/\*\*(.+?)\*\*/g)];
  if (bolds.length > 0) {
    const first = bolds[0].index!;
    const last = bolds[bolds.length - 1];
    const lead = stripMd(text.slice(0, first));
    const start = lead.length <= 40 && hasDigit(lead) ? 0 : first;
    const value = trimPunct(stripMd(text.slice(start, last.index! + last[0].length)));
    if (hasDigit(value)) return value;
  }
  const plain = stripMd(text);
  for (const clause of plain.split(/;\s+|:\s+|\s+\(|,\s+|\.\s+/)) {
    const value = trimPunct(clause.replace(/\)+$/, ''));
    if (hasDigit(value)) return value;
  }
  return '';
}

function splitCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

const isSeparator = (line: string) => /^\|?[\s:|-]+\|?$/.test(line.trim()) && line.includes('-');

function tableResults(body: string[], add: (label: string, value: string, source: string) => void) {
  for (let i = 0; i + 1 < body.length; i++) {
    if (!body[i].trim().startsWith('|') || !isSeparator(body[i + 1])) continue;
    const header = splitCells(body[i]).map(stripMd);
    const beforeAfter = header.length > 2 && /^before\b/i.test(header[1]);
    let end = i + 2;
    while (end < body.length && body[end].trim().startsWith('|')) end++;
    const rows = body.slice(i + 2, end).map((line) => ({ line, cells: splitCells(line) }));
    // With more than two columns and no before/after pair, the value column is
    // the one holding the most numbers (the rightmost on a tie).
    let valueCol = 1;
    let best = -1;
    for (let c = 1; c < header.length; c++) {
      const count = rows.filter((r) => hasDigit(cellValue(r.cells[c] ?? ''))).length;
      if (count >= best) {
        best = count;
        valueCol = c;
      }
    }
    for (const { line, cells } of rows) {
      if (cells.length < 2) continue;
      let value: string;
      if (beforeAfter) {
        const parts = cells.slice(1).map(cellValue);
        value = parts.every(hasDigit) ? parts.join(' → ') : '';
      } else {
        value = cellValue(cells[valueCol] ?? '');
      }
      add(stripMd(cells[0]), value, line);
    }
    i = end - 1;
  }
}

function bulletResults(body: string[], add: (label: string, value: string, source: string) => void) {
  for (const line of body) {
    const m = line.match(/^(?:[-*]|\d+\.)\s+(.+)$/);
    if (!m) continue;
    const text = m[1];
    const boldLabel = text.match(/^\*\*([^*]+?)(:?)\*\*(:?)\s*(.*)$/);
    if (boldLabel && (boldLabel[2] || boldLabel[3])) {
      add(stripMd(boldLabel[1]), cellValue(boldLabel[4]), line);
      continue;
    }
    const plainLabel = text.match(/^([^:*`]{1,60}):\s+(.+)$/);
    if (plainLabel) {
      add(stripMd(plainLabel[1]), cellValue(plainLabel[2]), line);
      continue;
    }
    if (text.includes('**') || /^\d/.test(text)) {
      const label = stripMd(text).split(/[;:.](?=\s|$)/)[0].slice(0, 80).trim();
      add(label, cellValue(text), line);
    }
  }
}

function parseResults(readme: Readme): ResultRow[] {
  const body = section(readme, 'results');
  const results: ResultRow[] = [];
  const seen = new Map<string, number>();
  const add = (label: string, value: string, source: string) => {
    if (!label || !hasDigit(value)) return;
    const n = (seen.get(label) ?? 0) + 1;
    seen.set(label, n);
    results.push({ label: n === 1 ? label : `${label} (${n})`, value, source });
  };
  tableResults(body, add);
  bulletResults(body, add);
  // Keep README order so a page lists results as the README does.
  const order = new Map(readme.lines.map((l, i) => [l, i] as const));
  return results.sort((a, b) => (order.get(a.source) ?? 0) - (order.get(b.source) ?? 0));
}

function parseFindings(readme: Readme): string[] {
  const items: string[][] = [];
  for (const line of section(readme, 'what testing found')) {
    const m = line.match(/^(?:[-*]|\d+\.)\s+(.+)$/);
    if (m) items.push([m[1]]);
    else if (items.length > 0 && /^\s+\S/.test(line) && !/^\s+(?:[-*]|\d+\.)\s/.test(line)) {
      items[items.length - 1].push(line.trim());
    } else if (!line.trim()) continue;
    else if (items.length > 0 && !/^\s/.test(line)) break;
  }
  return items.map((parts) => stripMd(parts.join(' ')));
}

function splitTopLevel(s: string): string[] {
  const sep = s.includes(' · ') ? /^ · / : /^[,;] /;
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    const rest = s.slice(i);
    const hit = depth === 0 && rest.match(sep);
    if (hit) {
      out.push(cur);
      cur = '';
      i += hit[0].length - 1;
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out;
}

function dropParens(s: string): string {
  let prev;
  do {
    prev = s;
    s = s.replace(/\s*\([^()]*\)/g, '');
  } while (s !== prev);
  return s;
}

function parseStack(readme: Readme): string[] {
  const lines = readme.lines;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(?:[-*]\s+)?(?:\*\*)?stack(?::\*\*|\*\*:|:)\s*(.*)$/i);
    if (!m) continue;
    let items: string[];
    if (m[1].trim()) {
      items = splitTopLevel(m[1]);
    } else {
      items = [];
      for (let j = i + 1; j < lines.length; j++) {
        const li = lines[j].match(/^\s*[-*]\s+(.+)$/);
        if (!li) break;
        items.push(li[1]);
      }
    }
    return items.map((it) => trimPunct(stripMd(dropParens(it)))).filter(Boolean);
  }
  return [];
}

export function parseReadme(md: string): Parsed {
  const readme = splitReadme(md);
  return {
    title: readme.title,
    results: parseResults(readme),
    findings: parseFindings(readme),
    stack: parseStack(readme),
  };
}

const EMULATOR =
  /\bemulators?\b|\b(?:on|in) kind\b|\bstand-?ins?\b|\bstands in\b|\blocalstack\b|\bmocks?\b|\bmoto\b/i;
const SAMPLE = /\bsample (?:data|tenants?|outputs?|inputs?|accounts?)\b|\bare samples\b/i;

/**
 * How the results were checked: 'ci' when the latest main run passed, else
 * from what the README intro, Cloud version and Limits say.
 */
export function checkedHowFromReadme(md: string, ciPassed: boolean): CheckedHow {
  if (ciPassed) return 'ci';
  const readme = splitReadme(md);
  const text = [...readme.intro, ...section(readme, 'cloud version'), ...section(readme, 'limits')].join('\n');
  if (EMULATOR.test(text)) return 'emulator';
  if (SAMPLE.test(text)) return 'sample';
  return 'local';
}
