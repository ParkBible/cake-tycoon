import { describe, expect, it } from 'vitest';
import { box } from '../../art/mask.ts';
import type { Layer } from '../../art/mini.ts';
import { Painter } from '../../art/painter.ts';
import { posed } from '../../art/pose.ts';
import { tone } from '../../art/ramps.ts';
import { STANDING } from '../../art/standing.ts';

const CX = STANDING.centerX;
const INK = tone('red', 1);
const painted = (layer: Layer): Painter => {
  const p = new Painter(STANDING.width, STANDING.height);
  layer(p);
  return p;
};
const STANCE = { lean: -2, slope: 2, tilt: 1 } as const;

describe('큰 그림의 자세', () => {
  it('한쪽 어깨는 내려가고 반대쪽 어깨는 올라간다', () => {
    const line: Layer = (p) => void p.fill(box(0, 60, STANDING.width, 1), INK);
    const p = painted(posed(STANCE, [line], []));
    expect(p.get(CX + 24, 62)).toBe(INK);
    expect(p.get(CX - 26, 58)).toBe(INK);
  });

  it('어깨를 올려도 도화지 맨 아래에 빈 곳이 생기지 않는다', () => {
    const body: Layer = (p) => void p.fill(box(CX - 15, 60, 30, STANDING.height - 60), INK);
    const p = painted(posed(STANCE, [body], []));
    expect(p.get(CX - 12, STANDING.height - 1)).toBe(INK);
  });

  it.each([-1, 1] as const)('고개를 %i 쪽으로 기울여도 입은 한 줄로 이어진다', (tilt) => {
    const mouth: Layer = (p) => void p.fill(box(CX - 4, 44, 8, 1), INK);
    const p = painted(posed({ lean: 0, slope: 0, tilt }, [], [mouth]));
    expect(Array.from({ length: 8 }, (_, x) => p.get(CX - 4 + x, 44))).toEqual(
      Array.from({ length: 8 }, () => INK),
    );
  });
});
