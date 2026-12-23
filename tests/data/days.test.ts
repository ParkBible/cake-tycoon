import { describe, expect, it } from 'vitest';
import type { CustomerKind } from '../../src/data/customers';
import { DAYS, LAST_DAY, type DayPlan } from '../../src/data/days';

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

  it('급한 손님은 8일차, 단체는 12일차, VIP는 13일차부터 온다', () => {
    const firstDay = (kind: CustomerKind) =>
      DAYS.find(({ customerMix }) => (customerMix[kind] ?? 0) > 0)?.day;
    expect(firstDay('normal')).toBe(1);
    expect(firstDay('hasty')).toBe(8);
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

  it('러시아워는 마지막 날 문 닫기 전에만 있다', () => {
    for (const { day, durationMs, rushHour } of DAYS) {
      expect(rushHour !== null).toBe(day === LAST_DAY);
      if (rushHour) expect(rushHour.startMs).toBeLessThan(durationMs);
    }
  });
});
