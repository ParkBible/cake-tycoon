import { describe, expect, it } from 'vitest';
import { ERRANDS, ERRAND_IDS } from '../../../src/data/alley/errands';
import { WALK_RANGE } from '../../../src/data/alley/street';
import { linesIn } from '../../support/alleyScript';

/** 골목에서 짧게 하는 일. 건물 안에서 하는 일은 이야기가 길고, 받는 것도 저마다 다르다 */
const STREET_ERRAND_IDS = ERRAND_IDS.filter((id) => ERRANDS[id].room === null);

describe('동네 일', () => {
  it('골목에서 하는 일 하나는 대사가 여섯 줄을 넘지 않는다', () => {
    const long = STREET_ERRAND_IDS.filter((id) => {
      const { opening, outcomes } = ERRANDS[id];
      return outcomes.some(({ steps }) => linesIn([...opening, ...steps]).length > 6);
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

  it('골목에서는 어느 쪽을 골라도 능력치가 오르거나 받는 것이 있다', () => {
    const outcomes = STREET_ERRAND_IDS.flatMap((id) => ERRANDS[id].outcomes);
    expect(outcomes.every(({ gain, gift }) => gain !== null || gift !== null)).toBe(true);
  });

  it('못 할 수도 있는 일에는 왜 못 하는지 적혀 있다', () => {
    for (const id of ERRAND_IDS) {
      const { need, lockedText } = ERRANDS[id];
      expect(lockedText !== null).toBe(need !== null);
    }
  });

  it('모든 일은 민구가 걸어갈 수 있는 자리에 있다', () => {
    const xs = STREET_ERRAND_IDS.map((id) => ERRANDS[id].x);
    expect(xs.every((x) => x >= WALK_RANGE.min && x <= WALK_RANGE.max)).toBe(true);
  });
});
