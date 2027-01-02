import { describe, expect, it } from 'vitest';
import {
  BIG_BUST,
  DAON_BUST,
  FOLK_BUST,
  MINGU_BUST,
  SAEMI_BUST,
  SLIM_BUST,
  handsOf,
  jointsOf,
} from '../../art/bust.ts';
import { SPRITES } from '../../art/index.ts';
import type { Point } from '../../art/mask.ts';
import { TRANSPARENT } from '../../art/sprite.ts';

const distance = ([ax, ay]: Point, [bx, by]: Point): number => Math.hypot(ax - bx, ay - by);

describe('큰 그림의 몸 틀', () => {
  const busts = [
    ['보통', FOLK_BUST],
    ['마른 사람', SLIM_BUST],
    ['큰 사람', BIG_BUST],
    ['민구', MINGU_BUST],
    ['새미', SAEMI_BUST],
    ['다온', DAON_BUST],
  ] as const;

  it.each(busts)('%s: 손을 어디에 두어도 팔 길이는 그대로다', (_name, bust) => {
    for (const place of Object.values(handsOf(bust))) {
      const { shoulder, elbow, hand } = jointsOf(bust, 1, place);
      expect(distance(shoulder, elbow)).toBeCloseTo(bust.arm.upper);
      expect(distance(elbow, hand)).toBeCloseTo(bust.arm.fore);
    }
  });

  it.each(busts)('%s: 허리에 손을 얹으면 팔꿈치가 바깥으로 벌어진다', (_name, bust) => {
    const { shoulder, elbow } = jointsOf(bust, 1, handsOf(bust).hip);
    expect(elbow[0]).toBeGreaterThan(shoulder[0]);
  });

  it('왼팔과 오른팔은 좌우를 뒤집은 것과 같다', () => {
    const [left, right] = [-1, 1].map((side) =>
      jointsOf(FOLK_BUST, side === 1 ? 1 : -1, handsOf(FOLK_BUST).hip),
    );
    expect(left?.elbow[0]).toBeCloseTo(-(right?.elbow[0] ?? 0));
    expect(left?.elbow[1]).toBeCloseTo(right?.elbow[1] ?? 0);
  });
});

describe('큰 그림', () => {
  it('팔을 벌려도 도화지 옆으로 잘리지 않는다', () => {
    const cut = SPRITES.filter(({ name }) => name.startsWith('standing-')).filter(({ rows }) =>
      rows.some((row) => !row.startsWith(TRANSPARENT) || !row.endsWith(TRANSPARENT)),
    );
    expect(cut.map(({ name }) => name)).toEqual([]);
  });
});
