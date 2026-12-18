// Shapes of the hand-written copy files, and the checks that read them.
import { AREAS, type Area } from './types';

export interface KeyNumber {
  value: string;
  meaning: string;
}

export interface ProjectCopy {
  slug: string;
  headline: [string, string];
  summary: string;
  keyNumber: KeyNumber;
  /** Labels of the results to show, 1 to 4. */
  show: string[];
  /** True only for projects with a measured end-to-end run. */
  strong: boolean;
  draft: boolean;
  /** Used when the generated stack is empty. */
  stack?: string[];
}

export interface AreaPhoto {
  url: string;
  credit: string;
  creditUrl: string;
  alt: string;
}

export interface AreaCopy {
  slug: Area;
  title: string;
  intro: string;
  skills: string[];
  photo: AreaPhoto;
  draft: boolean;
}

export interface ProofItem {
  slug: string;
  value: string;
  meaning: string;
}

export interface HomeCopy {
  proof: ProofItem[];
  selected: string[];
}

const fail = (where: string, msg: string): never => {
  throw new Error(`${where}: ${msg}`);
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, where: string, name: string): string =>
  typeof v === 'string' && v.trim() ? v : fail(where, `${name} must be a non-empty string`);
const strList = (v: unknown, where: string, name: string): string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string' && x.trim())
    ? (v as string[])
    : fail(where, `${name} must be a list of non-empty strings`);

/** Throws on any em dash in any string of the parsed file. */
export function rejectEmDash(value: unknown, where: string): void {
  if (typeof value === 'string') {
    if (value.includes('\u2014')) fail(where, `em dash in "${value.slice(0, 60)}"`);
  } else if (Array.isArray(value)) {
    value.forEach((v) => rejectEmDash(v, where));
  } else if (isObj(value)) {
    Object.values(value).forEach((v) => rejectEmDash(v, where));
  }
}

function keyNumber(v: unknown, where: string): KeyNumber {
  if (!isObj(v)) return fail(where, 'keyNumber must be { value, meaning }');
  return { value: str(v.value, where, 'keyNumber.value'), meaning: str(v.meaning, where, 'keyNumber.meaning') };
}

export function parseProjectCopy(raw: unknown, where: string): ProjectCopy {
  if (!isObj(raw)) return fail(where, 'copy must be a map');
  const headline = raw.headline;
  if (!Array.isArray(headline) || headline.length !== 2) return fail(where, 'headline must be two lines');
  const show = strList(raw.show, where, 'show');
  if (show.length < 1 || show.length > 4) return fail(where, `show must list 1 to 4 labels, got ${show.length}`);
  if (typeof raw.strong !== 'boolean') return fail(where, 'strong must be true or false');
  if (typeof raw.draft !== 'boolean') return fail(where, 'draft must be true or false');
  const copy: ProjectCopy = {
    slug: str(raw.slug, where, 'slug'),
    headline: [str(headline[0], where, 'headline[0]'), str(headline[1], where, 'headline[1]')],
    summary: str(raw.summary, where, 'summary'),
    keyNumber: keyNumber(raw.keyNumber, where),
    show,
    strong: raw.strong,
    draft: raw.draft,
  };
  if (raw.stack !== undefined) copy.stack = strList(raw.stack, where, 'stack');
  return copy;
}

export function parseAreaCopy(raw: unknown, where: string): AreaCopy {
  if (!isObj(raw)) return fail(where, 'copy must be a map');
  const slug = str(raw.slug, where, 'slug');
  if (!(AREAS as readonly string[]).includes(slug)) return fail(where, `unknown area "${slug}"`);
  const skills = strList(raw.skills, where, 'skills');
  if (skills.length < 6 || skills.length > 10) return fail(where, `skills must be 6 to 10, got ${skills.length}`);
  const p = raw.photo;
  if (!isObj(p)) return fail(where, 'photo must be { url, credit, creditUrl, alt }');
  const photo: AreaPhoto = {
    url: str(p.url, where, 'photo.url'),
    credit: str(p.credit, where, 'photo.credit'),
    creditUrl: str(p.creditUrl, where, 'photo.creditUrl'),
    alt: str(p.alt, where, 'photo.alt'),
  };
  if (/plus\.unsplash\.com/.test(photo.url) || /plus\.unsplash\.com/.test(photo.creditUrl)) {
    return fail(where, 'photo is an Unsplash+ image, use a free Unsplash photo');
  }
  if (!photo.url.startsWith('https://unsplash.com/photos/')) return fail(where, 'photo.url must be an unsplash.com/photos page');
  if (typeof raw.draft !== 'boolean') return fail(where, 'draft must be true or false');
  return {
    slug: slug as Area,
    title: str(raw.title, where, 'title'),
    intro: str(raw.intro, where, 'intro'),
    skills,
    photo,
    draft: raw.draft,
  };
}

export function parseHomeCopy(raw: unknown, where: string): HomeCopy {
  if (!isObj(raw)) return fail(where, 'copy must be a map');
  const proof = raw.proof;
  if (!Array.isArray(proof) || proof.length !== 4) return fail(where, 'proof must have 4 items');
  const selected = strList(raw.selected, where, 'selected');
  if (selected.length < 4 || selected.length > 5) return fail(where, 'selected must have 4 or 5 slugs');
  return {
    proof: proof.map((p, i) => {
      if (!isObj(p)) return fail(where, `proof[${i}] must be a map`);
      return {
        slug: str(p.slug, where, `proof[${i}].slug`),
        value: str(p.value, where, `proof[${i}].value`),
        meaning: str(p.meaning, where, `proof[${i}].meaning`),
      };
    }),
    selected,
  };
}
