import { describe, expect, it } from 'vitest';
import { DAYS, LAST_DAY } from '../../src/data/days';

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

  it('목표 금액은 날이 갈수록 오르고, 별 2개는 1.3배, 3개는 1.7배쯤이다', () => {
    let previous = 0;
    for (const { goals } of DAYS) {
      const [one, two, three] = goals;
      expect(one).toBeGreaterThan(previous);
      expect(Math.abs(two - one * 1.3)).toBeLessThanOrEqual(5);
      expect(Math.abs(three - one * 1.7)).toBeLessThanOrEqual(5);
      previous = one;
    }
  });
});
