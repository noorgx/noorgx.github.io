import { describe, expect, it } from 'vitest';
import { firstSentence, neighbours, recentWork, shortTitle, toItem } from '../../lib/listing';

describe('shortTitle', () => {
  it('keeps the text before the first colon', () => {
    expect(shortTitle('Billing Engine: subscriptions, usage and dunning')).toBe('Billing Engine');
  });

  it('keeps a title with no colon whole', () => {
    expect(shortTitle('Multi-cloud security posture')).toBe('Multi-cloud security posture');
  });
});

describe('firstSentence', () => {
  it('stops after the first full stop that ends a sentence', () => {
    expect(firstSentence('One hub between systems. It retries. It logs.')).toBe('One hub between systems.');
  });

  it('does not split inside a decimal number', () => {
    expect(firstSentence('It scored 0.999 on the test. Then more.')).toBe('It scored 0.999 on the test.');
  });

  it('returns the whole text when there is no full stop', () => {
    expect(firstSentence('No stop here')).toBe('No stop here');
  });
});

describe('recentWork', () => {
  const p = (slug: string, strong: boolean, area = 'ai-agents') => ({ slug, strong, area });
  const projects = [
    p('a', true),
    p('b', false),
    p('c', true),
    p('d', true),
    p('e', true),
    p('f', true),
    p('g', true),
    p('jigsolos', true, 'real-work'),
  ];

  it('puts the selected projects first, in their order', () => {
    expect(recentWork(['d', 'a'], projects, 2)).toEqual(['d', 'a']);
  });

  it('fills up to the limit with the next strong projects, in map order', () => {
    expect(recentWork(['d', 'a'], projects, 5)).toEqual(['d', 'a', 'c', 'e', 'f']);
  });

  it('skips weak projects and real work', () => {
    expect(recentWork(['a'], projects, 10)).toEqual(['a', 'c', 'd', 'e', 'f', 'g']);
  });
});

describe('toItem', () => {
  it('builds the card fields from a project', () => {
    const item = toItem({
      slug: 'x',
      area: 'mobile',
      title: 'Salon app: booking for salons',
      headline: ['12 bookings.', 'No clashes.'],
      summary: 'A booking app. It syncs.',
      keyNumber: { value: '12', meaning: 'bookings made' },
    });
    expect(item).toEqual({
      slug: 'x',
      area: 'mobile',
      title: 'Salon app',
      sub: '12 bookings. No clashes.',
      text: 'A booking app.',
      num: { value: '12', meaning: 'bookings made' },
    });
  });
});

describe('neighbours', () => {
  it('gives the previous and next slug, wrapping at the ends', () => {
    expect(neighbours(['a', 'b', 'c'], 'b')).toEqual({ prev: 'a', next: 'c' });
    expect(neighbours(['a', 'b', 'c'], 'a')).toEqual({ prev: 'c', next: 'b' });
    expect(neighbours(['a', 'b', 'c'], 'c')).toEqual({ prev: 'b', next: 'a' });
  });

  it('gives nothing when the project is alone', () => {
    expect(neighbours(['a'], 'a')).toEqual({ prev: null, next: null });
  });
});
