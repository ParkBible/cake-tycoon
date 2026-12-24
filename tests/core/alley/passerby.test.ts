import { describe, expect, it } from 'vitest';
import { passAllBy, passFor, type Passerby } from '../../../src/core/alley/passerby';
import {
  ALLEY_WIDTH,
  ELBOW_ROOM,
  FEAR_DISTANCES,
  PASSERBY,
  WALK_SPEED,
} from '../../../src/data/alley/street';
import { closestGap } from '../../support/crowd';

const FEAR = 40;
const STEP_MS = 1000 / 60;
const NERVES = { fearDistance: FEAR, calmDistance: PASSERBY.calmDistance };
const FAR_AWAY = { minguX: 800, ...NERVES };

const at = (x: number, heading: 1 | -1 = 1): Passerby => {
  return { x, heading, isScared: false, isWalking: true };
};
const passOne = (person: Passerby, dtMs: number, minguX: number): Passerby | undefined => {
  return passAllBy([person], dtMs, { minguX, ...NERVES })[0];
};

describe('지나가는 사람', () => {
  it('민구가 멀리 있으면 제 갈 길을 간다', () => {
    expect(passOne(at(100), 1000, 500)).toEqual(at(100 + PASSERBY.walkSpeed));
  });

  it('시간이 한꺼번에 흘러도 도중에 만난 민구를 보고 돌아선다', () => {
    const [next] = passFor([at(100)], 5000, { minguX: 230, ...NERVES });
    expect(next?.x).toBeLessThan(230 - FEAR);
    expect(passFor([at(100)], 1000, FAR_AWAY)[0]?.x).toBeCloseTo(100 + PASSERBY.walkSpeed);
  });

  it('민구가 가까이 오면 반대쪽으로 뛰어간다', () => {
    const next = passOne(at(200), 1000, 230);
    expect(next).toEqual({ ...at(200 - PASSERBY.fleeSpeed, -1), isScared: true });
  });

  it('충분히 멀어지면 다시 제 걸음으로 걷는다', () => {
    const scared: Passerby = { ...at(100, -1), isScared: true };
    expect(passOne(scared, 1, 100 + FEAR + 1)?.isScared).toBe(true);
    expect(passOne(scared, 1, 100 + PASSERBY.calmDistance)?.isScared).toBe(false);
  });

  it('골목 끝으로 나가면 반대쪽 끝에서 들어온다', () => {
    expect(passOne(at(ALLEY_WIDTH + 29), 1000, 480)?.x).toBeLessThan(0);
    expect(passOne(at(-29, -1), 1000, 480)?.x).toBeGreaterThan(ALLEY_WIDTH);
  });

  it('같은 쪽으로 가다가 포개진 사람들은 곧 떨어져 줄지어 걷고, 그동안 뒷사람은 서서 기다린다', () => {
    let people = passAllBy([at(300), at(300), at(310)], STEP_MS, FAR_AWAY);
    expect(people.map(({ isWalking }) => isWalking)).toEqual([false, false, true]);
    for (let elapsed = 0; elapsed < 5000; elapsed += STEP_MS) {
      people = passAllBy(people, STEP_MS, FAR_AWAY);
    }
    expect(closestGap(people.map(({ x }) => x))).toBeGreaterThanOrEqual(PASSERBY.gap - 1);
    expect(people.every(({ isWalking }) => isWalking)).toBe(true);
  });

  it('마주 오는 사람은 서로 길을 막지 않는다', () => {
    const [right, left] = passAllBy([at(300), at(310, -1)], 1000, FAR_AWAY);
    expect(right?.x).toBe(300 + PASSERBY.walkSpeed);
    expect(left?.x).toBe(310 - PASSERBY.walkSpeed);
  });

  it('놀란 사람이 뒤에서 뛰어오면 앞사람도 함께 뛰어서, 쫓아가는 민구와 겹치지 않는다', () => {
    const fearDistance = Math.min(...FEAR_DISTANCES);
    let minguX = 260;
    let people: readonly Passerby[] = [at(300), at(300 + PASSERBY.gap)];
    for (let elapsed = 0; elapsed < 5000; elapsed += STEP_MS) {
      minguX += (WALK_SPEED.mingu * STEP_MS) / 1000;
      people = passAllBy(people, STEP_MS, { ...NERVES, minguX, fearDistance });
      expect(closestGap([minguX, ...people.map(({ x }) => x)])).toBeGreaterThanOrEqual(ELBOW_ROOM);
    }
  });
});
