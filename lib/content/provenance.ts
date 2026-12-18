// Checks that a number written in copy really appears in a README line.
// Both sides are normalized first, so "5,000" matches "5000", "12 s" matches
// "12s", "19 → 5" matches "19 to 5" and "34 / 34" matches "34 of 34".

const UNITS = 'ms|s|sec|min|h|kb|mb|gb|tb|x|fps|%';

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|__|`/g, '')
    .replace(/~\s*(?=\d)/g, '')
    .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
    .replace(/→|->|⇒/g, ' to ')
    .replace(new RegExp(`(\\d)\\s+(${UNITS})(?![a-z])`, 'g'), '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function tokenPattern(token: string): string {
  if (token === 'to') return '(?:to|\\|)';
  if (token === 'of' || token === '/') return '(?:of|/)';
  return escape(token);
}

const CONNECTORS = new Set(['to', 'of', '/']);

/** True when `value` appears in `text` after both are normalized. */
export function numberAppearsIn(value: string, text: string): boolean {
  const v = normalize(value).replace(/\s*\/\s*/g, ' / ');
  if (!v) return false;
  const tokens = v.split(' ');
  let body = tokenPattern(tokens[0]);
  for (let i = 1; i < tokens.length; i++) {
    const loose = CONNECTORS.has(tokens[i]) || CONNECTORS.has(tokens[i - 1]);
    body += (loose ? '\\s*' : '\\s+') + tokenPattern(tokens[i]);
  }
  const start = /^\d/.test(v) ? '(?<![\\d.])' : '(?<![a-z0-9])';
  const end = /\d$/.test(v) ? '(?!\\.?\\d)' : '(?![a-z0-9])';
  return new RegExp(start + body + end).test(normalize(text));
}
