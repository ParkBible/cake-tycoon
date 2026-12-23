import { describe, expect, it } from 'vitest';
import { DAYS, type DayPlan } from '../../src/data/days';
import { BRIEFINGS } from '../../src/data/guide';
import { CREAM_NAMES, SHEET_NAMES, TOPPING_NAMES } from '../../src/data/recipes';

/** 그날 가게에 나오는 것. 재료는 이름으로, 손님과 규칙은 구분할 수 있는 글자로 */
function contentsOf({ menu, customerMix, burnMs, rushHour }: DayPlan) {
  return {
    ingredients: [
      ...menu.sheets.map((id) => `${SHEET_NAMES[id]} 시트`),
      ...menu.creams.map((id) => CREAM_NAMES[id]),
      ...menu.toppings.map((id) => TOPPING_NAMES[id]),
    ],
    others: [
      ...Object.keys(customerMix),
      ...(burnMs === null ? [] : ['타는 시트']),
      ...(rushHour === null ? [] : ['러시아워']),
    ],
  };
}

describe('BRIEFINGS', () => {
  it('첫날과, 새 재료·새 손님·새 규칙이 처음 나오는 날에는 모두 설명이 있다', () => {
    DAYS.forEach((plan, index) => {
      const yesterday = DAYS[index - 1];
      const before = yesterday ? contentsOf(yesterday) : { ingredients: [], others: [] };
      const today = contentsOf(plan);
      const newIngredients = today.ingredients.filter((name) => !before.ingredients.includes(name));
      const newOthers = today.others.filter((name) => !before.others.includes(name));
      const hasNews = newIngredients.length + newOthers.length > 0;
      expect(BRIEFINGS[plan.day] !== undefined, `${plan.day}일차`).toBe(hasNews);
    });
  });

  it('새 재료가 나오는 날에는 그 재료 이름을 말한다', () => {
    DAYS.slice(1).forEach((plan, index) => {
      const before = DAYS.slice(index, index + 1).flatMap((day) => contentsOf(day).ingredients);
      const added = contentsOf(plan).ingredients.filter((name) => !before.includes(name));
      const briefing = (BRIEFINGS[plan.day] ?? []).join(' ');
      for (const name of added) expect(briefing).toContain(name);
    });
  });
});
