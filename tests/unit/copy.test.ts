import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { stringify } from 'yaml';
import { describe, expect, it } from 'vitest';
import { allProjects, loadArea, loadHome, loadProject } from '../../lib/content/load';

const REAL = process.cwd();

/** A scratch content root holding generated JSON copied from the real one. */
function scratch(generated: string[]) {
  const root = mkdtempSync(join(tmpdir(), 'copy-test-'));
  mkdirSync(join(root, 'content', 'generated'), { recursive: true });
  mkdirSync(join(root, 'content', 'copy', 'projects'), { recursive: true });
  mkdirSync(join(root, 'content', 'copy', 'areas'), { recursive: true });
  for (const slug of generated) {
    cpSync(join(REAL, 'content', 'generated', `${slug}.json`), join(root, 'content', 'generated', `${slug}.json`));
  }
  const put = (rel: string, data: unknown) => writeFileSync(join(root, 'content', 'copy', rel), stringify(data));
  return { root, put };
}

const hub = (over: Record<string, unknown> = {}) => ({
  slug: 'integration-hub',
  headline: ['5,000 payments.', 'Exactly once.'],
  summary: 'Takes payment webhooks, answers duplicates, settles each payment once.',
  keyNumber: { value: '5,000', meaning: 'payments settled exactly once' },
  show: ['Inbox rows', 'Invoices'],
  strong: true,
  draft: true,
  ...over,
});

const shop = (over: Record<string, unknown> = {}) => ({
  slug: 'shopify-theme-performance-cro',
  headline: ['A theme.', 'Checked.'],
  summary: 'A Shopify theme tuned for speed.',
  keyNumber: { value: '4.2 KB', meaning: 'x' },
  show: ['Theme Check'],
  strong: false,
  draft: true,
  ...over,
});

describe('loadProject', () => {
  it('merges generated data and copy', () => {
    const { root, put } = scratch(['integration-hub']);
    put('projects/integration-hub.yml', hub());
    const p = loadProject('integration-hub', root);
    expect(p.repoUrl).toBe('https://github.com/noorgx/integration-hub');
    expect(p.headline).toEqual(['5,000 payments.', 'Exactly once.']);
    expect(p.strong).toBe(true);
  });

  it('throws "number not found in README" for a key number the README lacks', () => {
    const { root, put } = scratch(['integration-hub']);
    put('projects/integration-hub.yml', hub({ keyNumber: { value: '9,999', meaning: 'x' } }));
    expect(() => loadProject('integration-hub', root)).toThrow(/number not found in README/);
  });

  it('throws when a show label is not in results', () => {
    const { root, put } = scratch(['integration-hub']);
    put('projects/integration-hub.yml', hub({ show: ['Inbox rows', 'No such row'] }));
    expect(() => loadProject('integration-hub', root)).toThrow(/show label.*No such row/);
  });

  it('throws when the copy has no generated project', () => {
    const { root, put } = scratch([]);
    put('projects/integration-hub.yml', hub());
    expect(() => loadProject('integration-hub', root)).toThrow(/missing slug|no generated/i);
  });

  it('throws when there is no copy file for the slug', () => {
    const { root } = scratch(['integration-hub']);
    expect(() => loadProject('integration-hub', root)).toThrow(/copy/i);
  });

  it('throws on more than 4 shown results', () => {
    const { root, put } = scratch(['integration-hub']);
    put('projects/integration-hub.yml', hub({ show: ['Inbox rows', 'Invoices', 'Dead letters', 'Tests', 'Audit chain'] }));
    expect(() => loadProject('integration-hub', root)).toThrow(/show/);
  });

  it('throws on an em dash in the copy', () => {
    const { root, put } = scratch(['integration-hub']);
    put('projects/integration-hub.yml', hub({ summary: 'Settles once \u2014 always.' }));
    expect(() => loadProject('integration-hub', root)).toThrow(/em dash/);
  });

  it('uses the copy stack when the generated stack is empty', () => {
    const { root, put } = scratch(['integration-hub']);
    put('projects/integration-hub.yml', hub({ stack: ['Python', 'Temporal'] }));
    expect(loadProject('integration-hub', root).stack).toEqual(['Python', 'Temporal']);
  });
});

