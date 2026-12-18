import { describe, expect, it } from 'vitest';
import { loadRepoMap, validateRepoMap } from '../../lib/content/repos';
import type { RepoEntry } from '../../lib/content/types';

describe('content/repos.json', () => {
  const repos = loadRepoMap();

  it('has the 52 showcase projects with unique slugs', () => {
    expect(repos).toHaveLength(52);
    expect(new Set(repos.map((r) => r.slug)).size).toBe(52);
  });

  it('has 5 cloud-devops, 3 mobile and 4 in every other area', () => {
    const counts: Record<string, number> = {};
    for (const r of repos) counts[r.area] = (counts[r.area] ?? 0) + 1;
    expect(Object.keys(counts)).toHaveLength(13);
    for (const [area, n] of Object.entries(counts)) {
      expect(n, area).toBe(area === 'cloud-devops' ? 5 : area === 'mobile' ? 3 : 4);
    }
  });

  it('maps integration-hub to A4 in architecture', () => {
    expect(repos.find((r) => r.slug === 'integration-hub')).toEqual({
      id: 'A4',
      slug: 'integration-hub',
      repo: 'integration-hub',
      area: 'architecture',
    });
  });
});

describe('validateRepoMap', () => {
  const ok: RepoEntry = { id: 'A4', slug: 'integration-hub', repo: 'integration-hub', area: 'architecture' };

  it('rejects an unknown area', () => {
    expect(() => validateRepoMap([{ ...ok, area: 'robots' as never }])).toThrow(/unknown area/);
  });

  it('rejects a duplicate slug', () => {
    expect(() => validateRepoMap([ok, ok])).toThrow(/duplicate slug/);
  });

  it('rejects a repo name that is not a plain name', () => {
    expect(() => validateRepoMap([{ ...ok, repo: '../x' }])).toThrow(/bad repo/);
  });
});
