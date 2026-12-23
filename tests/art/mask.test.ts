import { describe, expect, it } from 'vitest';
import { arch, both, box, ellipse, type Mask } from '../../art/mask.ts';
import { Painter } from '../../art/painter.ts';

const drawn = (mask: Mask, width: number, height: number): string[] =>
  new Painter(width, height).fill(mask, 'A').toRows();

describe('arch', () => {
  it('위쪽만 반원으로 둥글다', () => {
    expect(drawn(arch(0, 0, 8, 6), 8, 6)).toEqual([
      '..AAAA..',
      '.AAAAAA.',
      'AAAAAAAA',
      'AAAAAAAA',
      'AAAAAAAA',
      'AAAAAAAA',
    ]);
  });

  it('너비의 절반보다 낮아도 아래쪽이 다시 오므라들지 않는다', () => {
    const rows = drawn(arch(0, 0, 8, 5), 8, 8);
    expect(rows[4]).toBe('AAAAAAAA');
    expect(rows.slice(5)).toEqual(['........', '........', '........']);
  });

  it('너비가 홀수여도 좌우가 똑같다', () => {
    for (const row of drawn(arch(0, 0, 9, 7), 9, 7)) {
      expect([...row].reverse().join('')).toBe(row);
    }
  });
});

describe('both', () => {
  it('두 모양이 겹친 칸만 남긴다', () => {
    expect(drawn(both(box(0, 0, 3, 2), box(1, 1, 3, 2)), 4, 3)).toEqual(['....', '.AA.', '....']);
  });
});

describe('ellipse', () => {
  it('위아래와 좌우가 똑같다', () => {
    const rows = drawn(ellipse(4, 3, 4, 3), 8, 6);
    expect([...rows].reverse()).toEqual(rows);
    for (const row of rows) expect([...row].reverse().join('')).toBe(row);
  });
});
