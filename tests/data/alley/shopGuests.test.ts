import { describe, expect, it } from 'vitest';
import { SCREEN_SHAPES } from '../../../src/config';
import { ALLEY_SPEAKER_NAMES } from '../../../src/data/alley/script';
import { LAST_ALLEY_DAY } from '../../../src/data/alley/mainStories';
import { MAX_HEARTS } from '../../../src/data/alley/neighbors';
import { SHOP_GUESTS, USUAL_CAKES } from '../../../src/data/alley/shopGuests';
import { SHOP_VISITS } from '../../../src/data/alley/visits';
import { DAYS } from '../../../src/data/days';
import { kitchenLayoutOf } from '../../../src/scenes/game/layout';
import { TEXT_OUTLINE_PX } from '../../../src/ui/theme';
import { textWidth } from '../../support/pixelFont';

/** 말썽꾼이 앉은 뒤 이만큼은 이웃이 오지 않는다. 둘을 한꺼번에 챙기느라 이웃의 말을 놓치지 않게 */
const QUIET_MS = 8000;

const days = DAYS.slice(0, LAST_ALLEY_DAY).map((plan) => ({
  plan,
  day: plan.day,
  guests: SHOP_GUESTS.filter(({ day }) => day === plan.day),
}));

describe('이웃이 케이크를 사러 오는 때', () => {
  it.each(days)('$day일차: 이른 것부터 적혀 있고, 마지막 보통 손님이 오기 전이다', (it) => {
    const times = it.guests.map(({ atMs }) => atMs);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    // 그 뒤로 적어도 보통 손님 한 명은 와야 그 자리에 올 수 있다
    const [, longestWaitMs] = it.plan.arrivalIntervalMs;
    expect(times.at(-1)).toBeLessThanOrEqual(it.plan.durationMs - longestWaitMs);
  });

  it.each(days)('$day일차: 상구파가 온 바로 뒤에는 오지 않는다', ({ day, guests }) => {
    const visits = SHOP_VISITS[day - 1] ?? [];
    const clashes = guests.filter(({ atMs }) =>
      visits.some((visit) => atMs >= visit.atMs && atMs < visit.atMs + QUIET_MS),
    );
    expect(clashes).toEqual([]);
  });

  it('한 사람은 하루에 한 번만 온다', () => {
    const visits = SHOP_GUESTS.map(({ day, id }) => `${day}일차 ${id}`);
    expect(new Set(visits).size).toBe(visits.length);
  });

  it('늘 시키는 케이크는 그날 파는 재료로만 되어 있다', () => {
    for (const { plan, guests } of days) {
      const { sheets, creams, toppings, steps } = plan.menu;
      for (const { id } of guests) {
        const cake = USUAL_CAKES[id];
        if (!cake) continue;
        expect(sheets).toContain(cake.sheet);
        expect(creams).toContain(cake.cream);
        if (steps === 3) expect(toppings).toContain(cake.topping);
      }
    }
  });

  it.each(SCREEN_SHAPES)('%s 화면에서 하는 말이 옆자리의 말과 겹치지 않는다', (shape) => {
    const { wordsSeparator, seatRow } = kitchenLayoutOf(shape);
    const tooLong = SHOP_GUESTS.flatMap(({ id, words }) =>
      words.flatMap((moments) =>
        Object.values(moments).filter((text) => {
          const lines = `${ALLEY_SPEAKER_NAMES[id]}:${wordsSeparator}${text}`.split('\n');
          return lines.some((line) => textWidth(line) > seatRow.gap - TEXT_OUTLINE_PX);
        }),
      ),
    );
    expect(tooLong).toEqual([]);
  });

  it('하트마다의 말은 하트가 찰 수 있는 데까지만 적는다', () => {
    for (const { words } of SHOP_GUESTS) expect(words.length).toBeLessThanOrEqual(MAX_HEARTS + 1);
  });
});
