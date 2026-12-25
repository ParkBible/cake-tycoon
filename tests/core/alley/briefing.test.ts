import { describe, expect, it } from 'vitest';
import { shopBriefing } from '../../../src/core/alley/briefing';
import {
  NEW_JOURNEY,
  brewTea,
  finishMainStory,
  nextMorning,
} from '../../../src/core/alley/journey';
import { acceptFavor } from '../../../src/core/alley/neighbors';
import { FAVORS, FAVOR_IDS } from '../../../src/data/alley/favors';
import { FIRST_TEA_BRIEFING, SHOP_BRIEFINGS } from '../../../src/data/alley/shopTalk';

describe('문 열기 전에 새미가 하는 말', () => {
  it('차를 처음 배워 온 날에만 냉차 파는 법을 덧붙인다', () => {
    const brewed = brewTea(NEW_JOURNEY, 3);
    expect(shopBriefing(NEW_JOURNEY)).toEqual(SHOP_BRIEFINGS[0]);
    expect(shopBriefing(brewed)).toEqual([...(SHOP_BRIEFINGS[0] ?? []), ...FIRST_TEA_BRIEFING]);
    expect(shopBriefing(brewTea(nextMorning(brewed), 3))).toEqual(SHOP_BRIEFINGS[1]);
  });

  it.each(FAVOR_IDS)('%s 부탁을 맡았으면 어떻게 할지 마지막에 거든다', (id) => {
    const morning = finishMainStory({ ...NEW_JOURNEY, day: FAVORS[id].day });
    const usual = shopBriefing(morning);
    expect(shopBriefing(acceptFavor(morning, id))).toEqual([...usual, FAVORS[id].briefing]);
  });

  it('준비한 날이 지나면 할 말이 없다', () => {
    expect(shopBriefing({ ...NEW_JOURNEY, day: 99 })).toEqual([]);
  });
});
