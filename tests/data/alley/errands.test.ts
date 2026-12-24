import { describe, expect, it } from 'vitest';
import { ERRANDS, ERRAND_IDS } from '../../../src/data/alley/errands';
import type { AlleyStep } from '../../../src/data/alley/script';
import { WALK_RANGE } from '../../../src/data/alley/street';

const linesOf = (steps: readonly AlleyStep[]) =>
  steps.flatMap((step) => (step.kind === 'talk' ? step.lines : []));

describe('동네 일', () => {
  it('동네 일 하나는 대사가 여섯 줄을 넘지 않는다', () => {
    const long = ERRAND_IDS.filter((id) => {
      const { opening, outcomes } = ERRANDS[id];
      return outcomes.some(({ steps }) => linesOf([...opening, ...steps]).length > 6);
    });
    expect(long).toEqual([]);
  });

  it('고를 것이 있는 일에만 버튼에 적을 말이 있다', () => {
    for (const id of ERRAND_IDS) {
      const { outcomes } = ERRANDS[id];
      expect(outcomes.length).toBeGreaterThan(0);
      expect(outcomes.every(({ label }) => (label !== null) === outcomes.length > 1)).toBe(true);
    }
  });

  it('어느 쪽을 골라도 능력치가 오르거나 받는 것이 있다', () => {
    const outcomes = ERRAND_IDS.flatMap((id) => ERRANDS[id].outcomes);
    expect(outcomes.every(({ gain, gift }) => gain !== null || gift !== null)).toBe(true);
  });

  it('못 할 수도 있는 일에는 왜 못 하는지 적혀 있다', () => {
    for (const id of ERRAND_IDS) {
      const { need, lockedText } = ERRANDS[id];
      expect(lockedText !== null).toBe(need !== null);
    }
  });

  it('모든 일은 민구가 걸어갈 수 있는 자리에 있다', () => {
    const xs = ERRAND_IDS.map((id) => ERRANDS[id].x);
    expect(xs.every((x) => x >= WALK_RANGE.min && x <= WALK_RANGE.max)).toBe(true);
  });
});
