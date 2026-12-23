import { describe, expect, it } from 'vitest';
import { block, bothSides, centered, placedAt, portrait, spans } from '../../art/portrait.ts';

const SIZE = 64;

describe('spans / centered / block', () => {
  it('줄마다 적은 칸만 칠하고 나머지는 비운다', () => {
    const { top, rows } = spans('A', 5, [
      [0, 2],
      [62, 64],
    ]);
    expect(top).toBe(5);
    expect(rows).toEqual(['AA' + '.'.repeat(62), '.'.repeat(62) + 'AA']);
  });

  it('가운데에서 양쪽으로 똑같이 칠한다', () => {
    const { rows } = centered('A', 0, [1, 32]);
    expect(rows).toEqual(['.'.repeat(31) + 'AA' + '.'.repeat(31), 'A'.repeat(SIZE)]);
  });

  it('주어진 자리에 네모를 놓는다', () => {
    expect(block('A', 3, 4, 2, 3)).toEqual({ left: 3, top: 4, rows: ['AA', 'AA', 'AA'] });
  });
});

describe('bothSides', () => {
  it('그린 것과 함께, 얼굴 반대편에 뒤집은 것을 놓는다', () => {
    const eye = { left: 20, top: 28, rows: ['AAB'] };
    expect(bothSides(eye)).toEqual([eye, { left: 41, top: 28, rows: ['BAA'] }]);
  });
});

describe('placedAt', () => {
  it('같은 그림을 뒤집지 않고 자리마다 놓는다', () => {
    expect(placedAt([2, 40], 5, ['CA'])).toEqual([
      { left: 2, top: 5, rows: ['CA'] },
      { left: 40, top: 5, rows: ['CA'] },
    ]);
  });
});

describe('portrait', () => {
  it('빈 곳 없이 배경색을 깔고 사람 둘레에만 테두리를 두른다', () => {
    const { name, outline, rows } = portrait('face-test', 'B', [block('A', 30, 60, 4, 4)]);
    expect(name).toBe('face-test');
    expect(outline).toBe(false);
    expect(rows).toHaveLength(SIZE);
    expect(rows[0]).toBe('B'.repeat(SIZE));
    expect(rows[59]).toBe('B'.repeat(30) + 'KKKK' + 'B'.repeat(30));
    expect(rows[63]).toBe('B'.repeat(29) + 'KAAAAK' + 'B'.repeat(29));
  });
});
