import { describe, expect, it } from 'vitest';
import { favorLabel } from '../../src/core/favor';
import { DAYS, type DayPlan } from '../../src/data/days';
import { BRIEFINGS } from '../../src/data/guide';
import {
  CREAM_NAMES,
  SHEET_NAMES,
  TOPPING_NAMES,
  type CreamId,
  type SheetId,
  type ToppingId,
} from '../../src/data/recipes';
import { UPGRADES } from '../../src/data/upgrades';
import { closesInRush } from '../support/rushHours';

const sheetName = (id: SheetId) => `${SHEET_NAMES[id]} 시트`;
const creamName = (id: CreamId) => CREAM_NAMES[id];
const toppingName = (id: ToppingId) => TOPPING_NAMES[id];

const ingredientsOf = ({ menu }: DayPlan) => [
  ...menu.sheets.map(sheetName),
  ...menu.creams.map(creamName),
  ...menu.toppings.map(toppingName),
];

const popularOf = ({ menu: { popular } }: DayPlan) => [
  ...(popular?.sheet ? [sheetName(popular.sheet)] : []),
  ...(popular?.cream ? [creamName(popular.cream)] : []),
  ...(popular?.topping ? [toppingName(popular.topping)] : []),
];

/** 손님 종류와 규칙. 구분만 되면 되는 글자다 */
const customersAndRulesOf = ({ customerMix, burnMs }: DayPlan) => [
  ...Object.keys(customerMix),
  ...(burnMs === null ? [] : ['타는 시트']),
];

/** 몇 번 몰려오는지, 평소와 다른 손님이 몰려오면 누구인지 */
const rushesOf = (plan: DayPlan) => [
  ...plan.rushHours.map((_, index) => `${index + 1}번째 러시아워`),
  ...plan.rushHours
    .filter(({ customerMix }) => customerMix !== plan.customerMix)
    .map(({ customerMix }) => `${Object.keys(customerMix).join('·')} 러시아워`),
  ...(closesInRush(plan) ? ['마감 러시아워'] : []),
];

/** 전날에는 없다가 그날 처음 나온 것. 첫날은 모두 처음이다 */
function newOn(plan: DayPlan, contentsOf: (plan: DayPlan) => string[]): string[] {
  const yesterday = DAYS.find(({ day }) => day === plan.day - 1);
  const before = yesterday ? contentsOf(yesterday) : [];
  return contentsOf(plan).filter((name) => !before.includes(name));
}

describe('BRIEFINGS', () => {
  it('날마다 어제와 다른 것이 하나는 있고, 새미가 할 말이 있다', () => {
    for (const plan of DAYS) {
      const news = [ingredientsOf, popularOf, customersAndRulesOf, rushesOf].flatMap((contentsOf) =>
        newOn(plan, contentsOf),
      );
      expect(news.length, `${plan.day}일차`).toBeGreaterThan(0);
      expect(BRIEFINGS[plan.day], `${plan.day}일차`).toBeDefined();
    }
  });

  it('러시아워가 어제와 달라지는 날에는 몰려온다고 알려 준다', () => {
    for (const plan of DAYS.filter((day) => newOn(day, rushesOf).length > 0)) {
      expect((BRIEFINGS[plan.day] ?? []).join(' '), `${plan.day}일차`).toContain('몰려');
    }
  });

  it('인기 재료가 있는 날에는 그 재료 이름을 말한다', () => {
    for (const plan of DAYS) {
      const briefing = (BRIEFINGS[plan.day] ?? []).join(' ');
      for (const name of popularOf(plan)) expect(briefing).toContain(name);
    }
  });

  it('부탁이 있는 날에는 마지막에 부탁을 하고, 이름과 수를 맞게 말한다', () => {
    for (const { day, favor } of DAYS) {
      if (!favor) continue;
      const lastLine = BRIEFINGS[day]?.at(-1);
      expect(lastLine, `${day}일차`).toContain('부탁');
      const { goal } = favor;
      if ('count' in goal) expect(lastLine).toContain(`${goal.count}`);
      if (goal.kind === 'sell' || goal.kind === 'guest') {
        expect(lastLine).toContain(favorLabel(goal)[0]);
      }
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
