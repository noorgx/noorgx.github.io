export const AREAS = [
  'ai-agents',
  'cloud-devops',
  'cybersecurity',
  'data-engineering',
  'architecture',
  'apis-payments',
  'workflow-automation',
  'full-stack',
  'shopify-ecommerce',
  'machine-learning',
  'qa-testing',
  'web-scraping',
  'mobile',
] as const;

export type Area = (typeof AREAS)[number];

/** One measured result. `source` is the exact README line it came from. */
export interface ResultRow {
  label: string;
  value: string;
  source: string;
}

export interface Shot {
  src: string;
  thumb: string;
  caption: string;
  w: number;
  h: number;
}

export type DiagramSlot = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface Diagram {
  slot: DiagramSlot;
  title: string;
  src: string;
}

export type CheckedHow = 'ci' | 'local' | 'emulator' | 'sample' | 'real-work';

export interface ProjectData {
  slug: string;
  id: string;
  repo: string;
  repoUrl: string;
  title: string;
  area: Area;
  stack: string[];
  results: ResultRow[];
  findings: string[];
  shots: Shot[];
  diagrams: Diagram[];
  checkedHow: CheckedHow;
  readmeSha: string;
}

/** One row of the committed content/repos.json map. */
export interface RepoEntry {
  id: string;
  slug: string;
  repo: string;
  area: Area;
}
