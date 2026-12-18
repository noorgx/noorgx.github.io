import { describe, expect, it } from 'vitest';
import { diagramTitles, parseCaptions, planDiagrams, planShots } from '../../lib/content/images';

describe('parseCaptions', () => {
  it('reads filename: "caption" pairs', () => {
    const yml = '01-operator.png: "Operator view"\n02-run.png: "Run: 12 of 12 checks"\n';
    expect(parseCaptions(yml)).toEqual({
      '01-operator.png': 'Operator view',
      '02-run.png': 'Run: 12 of 12 checks',
    });
  });

  it('returns an empty map for a missing file', () => {
    expect(parseCaptions(null)).toEqual({});
  });
});

describe('planShots', () => {
  it('lists only images that exist, in file order, with web paths', () => {
    const shots = planShots('demo', ['captions.yml', '02-b.png', '01-a.png'], {
      '01-a.png': 'First',
      '02-b.png': 'Second',
      '03-gone.png': 'Caption for a file that is not there',
    });
    expect(shots).toEqual([
      { file: '01-a.png', src: '/img/demo/01-a.webp', thumb: '/img/demo/01-a-640.webp', caption: 'First' },
      { file: '02-b.png', src: '/img/demo/02-b.webp', thumb: '/img/demo/02-b-640.webp', caption: 'Second' },
    ]);
  });

  it('falls back to a caption made from the filename', () => {
    const [shot] = planShots('demo', ['01-theme-check.png'], {});
    expect(shot.caption).toBe('Theme check');
  });

  it('handles a project with one screenshot', () => {
    expect(planShots('demo', ['01-only.png', 'captions.yml'], { '01-only.png': 'Only' })).toHaveLength(1);
  });
});

describe('diagramTitles', () => {
  it('reads draw.io page names and strips the leading number', () => {
    const xml =
      '<mxfile><diagram id="a" name="1 System context"></diagram><diagram id="b" name="4. Data flow: content and analytics"></diagram></mxfile>';
    const titles = diagramTitles(xml);
    expect(titles.get(1)).toBe('System context');
    expect(titles.get(4)).toBe('Data flow: content and analytics');
  });

  it('returns no titles without a source file', () => {
    expect(diagramTitles(null).size).toBe(0);
  });
});

describe('planDiagrams', () => {
  it('lists only slots whose PNG exists, with draw.io titles or the slot name', () => {
    const files = ['1-context.png', '1-context.svg', '3-deployment.png', '9-state-machines.png', 'architecture.drawio'];
    const titles = new Map([[1, 'System context']]);
    expect(planDiagrams('demo', files, titles)).toEqual([
      { slot: 1, file: '1-context.png', title: 'System context', src: '/img/demo/diagram-1.webp' },
      { slot: 3, file: '3-deployment.png', title: 'Deployment', src: '/img/demo/diagram-3.webp' },
      { slot: 9, file: '9-state-machines.png', title: 'State machines', src: '/img/demo/diagram-9.webp' },
    ]);
  });

  it('returns nothing when the diagrams folder is empty', () => {
    expect(planDiagrams('demo', [], new Map())).toEqual([]);
  });
});
