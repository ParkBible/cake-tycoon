import { describe, expect, it } from 'vitest';
import { shopBriefing } from '../../../src/core/alley/briefing';
import {
  NEW_JOURNEY,
  brewTea,
  finishMainStory,
  nextMorning,
} from '../../../src/core/alley/journey';
import { acceptFavor } from '../../../src/core/alley/neighbors';
import { hearRumor } from '../../../src/core/alley/rumors';
import { FAVORS, FAVOR_IDS } from '../../../src/data/alley/favors';
import { RUMORS, RUMOR_IDS } from '../../../src/data/alley/rumors';
import {
  FIRST_TEA_BRIEFING,
  FRIEND_BRIEFING,
  SHOP_BRIEFINGS,
} from '../../../src/data/alley/shopTalk';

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

  it.each(RUMOR_IDS)('%s 소문을 들었으면 새미가 받아친다', (id) => {
    const morning = finishMainStory({ ...NEW_JOURNEY, day: RUMORS[id].day });
    const usual = shopBriefing(morning);
    expect(shopBriefing(hearRumor(morning, id))).toEqual([...usual, RUMORS[id].reply]);
  });

  it('친해진 이웃이 처음 케이크를 사러 오는 날에는 무엇이 좋은지 알려 준다', () => {
    const { day, line } = FRIEND_BRIEFING;
    const friend = { ...NEW_JOURNEY, day, doneErrands: ['boxes'] as const };
    expect(shopBriefing(friend)).toEqual([...(SHOP_BRIEFINGS[day - 1] ?? []), line]);
    expect(shopBriefing({ ...friend, day: day + 1 })).not.toContain(line);
    expect(shopBriefing({ ...NEW_JOURNEY, day })).not.toContain(line);
  });

  it('아침에 일이 많았으면 꼭 알아야 하는 것부터 둘만 덧붙인다', () => {
    const usual = SHOP_BRIEFINGS[2] ?? [];
    const heard = hearRumor(
      hearRumor(finishMainStory({ ...NEW_JOURNEY, day: 3 }), 'twice-today'),
      'choco-sheet',
    );
    const { briefing } = FAVORS['ripe-strawberries'];
    const promised = acceptFavor(heard, 'ripe-strawberries');
    expect(shopBriefing(promised)).toEqual([...usual, briefing, RUMORS['choco-sheet'].reply]);
    expect(shopBriefing(brewTea(promised, 0))).toEqual([...usual, ...FIRST_TEA_BRIEFING, briefing]);
  });

  it('준비한 날이 지나면 할 말이 없다', () => {
    expect(shopBriefing({ ...NEW_JOURNEY, day: 99 })).toEqual([]);
  });
});
