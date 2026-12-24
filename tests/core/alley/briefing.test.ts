import { describe, expect, it } from 'vitest';
import { shopBriefing } from '../../../src/core/alley/briefing';
import { NEW_JOURNEY, brewTea, nextMorning } from '../../../src/core/alley/journey';
import { FIRST_TEA_BRIEFING, SHOP_BRIEFINGS } from '../../../src/data/alley/shopTalk';

describe('문 열기 전에 새미가 하는 말', () => {
  it('차를 처음 배워 온 날에만 냉차 파는 법을 덧붙인다', () => {
    const brewed = brewTea(NEW_JOURNEY, 3);
    expect(shopBriefing(NEW_JOURNEY)).toEqual(SHOP_BRIEFINGS[0]);
    expect(shopBriefing(brewed)).toEqual([...(SHOP_BRIEFINGS[0] ?? []), ...FIRST_TEA_BRIEFING]);
    expect(shopBriefing(brewTea(nextMorning(brewed, 0), 3))).toEqual(SHOP_BRIEFINGS[1]);
  });

  it('준비한 날이 지나면 할 말이 없다', () => {
    expect(shopBriefing({ ...NEW_JOURNEY, day: 99 })).toEqual([]);
  });
});
