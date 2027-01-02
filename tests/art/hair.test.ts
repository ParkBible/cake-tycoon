import { describe, expect, it } from 'vitest';
import { hairOn, overDome } from '../../art/hair.ts';
import { Painter } from '../../art/painter.ts';
import { tone } from '../../art/ramps.ts';

const { comb } = hairOn(0);
const DOWN = [
  [1, 0],
  [1, 5],
] as const;

describe('머릿결', () => {
  it('머리카락만 한 단계 바꾸고 얼굴과 짙은 선은 그대로 둔다', () => {
    const p = new Painter(3, 6, tone('hazel', 3));
    p.set(1, 2, tone('skin', 3)).set(1, 3, tone('hazel', 1));
    comb(p, 'hazel', { dark: [DOWN] });
    expect([0, 2, 3, 5].map((y) => p.get(1, y))).toEqual([
      tone('hazel', 2),
      tone('skin', 3),
      tone('hazel', 1),
      tone('hazel', 2),
    ]);
    expect(p.get(0, 0)).toBe(tone('hazel', 3));
  });

  it('올이 겹쳐도 한 단계만 바뀐다', () => {
    const p = new Painter(3, 6, tone('hazel', 3));
    comb(p, 'hazel', { dark: [DOWN, DOWN] });
    expect(p.get(1, 4)).toBe(tone('hazel', 2));
  });

  it('둥근 머리를 타고 정수리에서 끝까지 내려온다', () => {
    const line = overDome([0, 2], [10, 20], 0);
    expect(line[0]).toEqual([0, 2]);
    expect(line.at(-1)?.[0]).toBeCloseTo(10);
    expect(line.at(-1)?.[1]).toBeCloseTo(20);
  });
});
