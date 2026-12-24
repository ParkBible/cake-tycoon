import { describe, expect, it } from 'vitest';
import { EVENINGS, TOMORROW_LINES } from '../../../src/data/alley/evenings';
import { GANG_IDS, type StageId } from '../../../src/data/alley/cast';
import { LAST_ALLEY_DAY, MAIN_STORIES } from '../../../src/data/alley/mainStories';
import { SHOP_BRIEFINGS } from '../../../src/data/alley/shopTalk';
import { RESIDENT_IDS, SMALL_TALK } from '../../../src/data/alley/smallTalk';
import { ALLEY_PLACES, FEAR_DISTANCES, WALK_RANGE } from '../../../src/data/alley/street';
import { linesIn } from '../../support/alleyScript';

/** 이야기 도중에 나타났다가 떠나는 사람들 */
const VISITOR_IDS = [...GANG_IDS, 'hangyeol'] as const;
const isVisitor = (id: string | null): boolean => VISITOR_IDS.some((visitor) => visitor === id);

describe('메인 이야기', () => {
  it('만든 날마다 메인 이야기와 저녁 이야기와 내일 한 줄이 있다', () => {
    expect(MAIN_STORIES).toHaveLength(LAST_ALLEY_DAY);
    expect(EVENINGS).toHaveLength(LAST_ALLEY_DAY);
    expect(TOMORROW_LINES).toHaveLength(LAST_ALLEY_DAY);
    expect(SHOP_BRIEFINGS).toHaveLength(LAST_ALLEY_DAY);
    expect(FEAR_DISTANCES).toHaveLength(LAST_ALLEY_DAY);
    expect(RESIDENT_IDS.every((id) => SMALL_TALK[id].length === LAST_ALLEY_DAY)).toBe(true);
  });

  it('날마다 고를 것이 있고 한 번씩 싸운다', () => {
    for (const { steps } of MAIN_STORIES) {
      expect(steps.some(({ kind }) => kind === 'ask')).toBe(true);
      expect(steps.filter(({ kind }) => kind === 'fight')).toHaveLength(1);
    }
  });

  it('무엇을 골라도 대답이 있다', () => {
    const options = MAIN_STORIES.flatMap(({ steps }) =>
      steps.flatMap((step) => (step.kind === 'ask' ? step.options : [])),
    );
    expect(options.every(({ steps }) => linesIn(steps).length > 0)).toBe(true);
  });

  it('양아치와 한결은 나타난 뒤부터 떠나기 전까지만 말하고 싸운다', () => {
    for (const { steps } of MAIN_STORIES) {
      const present = new Set<StageId>();
      for (const step of steps) {
        if (step.kind === 'gather') {
          for (const id of VISITOR_IDS) if (step.xs[id] !== undefined) present.add(id);
        }
        if (step.kind === 'leave') for (const id of step.who) present.delete(id);
        const acting = step.kind === 'fight' ? [step.foe] : linesIn([step]).map((it) => it.speaker);
        const absent = acting.filter(
          (id) => isVisitor(id) && ![...present].some((it) => it === id),
        );
        expect(absent).toEqual([]);
      }
      expect([...present].filter(isVisitor)).toEqual([]);
    }
  });

  it('기다리는 자리와 함께 걸어가는 곳은 민구가 갈 수 있는 자리다', () => {
    const xs = [...MAIN_STORIES.map(({ x }) => x), ...Object.values(ALLEY_PLACES)];
    expect(xs.every((x) => x >= WALK_RANGE.min && x <= WALK_RANGE.max)).toBe(true);
  });
});