describe('loadArea', () => {
  const area = (over: Record<string, unknown> = {}) => ({
    slug: 'architecture',
    title: 'Architecture',
    intro: 'Systems that have to hold. Four builds with numbers.',
    skills: ['a', 'b', 'c', 'd', 'e', 'f'],
    photo: {
      url: 'https://unsplash.com/photos/abc',
      credit: 'Someone',
      creditUrl: 'https://unsplash.com/@someone',
      alt: 'A server room',
    },
    draft: true,
    ...over,
  });

  it('loads a valid area', () => {
    const { root, put } = scratch([]);
    put('areas/architecture.yml', area());
    expect(loadArea('architecture', root).title).toBe('Architecture');
  });

  it('rejects an Unsplash+ photo', () => {
    const { root, put } = scratch([]);
    put('areas/architecture.yml', area({ photo: { ...area().photo, url: 'https://plus.unsplash.com/premium_photo-1' } }));
    expect(() => loadArea('architecture', root)).toThrow(/unsplash\+/i);
  });

  it('rejects fewer than 6 skills', () => {
    const { root, put } = scratch([]);
    put('areas/architecture.yml', area({ skills: ['a', 'b'] }));
    expect(() => loadArea('architecture', root)).toThrow(/skills/);
  });
});

describe('loadHome', () => {
  const proof = [
    { slug: 'integration-hub', value: '5,000', meaning: 'payments settled once' },
    { slug: 'integration-hub', value: '4,916', meaning: 'invoices' },
    { slug: 'integration-hub', value: '84', meaning: 'dead letters' },
    { slug: 'integration-hub', value: '177 s', meaning: 'end to end' },
  ];

  it('loads when proof and selected are strong and sourced', () => {
    const { root, put } = scratch(['integration-hub']);
    put('projects/integration-hub.yml', hub());
    writeFileSync(
      join(root, 'content', 'copy', 'home.yml'),
      stringify({ proof, selected: ['integration-hub', 'integration-hub', 'integration-hub', 'integration-hub'] }),
    );
    expect(loadHome(root).proof).toHaveLength(4);
  });

  it('throws when selected contains a project with strong: false', () => {
    const { root, put } = scratch(['integration-hub', 'shopify-theme-performance-cro']);
    put('projects/integration-hub.yml', hub());
    put('projects/shopify-theme-performance-cro.yml', shop({ keyNumber: { value: '4.2 KB', meaning: 'x' } }));
    writeFileSync(
      join(root, 'content', 'copy', 'home.yml'),
      stringify({
        proof,
        selected: ['integration-hub', 'integration-hub', 'integration-hub', 'shopify-theme-performance-cro'],
      }),
    );
    expect(() => loadHome(root)).toThrow(/strong/);
  });

  it('throws when a proof number is not in that project', () => {
    const { root, put } = scratch(['integration-hub']);
    put('projects/integration-hub.yml', hub());
    writeFileSync(
      join(root, 'content', 'copy', 'home.yml'),
      stringify({
        proof: [{ ...proof[0], value: '9,999' }, ...proof.slice(1)],
        selected: ['integration-hub', 'integration-hub', 'integration-hub', 'integration-hub'],
      }),
    );
    expect(() => loadHome(root)).toThrow(/number not found in README/);
  });
});

describe('real content', () => {
  it('allProjects() returns 53', () => {
    expect(allProjects(REAL)).toHaveLength(53);
  });

  it('loads JigsolOS as real work', () => {
    const p = loadProject('jigsolos', REAL);
    expect(p.checkedHow).toBe('real-work');
    expect(p.keyNumber.value).toBe('71');
  });

  it('loads all 13 areas and the home page with no throws', () => {
    for (const a of [
      'ai-agents', 'cloud-devops', 'cybersecurity', 'data-engineering', 'architecture', 'apis-payments',
      'workflow-automation', 'full-stack', 'shopify-ecommerce', 'machine-learning', 'qa-testing',
      'web-scraping', 'mobile',
    ] as const) {
      expect(loadArea(a, REAL).slug).toBe(a);
    }
    const home = loadHome(REAL);
    expect(home.proof).toHaveLength(4);
    expect(home.selected.length).toBeGreaterThanOrEqual(4);
  });
});
