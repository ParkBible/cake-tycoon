import { describe, expect, it } from 'vitest';
import { DAYS, type DayPlan } from '../../src/data/days';
import { BRIEFINGS } from '../../src/data/guide';
import { CREAM_NAMES, SHEET_NAMES, TOPPING_NAMES } from '../../src/data/recipes';
import { UPGRADES } from '../../src/data/upgrades';

const ingredientsOf = ({ menu }: DayPlan) => [
  ...menu.sheets.map((id) => `${SHEET_NAMES[id]} 시트`),
  ...menu.creams.map((id) => CREAM_NAMES[id]),
  ...menu.toppings.map((id) => TOPPING_NAMES[id]),
];

/** 손님 종류와 규칙. 구분만 되면 되는 글자다 */
const customersAndRulesOf = ({ customerMix, burnMs, durationMs, rushHours }: DayPlan) => [
  ...Object.keys(customerMix),
  ...(burnMs === null ? [] : ['타는 시트']),
  ...rushHours.map((_, index) => `${index + 1}번째 러시아워`),
  ...rushHours
    .filter((rush) => rush.startMs + rush.durationMs === durationMs)
    .map(() => '마감 러시아워'),
];

const popularOf = ({ menu: { popular } }: DayPlan) => [
  ...(popular?.sheet ? [`${SHEET_NAMES[popular.sheet]} 시트`] : []),
  ...(popular?.cream ? [CREAM_NAMES[popular.cream]] : []),
  ...(popular?.topping ? [TOPPING_NAMES[popular.topping]] : []),
];

/** 전날에는 없다가 그날 처음 나온 것. 첫날은 모두 처음이다 */
function newOn(plan: DayPlan, contentsOf: (plan: DayPlan) => string[]): string[] {
  const yesterday = DAYS.find(({ day }) => day === plan.day - 1);
  const before = yesterday ? contentsOf(yesterday) : [];
  return contentsOf(plan).filter((name) => !before.includes(name));
}

describe('BRIEFINGS', () => {
  it('날마다 어제와 다른 것이 하나는 있고, 새미가 그것을 알려 준다', () => {
    for (const plan of DAYS) {
      const news = [ingredientsOf, customersAndRulesOf, popularOf].flatMap((contentsOf) =>
        newOn(plan, contentsOf),
      );
      expect(news.length, `${plan.day}일차`).toBeGreaterThan(0);
      expect(BRIEFINGS[plan.day], `${plan.day}일차`).toBeDefined();
    }
  });

  it('인기 재료가 있는 날에는 그 재료 이름을 말한다', () => {
    for (const plan of DAYS) {
      const briefing = (BRIEFINGS[plan.day] ?? []).join(' ');
      for (const name of popularOf(plan)) expect(briefing).toContain(name);
    }
  });

  it('새 재료가 나오는 날에는 그 재료 이름을 말한다. 첫날 재료는 튜토리얼이 알려 준다', () => {
    for (const plan of DAYS.slice(1)) {
      const briefing = (BRIEFINGS[plan.day] ?? []).join(' ');
      for (const name of newOn(plan, ingredientsOf)) expect(briefing).toContain(name);
    }
  });
});

describe('타이머 경고 설명', () => {
  it('시트가 타기 시작하는 날을 맞게 말한다', () => {
    const firstBurnDay = DAYS.find(({ burnMs }) => burnMs !== null)?.day;
    expect(UPGRADES['burn-warning'][0]?.explanation).toContain(`${firstBurnDay}일차부터`);
  });
});
