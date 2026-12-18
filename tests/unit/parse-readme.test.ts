import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkedHowFromReadme, parseReadme } from '../../lib/content/parse-readme';
import { numberAppearsIn } from '../../lib/content/provenance';

const fixture = (name: string) =>
  readFileSync(join(__dirname, '..', 'fixtures', `readme-${name}.md`), 'utf8');

const lines = (md: string) => md.split(/\r?\n/);

describe('parseReadme on a table Results section (integration-hub)', () => {
  const md = fixture('integration-hub');
  const parsed = parseReadme(md);

  it('reads the title from the h1', () => {
    expect(parsed.title).toBe('Integration hub: durable API and webhook platform');
  });

  it('yields the 5,000 of 5,000 row with its exact README line as source', () => {
    const row = parsed.results.find((r) => r.value === '5,000 of 5,000');
    expect(row).toBeDefined();
    expect(row!.label).toBe('Inbox rows');
    expect(row!.source).toBe(
      '| Inbox rows | **5,000 of 5,000**, every one started a workflow (outbox drained) |',
    );
    expect(lines(md)).toContain(row!.source);
  });

  it('keeps context before a bold value when it is short', () => {
    const row = parsed.results.find((r) => r.label === 'Deliveries received');
    expect(row!.value).toBe('5,501 (501 duplicates): 5,000 answered 200, 501 answered 208');
  });

  it('reads every top-level item under What testing found', () => {
    expect(parsed.findings).toHaveLength(6);
    expect(parsed.findings[0]).toMatch(/^Temporal's SQLite capped everything: median/);
    expect(parsed.findings.join(' ')).not.toContain('**');
  });

  it('gives labels that are unique within the project', () => {
    const labels = parsed.results.map((r) => r.label);
    expect(new Set(labels).size).toBe(labels.length);
  });
});

describe('parseReadme drops results with no number (shopify-theme)', () => {
  const md = fixture('shopify-theme');
  const parsed = parseReadme(md);

  it('keeps the measured rows', () => {
    expect(parsed.results.map((r) => [r.label, r.value])).toEqual([
      ['Theme Check', '0 errors'],
      ['JS added', '4.2 KB'],
    ]);
  });

  it('never yields a row whose value has no digit, such as "not measured yet"', () => {
    expect(parsed.results.some((r) => /not measured/i.test(r.value))).toBe(false);
  });

  it('reads the stack line into a list', () => {
    expect(parsed.stack[0]).toBe('Liquid');
    expect(parsed.stack).toContain('Shopify Rollouts');
    expect(parsed.stack).toHaveLength(10);
  });

  it('reads numbered findings', () => {
    expect(parsed.findings).toHaveLength(2);
  });
});

describe('parseReadme on a bullet Results section', () => {
  const md = fixture('bullets');
  const parsed = parseReadme(md);

  it('yields at least one result', () => {
    expect(parsed.results.length).toBeGreaterThanOrEqual(1);
  });

  it('splits a "Label: value" bullet and keeps its first line as source', () => {
    const row = parsed.results.find((r) => r.label === 'End to end on the live portals');
    expect(row!.value).toBe('74 audited steps, 68 with screenshots');
    expect(lines(md)).toContain(row!.source);
    const tests = parsed.results.find((r) => r.label === 'Tests');
    expect(tests!.value).toBe('15');
  });

  it('keeps a bullet that starts with a number', () => {
    const row = parsed.results.find((r) => r.value.startsWith('1,000'));
    expect(row).toBeDefined();
    expect(numberAppearsIn(row!.value, row!.source)).toBe(true);
  });

  it('skips bullets with no number and uses only the first line of a wrapped bullet', () => {
    expect(parsed.results.some((r) => r.label.includes('money'))).toBe(false);
    expect(parsed.results.some((r) => r.source.includes('still logs in'))).toBe(false);
  });
});

describe('parseReadme without a Results section', () => {
  const parsed = parseReadme(fixture('no-results'));

  it('returns empty results and findings', () => {
    expect(parsed.results).toEqual([]);
    expect(parsed.findings).toEqual([]);
  });

  it('reads a stack given as a list under "Stack:"', () => {
    expect(parsed.stack).toEqual(['Airtable', 'Notion API', 'Google Sheets + Apps Script']);
  });
});

describe('parseReadme on before and after tables and bold-label bullets (cloud-posture)', () => {
  const parsed = parseReadme(fixture('cloud-posture'));

  it('joins before and after columns with an arrow that provenance accepts', () => {
    const row = parsed.results.find((r) => r.label === 'Failing');
    expect(row!.value).toBe('19 → 5');
    expect(numberAppearsIn(row!.value, row!.source)).toBe(true);
  });

  it('reads bold-label bullets', () => {
    expect(parsed.results.find((r) => r.label === 'Drift')!.value).toBe('30.2 s');
    expect(parsed.results.find((r) => r.label === 'Remediation run')!.value).toBe(
      '17 actions in 0.46 s',
    );
  });

  it('every value is backed by its own source line', () => {
    for (const r of parsed.results) {
      expect(numberAppearsIn(r.value, r.source), `${r.label}: ${r.value}`).toBe(true);
    }
  });
});

describe('parseReadme on a table with more than two columns', () => {
  const md = [
    '# Demo',
    '',
    '## Results',
    '',
    '| Measured | Rules baseline | Hosted model |',
    '|---|---|---|',
    '| Category accuracy | 0.96 (2 spam missed) | needs a key |',
    '| Scanned invoices read correctly | 6 / 6 | |',
    '| Cost per item | $0 | from real token usage at $4 / $20 per MTok |',
  ].join('\n');

  it('reads the column that holds the most numbers', () => {
    expect(parseReadme(md).results.map((r) => [r.label, r.value])).toEqual([
      ['Category accuracy', '0.96'],
      ['Scanned invoices read correctly', '6 / 6'],
      ['Cost per item', '$0'],
    ]);
  });
});

describe('every fixture result value carries a number found in its source', () => {
  for (const name of ['integration-hub', 'shopify-theme', 'bullets', 'cloud-posture']) {
    it(name, () => {
      const md = fixture(name);
      for (const r of parseReadme(md).results) {
        expect(r.value).toMatch(/\d/);
        expect(lines(md)).toContain(r.source);
        expect(numberAppearsIn(r.value, r.source), `${r.label}: ${r.value}`).toBe(true);
      }
    });
  }
});

describe('checkedHowFromReadme', () => {
  it('is ci when the latest main run passed', () => {
    expect(checkedHowFromReadme(fixture('shopify-theme'), true)).toBe('ci');
  });

  it('is emulator when the README names an emulator or a mock', () => {
    expect(checkedHowFromReadme(fixture('cloud-posture'), false)).toBe('emulator');
    expect(checkedHowFromReadme(fixture('bullets'), false)).toBe('emulator');
  });

  it('is sample when the README says sample data', () => {
    expect(checkedHowFromReadme(fixture('no-results'), false)).toBe('sample');
  });

  it('is local otherwise', () => {
    expect(checkedHowFromReadme(fixture('shopify-theme'), false)).toBe('local');
    expect(checkedHowFromReadme(fixture('integration-hub'), false)).toBe('local');
  });
});
