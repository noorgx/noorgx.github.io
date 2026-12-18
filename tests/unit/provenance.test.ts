import { describe, expect, it } from 'vitest';
import { numberAppearsIn } from '../../lib/content/provenance';

describe('numberAppearsIn', () => {
  it('ignores thousands separators', () => {
    expect(numberAppearsIn('5,000', 'all 5000 events')).toBe(true);
  });

  it('ignores the space between a number and its unit', () => {
    expect(numberAppearsIn('12 s', 'in 12s')).toBe(true);
  });

  it('treats an arrow and "to" as the same', () => {
    expect(numberAppearsIn('19 → 5', '19 to 5 failing')).toBe(true);
  });

  it('treats a slash and "of" as the same', () => {
    expect(numberAppearsIn('34 / 34', '34 of 34')).toBe(true);
  });

  it('finds a whole number inside a longer phrase', () => {
    expect(numberAppearsIn('302', 'totals 301 of 302')).toBe(true);
  });

  it('fails on a number that is not there', () => {
    expect(numberAppearsIn('303', 'totals 301 of 302')).toBe(false);
  });

  it('does not match part of a longer number', () => {
    expect(numberAppearsIn('30', 'totals 301 of 302')).toBe(false);
    expect(numberAppearsIn('5,000', 'all 15,000 events')).toBe(false);
    expect(numberAppearsIn('30.2 s', 'closed after 30.25 s')).toBe(false);
  });

  it('fails when the unit differs', () => {
    expect(numberAppearsIn('12 s', 'in 12 ms')).toBe(false);
  });

  it('reads through markdown bold and table cells', () => {
    expect(numberAppearsIn('19 → 5', '| Failing | **19** | **5** |')).toBe(true);
    expect(numberAppearsIn('5,000 of 5,000', '| Inbox rows | **5,000 of 5,000**, every one |')).toBe(true);
  });

  it('fails when the order is reversed', () => {
    expect(numberAppearsIn('5 → 19', '19 to 5 failing')).toBe(false);
  });

  it('ignores a "~" (about) sign before a number, but not a different number', () => {
    expect(numberAppearsIn('420 to 840 req/s', '| Capacity | ~420 -> ~840 req/s |')).toBe(true);
    expect(numberAppearsIn('421 to 840 req/s', '| Capacity | ~420 -> ~840 req/s |')).toBe(false);
  });
});
