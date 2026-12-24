import { describe, expect, it } from 'vitest';
import { EVENINGS, TOMORROW_LINES } from '../../../src/data/alley/evenings';
import { LAST_ALLEY_DAY, MAIN_STORIES } from '../../../src/data/alley/mainStories';
import { SHOP_BRIEFINGS } from '../../../src/data/alley/shopTalk';
import { RESIDENT_IDS, SMALL_TALK } from '../../../src/data/alley/smallTalk';
import { ALLEY_PLACES, FEAR_DISTANCES, WALK_RANGE } from '../../../src/data/alley/street';

describe('메인 이야기', () => {
  it('만든 날마다 메인 이야기와 저녁 이야기와 내일 한 줄이 있다', () => {
    expect(MAIN_STORIES).toHaveLength(LAST_ALLEY_DAY);
    expect(EVENINGS).toHaveLength(LAST_ALLEY_DAY);
    expect(TOMORROW_LINES).toHaveLength(LAST_ALLEY_DAY);
    expect(SHOP_BRIEFINGS).toHaveLength(LAST_ALLEY_DAY);
    expect(FEAR_DISTANCES).toHaveLength(LAST_ALLEY_DAY);
    expect(RESIDENT_IDS.every((id) => SMALL_TALK[id].length === LAST_ALLEY_DAY)).toBe(true);
  });

  it('기다리는 자리와 함께 걸어가는 곳은 민구가 갈 수 있는 자리다', () => {
    const xs = [...MAIN_STORIES.map(({ x }) => x), ...Object.values(ALLEY_PLACES)];
    expect(xs.every((x) => x >= WALK_RANGE.min && x <= WALK_RANGE.max)).toBe(true);
  });
});
