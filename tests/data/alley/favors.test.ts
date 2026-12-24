import { describe, expect, it } from 'vitest';
import type { FavorGoal } from '../../../src/core/favor';
import { HEART_TALKS } from '../../../src/data/alley/heartTalks';
import { FAVOR_ENDINGS } from '../../../src/data/alley/favorEndings';
import { CALLERS, FAVORS, FAVOR_IDS } from '../../../src/data/alley/favors';
import { LAST_ALLEY_DAY } from '../../../src/data/alley/mainStories';
import { FRIEND_IDS, HEART_DEEDS, MAX_HEARTS } from '../../../src/data/alley/neighbors';
import type { AlleyLine } from '../../../src/data/alley/script';
import { RESIDENT_IDS, RESIDENT_XS } from '../../../src/data/alley/smallTalk';
import { ELBOW_ROOM, WALK_RANGE } from '../../../src/data/alley/street';
import { DAYS } from '../../../src/data/days';
import { linesIn } from '../../support/alleyScript';

const textOf = (lines: readonly { readonly text: string }[]): string =>
  lines.map(({ text }) => text).join(' ');

/** 대사에서 수를 읽는 법 */
const SPOKEN_COUNTS: Readonly<Record<number, string>> = { 7: '일곱', 10: '열 개' };
/** 셀 것이 없는 부탁은 무엇을 지키는지 */
const spokenGoal = (goal: FavorGoal): RegExp => {
  if (goal.kind === 'no-loss') return /빈속|안 놓치/;
  if (!('count' in goal)) throw new Error(`${goal.kind}: 대사에서 어떻게 읽는지 안 적었다`);
  const spoken = SPOKEN_COUNTS[goal.count];
  if (!spoken) throw new Error(`${goal.count}: 대사에서 어떻게 읽는지 안 적었다`);
  return new RegExp(spoken);
};

describe('이웃의 부탁', () => {
  it.each(FAVOR_IDS)('%s: 부탁하는 말과 새미의 말에 적힌 수가 규칙과 같다', (id) => {
    const { favor, request, briefing } = FAVORS[id];
    const goal = spokenGoal(favor.goal);
    expect(textOf(request)).toMatch(goal);
    expect(briefing).toMatch(goal);
  });

  it('할머니의 사탕도 잇따라 내야 하는 수만큼이다', () => {
    const { goal } = FAVORS['seven-in-a-row'].favor;
    expect(textOf(FAVOR_ENDINGS['seven-in-a-row'].kept.lines)).toMatch(spokenGoal(goal));
  });

  it('한 이웃은 하루에 부탁을 하나만 한다', () => {
    const asks = FAVOR_IDS.map((id) => `${FAVORS[id].day}일차 ${FAVORS[id].from}`);
    expect(new Set(asks).size).toBe(asks.length);
  });

  it('부탁이 있는 날에는 장사가 있고, 그날 파는 재료만 팔아 달라고 한다', () => {
    for (const id of FAVOR_IDS) {
      const { day, favor } = FAVORS[id];
      expect(day).toBeLessThanOrEqual(LAST_ALLEY_DAY);
      const { goal } = favor;
      if (goal.kind !== 'sell' || goal.ingredient.kind !== 'topping') continue;
      expect(DAYS[day - 1]?.menu.toppings).toContain(goal.ingredient.id);
    }
  });

  it('부탁하는 이웃은 늘 골목에 있거나, 그날 볼일이 있어 나온다', () => {
    const absent = FAVOR_IDS.filter((id) => {
      const { from, day } = FAVORS[id];
      const isResident = RESIDENT_IDS.some((resident) => resident === from);
      return !isResident && !CALLERS.some((it) => it.person === from && it.day === day);
    });
    expect(absent).toEqual([]);
  });

  it('어느 갈래에서도 부탁한 이웃과 민구만 말한다', () => {
    for (const id of FAVOR_IDS) {
      const { from, request, reminder, thanks, noHurry, cheer, tooLate } = FAVORS[id];
      const lines: readonly AlleyLine[] = [
        ...[...request, ...reminder, ...thanks],
        ...[...noHurry, ...cheer, ...tooLate],
      ];
      const speakers = new Set(lines.flatMap(({ speaker }) => speaker ?? []));
      expect([...speakers].filter((speaker) => speaker !== 'mingu')).toEqual([from]);
    }
  });

  it('다른 부탁을 맡았을 때 하는 말은 안 들은 부탁의 속사정을 앞서 말하지 않는다', () => {
    for (const id of FAVOR_IDS) {
      const { favor, tooLate } = FAVORS[id];
      expect(textOf(tooLate)).not.toMatch(spokenGoal(favor.goal));
    }
  });

  it('할머니는 무릎이나 손목이나 화분 이야기를 꺼내지 않는다', () => {
    const { request, reminder, thanks, noHurry, cheer, tooLate } = FAVORS['seven-in-a-row'];
    const talk = CALLERS.flatMap((caller) => caller.talk);
    const said = textOf([
      ...[...request, ...reminder, ...thanks],
      ...[...noHurry, ...cheer, ...tooLate, ...talk],
    ]);
    expect(said).not.toMatch(/무릎|손목|화분/);
  });
});

describe('볼일이 있어 나오는 이웃', () => {
  it('늘 있는 이웃과 겹치지 않고, 민구가 걸어갈 수 있는 자리에 선다', () => {
    for (const { x } of CALLERS) {
      expect(x).toBeGreaterThanOrEqual(WALK_RANGE.min);
      expect(x).toBeLessThanOrEqual(WALK_RANGE.max);
      const gaps = Object.values(RESIDENT_XS).map((residentX) => Math.abs(residentX - x));
      expect(Math.min(...gaps)).toBeGreaterThanOrEqual(ELBOW_ROOM);
    }
  });
});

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
