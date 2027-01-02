import { describe, expect, it } from 'vitest';
import {
  BIG_BUILD,
  DAON_BUILD,
  FOLK_BUILD,
  MINGU_BUILD,
  SAEMI_BUILD,
  elbowTo,
  reachOf,
  torsoOf,
} from '../../art/figure.ts';
import type { Point } from '../../art/mask.ts';

const distance = ([ax, ay]: Point, [bx, by]: Point): number => Math.hypot(ax - bx, ay - by);

describe('몸 틀', () => {
  const builds = [
    ['이웃', FOLK_BUILD],
    ['큰 사람', BIG_BUILD],
    ['민구', MINGU_BUILD],
    ['새미', SAEMI_BUILD],
    ['다온', DAON_BUILD],
  ] as const;

  it.each(builds)('%s: 팔을 어떻게 흔들어도 팔 길이는 그대로다', (_name, build) => {
    for (const lift of [-34, 0, 18, 90]) {
      for (const bend of [0, 20, 90]) {
        const { elbow, hand } = reachOf(build.shoulder, build.arm, { lift, bend });
        expect(distance(build.shoulder, elbow)).toBeCloseTo(build.arm.upper);
        expect(distance(elbow, hand)).toBeCloseTo(build.arm.fore);
      }
    }
  });

  it.each(builds)('%s: 내린 손은 허리보다 아래, 엉덩이 언저리에 온다', (_name, build) => {
    const { hand } = reachOf(build.shoulder, build.arm, { lift: 0, bend: 0 });
    expect(hand[1]).toBeGreaterThan(build.waist[1]);
    expect(hand[1]).toBeLessThan(build.hip[1] + 3);
  });

  it.each(builds)('%s: 몸통은 좌우가 같다', (_name, build) => {
    const torso = torsoOf(build);
    for (let y = 20; y < 50; y++) {
      for (let x = 0; x < build.centerX; x++) {
        expect(torso.has(x, y)).toBe(torso.has(2 * build.centerX - 1 - x, y));
      }
    }
  });
});

describe('팔 들기', () => {
  it('들면 앞으로 나가고, 음수면 뒤로 간다', () => {
    const at = (lift: number) => reachOf([0, 0], FOLK_BUILD.arm, { lift, bend: 0 }).hand[0];
    expect(at(20)).toBeGreaterThan(0);
    expect(at(-20)).toBeLessThan(0);
  });
});

describe('정해진 자리에 손 대기', () => {
  const { arm } = MINGU_BUILD;

  it.each([[[3, 4]], [[-4, 1]], [[2, -5]], [[0, 6]]] as const)(
    '손이 가까우면(%j) 팔꿈치가 굽어 팔 길이가 그대로다',
    (hand) => {
      const elbow = elbowTo([0, 0], arm, hand);
      if (!elbow) throw new Error('팔꿈치가 굽어야 한다');
      expect(distance([0, 0], elbow)).toBeCloseTo(arm.upper);
      expect(distance(elbow, hand)).toBeCloseTo(arm.fore);
    },
  );

  it('옆으로 든 팔은 어느 쪽이든 팔꿈치가 아래로 처진다', () => {
    for (const x of [-6, 6]) expect(elbowTo([0, 0], arm, [x, 0])?.[1]).toBeGreaterThan(0);
  });

  it('팔보다 먼 자리는 굽히지 않는다', () => {
    expect(elbowTo([0, 0], arm, [20, 0])).toBeNull();
  });
});
