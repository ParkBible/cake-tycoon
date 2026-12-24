import { describe, expect, it } from 'vitest';
import { passAllBy, passBy, type Passerby } from '../../../src/core/alley/passerby';
import { ALLEY_WIDTH, PASSERBY, WALK_SPEED } from '../../../src/data/alley/street';

const FEAR = 40;
const at = (x: number, heading: 1 | -1 = 1): Passerby => ({ x, heading, isScared: false });

describe('지나가는 사람', () => {
  it('민구가 멀리 있으면 제 갈 길을 간다', () => {
    const next = passBy(at(100), 1000, { minguX: 500, fearDistance: FEAR });
    expect(next).toEqual({ x: 100 + PASSERBY.walkSpeed, heading: 1, isScared: false });
  });

  it('민구가 가까이 오면 반대쪽으로 뛰어간다', () => {
    const next = passBy(at(100), 1000, { minguX: 130, fearDistance: FEAR });
    expect(next).toEqual({ x: 100 - PASSERBY.fleeSpeed, heading: -1, isScared: true });
  });

  it('충분히 멀어지면 다시 제 걸음으로 걷는다', () => {
    const scared: Passerby = { x: 100, heading: -1, isScared: true };
    const near = passBy(scared, 1, { minguX: 100 + FEAR + 1, fearDistance: FEAR });
    expect(near.isScared).toBe(true);
    const far = passBy(scared, 1, {
      minguX: 100 + PASSERBY.calmDistance,
      fearDistance: FEAR,
    });
    expect(far.isScared).toBe(false);
  });

  it('골목 끝으로 나가면 반대쪽 끝에서 들어온다', () => {
    const walk = (person: Passerby) => passBy(person, 1000, { minguX: 480, fearDistance: FEAR });
    expect(walk(at(ALLEY_WIDTH + 29)).x).toBeLessThan(0);
    expect(walk(at(-29, -1)).x).toBeGreaterThan(ALLEY_WIDTH);
  });

  it('같은 쪽으로 가다가 포개진 사람들은 곧 떨어져 줄지어 걷는다', () => {
    let people: readonly Passerby[] = [at(300), at(300), at(310)];
    const threat = { minguX: 800, fearDistance: FEAR };
    for (let elapsed = 0; elapsed < 5000; elapsed += 20) people = passAllBy(people, 20, threat);
    const xs = people.map(({ x }) => x).sort((a, b) => a - b);
    const gaps = xs.slice(1).map((x, index) => x - (xs[index] ?? 0));
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(PASSERBY.gap - 1);
  });

  it('마주 오는 사람은 서로 길을 막지 않는다', () => {
    const threat = { minguX: 800, fearDistance: FEAR };
    const [right, left] = passAllBy([at(300), at(310, -1)], 1000, threat);
    expect(right?.x).toBe(300 + PASSERBY.walkSpeed);
    expect(left?.x).toBe(310 - PASSERBY.walkSpeed);
  });

  it('달아나는 걸음이 민구보다 빨라서 나란히 붙어 달리지 않는다', () => {
    expect(PASSERBY.fleeSpeed).toBeGreaterThan(WALK_SPEED.mingu);
  });
});
