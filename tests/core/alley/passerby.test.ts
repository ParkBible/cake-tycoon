import { describe, expect, it } from 'vitest';
import { passBy, type Passerby } from '../../../src/core/alley/passerby';
import { ALLEY_WIDTH, PASSERBY } from '../../../src/data/alley/street';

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
});
