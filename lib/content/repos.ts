// The committed project to repo map, plus git and GitHub access for the sync.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AREAS, type RepoEntry } from './types';

export const OWNER = 'noorgx';
export const repoUrl = (repo: string) => `https://github.com/${OWNER}/${repo}`;

const REPO_NAME = /^[a-z0-9][a-z0-9._-]*$/i;

export function validateRepoMap(entries: RepoEntry[]): RepoEntry[] {
  const slugs = new Set<string>();
  for (const e of entries) {
    if (!(AREAS as readonly string[]).includes(e.area)) throw new Error(`unknown area "${e.area}" for ${e.slug}`);
    if (!REPO_NAME.test(e.repo) || e.repo.includes('..')) throw new Error(`bad repo name "${e.repo}"`);
    if (!REPO_NAME.test(e.slug) || e.slug.includes('..')) throw new Error(`bad slug "${e.slug}"`);
    if (slugs.has(e.slug)) throw new Error(`duplicate slug "${e.slug}"`);
    slugs.add(e.slug);
  }
  return entries;
}

export function loadRepoMap(path = join(process.cwd(), 'content', 'repos.json')): RepoEntry[] {
  return validateRepoMap(JSON.parse(readFileSync(path, 'utf8')) as RepoEntry[]);
}

const git = (args: string[], cwd?: string) =>
  execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

/** Shallow clone, or bring an existing clone to the remote's default branch head. */
export function syncRepo(repo: string, dir: string): void {
  if (existsSync(join(dir, '.git'))) {
    git(['fetch', '--depth', '1', 'origin', 'HEAD'], dir);
    git(['reset', '--hard', 'FETCH_HEAD'], dir);
  } else {
    git(['clone', '--depth', '1', `${repoUrl(repo)}.git`, dir]);
  }
}

/** Git blob id of README.md at the checked-out commit. */
export const readmeSha = (dir: string) => git(['rev-parse', 'HEAD:README.md'], dir);

function githubToken(): string | undefined {
  const env = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (env) return env;
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || undefined;
  } catch {
    return undefined;
  }
}

let token: string | undefined | null = null;

/** True when the latest GitHub Actions run on main finished with success. */
export async function latestMainRunPassed(repo: string): Promise<boolean> {
  if (token === null) token = githubToken();
  const res = await fetch(
    `https://api.github.com/repos/${OWNER}/${repo}/actions/runs?branch=main&per_page=1`,
    {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'portfolio-content-sync',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    },
  );
  if (!res.ok) throw new Error(`GitHub API ${res.status} for ${repo} runs`);
  const body = (await res.json()) as { workflow_runs?: { conclusion: string | null }[] };
  return body.workflow_runs?.[0]?.conclusion === 'success';
}
