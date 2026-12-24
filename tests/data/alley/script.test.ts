import { describe, expect, it } from 'vitest';
import { ERRANDS, ERRAND_IDS } from '../../../src/data/alley/errands';
import { EVENINGS, TOMORROW_LINES } from '../../../src/data/alley/evenings';
import { LAST_ALLEY_DAY, MAIN_STORIES } from '../../../src/data/alley/mainStories';
import type { AlleyStep } from '../../../src/data/alley/script';
import { SHOP_BRIEFINGS } from '../../../src/data/alley/shopTalk';
import { RESIDENT_IDS, SMALL_TALK } from '../../../src/data/alley/smallTalk';
import { ALLEY_PLACES, FEAR_DISTANCES, WALK_RANGE } from '../../../src/data/alley/street';

const linesOf = (steps: readonly AlleyStep[]) =>
  steps.flatMap((step) => (step.kind === 'talk' ? step.lines : []));

describe('골목 대본', () => {
  it('만든 날마다 메인 이야기와 저녁 이야기와 내일 한 줄이 있다', () => {
    expect(MAIN_STORIES).toHaveLength(LAST_ALLEY_DAY);
    expect(EVENINGS).toHaveLength(LAST_ALLEY_DAY);
    expect(TOMORROW_LINES).toHaveLength(LAST_ALLEY_DAY);
    expect(SHOP_BRIEFINGS).toHaveLength(LAST_ALLEY_DAY);
    expect(FEAR_DISTANCES).toHaveLength(LAST_ALLEY_DAY);
    expect(RESIDENT_IDS.every((id) => SMALL_TALK[id].length === LAST_ALLEY_DAY)).toBe(true);
  });

  it('저녁 이야기에서 말하는 사람은 그 장면에 나와 있다', () => {
    const absent = EVENINGS.flat().flatMap(({ actors, lines }) =>
      lines.filter(({ speaker }) => speaker && !actors.some(({ person }) => person === speaker)),
    );
    expect(absent).toEqual([]);
  });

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

  it('모든 일과 장소는 민구가 걸어갈 수 있는 자리에 있다', () => {
    const xs = [
      ...ERRAND_IDS.map((id) => ERRANDS[id].x),
      ...MAIN_STORIES.map(({ x }) => x),
      ...Object.values(ALLEY_PLACES),
    ];
    expect(xs.every((x) => x >= WALK_RANGE.min && x <= WALK_RANGE.max)).toBe(true);
  });
});
