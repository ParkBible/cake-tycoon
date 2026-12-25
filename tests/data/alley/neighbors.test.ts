import { describe, expect, it } from 'vitest';
import { FAVORS, FAVOR_IDS } from '../../../src/data/alley/favors';
import { HEART_TALKS } from '../../../src/data/alley/heartTalks';
import { FRIEND_IDS, HEART_DEEDS, MAX_HEARTS } from '../../../src/data/alley/neighbors';
import { linesIn } from '../../support/alleyScript';

describe('이웃의 하트', () => {
  it.each(FRIEND_IDS)('%s: 만들어 둔 날만으로 채울 수 있는 하트가 세 개를 넘지 않는다', (id) => {
    const { errands, storyDays } = HEART_DEEDS[id];
    const favors = FAVOR_IDS.filter((favor) => FAVORS[favor].from === id);
    const total = errands.length + storyDays.length + favors.length;
    expect(total).toBeGreaterThan(0);
    expect(total).toBeLessThanOrEqual(MAX_HEARTS);
  });

  it('속 이야기에는 그 이웃과 민구만 나오고, 고르는 말이 있다', () => {
    for (const id of FRIEND_IDS) {
      const talk = HEART_TALKS[id];
      if (!talk) continue;
      const speakers = new Set(linesIn(talk.steps).flatMap(({ speaker }) => speaker ?? []));
      expect([...speakers].sort()).toEqual([id, 'mingu'].sort());
      expect(talk.steps.some(({ kind }) => kind === 'ask')).toBe(true);
    }
  });
});
