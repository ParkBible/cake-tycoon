import { describe, expect, it } from 'vitest';
import type { CustomerKind } from '../../src/data/customers';
import { CLOSING_SOON_MS, DAYS, LAST_DAY, type DayPlan } from '../../src/data/days';
import { closesInRush } from '../support/rushHours';

describe('DAYS', () => {
  it('1일차부터 15일차까지 빠짐없이 있다', () => {
    expect(LAST_DAY).toBe(15);
    expect(DAYS.map((plan) => plan.day)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
  });

  it('토핑은 3일차부터 나오고, 3단계인 날에만 토핑 재료가 있다', () => {
    for (const { day, menu } of DAYS) {
      expect(menu.steps).toBe(day >= 3 ? 3 : 2);
      expect(menu.toppings.length > 0).toBe(menu.steps === 3);
    }
  });

  it('시트는 5일차부터 탄다', () => {
    for (const { day, burnMs } of DAYS) expect(burnMs !== null).toBe(day >= 5);
  });

  it('한 번 나온 재료는 뒤 날짜에서 사라지지 않는다', () => {
    DAYS.slice(1).forEach((plan, index) => {
      const before = DAYS[index]?.menu;
      expect(plan.menu.sheets).toEqual(expect.arrayContaining([...(before?.sheets ?? [])]));
      expect(plan.menu.creams).toEqual(expect.arrayContaining([...(before?.creams ?? [])]));
      expect(plan.menu.toppings).toEqual(expect.arrayContaining([...(before?.toppings ?? [])]));
    });
  });

  it('목표 금액은 날이 갈수록, 별이 많을수록 오른다', () => {
    let previous = [0, 0, 0];
    for (const { goals } of DAYS) {
      goals.forEach((goal, index) => expect(goal).toBeGreaterThan(previous[index] ?? 0));
      expect(goals).toEqual([...goals].sort((a, b) => a - b));
      previous = [...goals];
    }
  });

  it('털털한 손님은 6일차, 급한 손님은 9일차, 단체는 12일차, VIP는 13일차부터 온다', () => {
    const firstDay = (kind: CustomerKind) =>
      DAYS.find(({ customerMix }) => (customerMix[kind] ?? 0) > 0)?.day;
    expect(firstDay('normal')).toBe(1);
    expect(firstDay('easygoing')).toBe(6);
    expect(firstDay('hasty')).toBe(9);
    expect(firstDay('group')).toBe(12);
    expect(firstDay('vip')).toBe(13);
  });

  it('하루에 새로 나오는 것은 재료든 손님이든 하나뿐이다', () => {
    const contents = ({ menu, customerMix }: DayPlan) => [
      ...menu.sheets.map((id) => `시트 ${id}`),
      ...menu.creams.map((id) => `크림 ${id}`),
      ...menu.toppings.map((id) => `토핑 ${id}`),
      ...Object.keys(customerMix),
    ];
    DAYS.slice(1).forEach((plan, index) => {
      const before = new Set(DAYS.slice(index, index + 1).flatMap(contents));
      expect(contents(plan).filter((item) => !before.has(item)).length).toBeLessThanOrEqual(1);
    });
  });

  it('러시아워는 배우는 날이 지난 4일차부터 날마다 있다', () => {
    for (const { day, rushHours } of DAYS) expect(rushHours.length > 0).toBe(day >= 4);
  });

  it('러시아워끼리는 숨 돌릴 틈을 두고 떨어져 있다', () => {
    for (const { rushHours } of DAYS) {
      let restEndMs = 0;
      for (const { startMs, durationMs, restMs } of rushHours) {
        expect(startMs).toBeGreaterThan(restEndMs);
        restEndMs = startMs + durationMs + restMs;
      }
    }
  });

  it('마지막 날이 아니면 숨 돌릴 틈까지 끝난 뒤에 마감 임박 음악이 나온다', () => {
    for (const { durationMs, rushHours } of DAYS.slice(0, -1)) {
      for (const rush of rushHours) {
        const restEndMs = rush.startMs + rush.durationMs + rush.restMs;
        expect(restEndMs).toBeLessThanOrEqual(durationMs - CLOSING_SOON_MS);
      }
    }
  });

  it('러시아워 뒤에 쉬는 시간은 평소에 손님이 오는 간격보다 짧지 않다', () => {
    for (const { arrivalIntervalMs, rushHours } of DAYS) {
      for (const { restMs } of rushHours)
        expect(restMs).toBeGreaterThanOrEqual(arrivalIntervalMs[1]);
    }
  });

  it('마지막 날은 러시아워인 채로 문을 닫는다', () => {
    expect(DAYS.filter(closesInRush).map(({ day }) => day)).toEqual([LAST_DAY]);
  });

  it('부탁은 배우는 날이 지난 3일차부터 날마다 하나씩 있고, 어제와 다른 종류다', () => {
    for (const { day, favor } of DAYS) expect(favor !== null).toBe(day >= 3);
    DAYS.slice(1).forEach(({ favor }, index) => {
      if (favor) expect(favor.goal.kind).not.toBe(DAYS[index]?.favor?.goal.kind);
    });
  });

  it('부탁은 그날 있는 재료와 그날 오는 손님, 그날 생기는 일로만 한다', () => {
    for (const { menu, customerMix, rushHours, burnMs, favor } of DAYS) {
      if (!favor) continue;
      const { goal } = favor;
      const ingredients: readonly string[] = [...menu.sheets, ...menu.creams, ...menu.toppings];
      if (goal.kind === 'sell') expect(ingredients).toContain(goal.ingredient.id);
      if (goal.kind === 'guest') expect(customerMix[goal.guest]).toBeGreaterThan(0);
      if (goal.kind === 'rush') expect(rushHours).not.toHaveLength(0);
      if (goal.kind === 'no-burn') expect(burnMs).not.toBeNull();
    }
  });

  it('인기 재료는 그날 메뉴에 있고, 다른 재료도 같이 있어서 고를 것이 남는다', () => {
    for (const { menu } of DAYS) {
      const { sheet, cream, topping } = menu.popular ?? {};
      if (sheet) expect(menu.sheets.length > 1 && menu.sheets.includes(sheet)).toBe(true);
      if (cream) expect(menu.creams.length > 1 && menu.creams.includes(cream)).toBe(true);
      if (topping) expect(menu.toppings.length > 1 && menu.toppings.includes(topping)).toBe(true);
    }
  });
});
