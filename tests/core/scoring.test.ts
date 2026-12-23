import { describe, expect, it } from 'vitest';
import {
  comboMultiplier,
  earningFor,
  isCleared,
  isStarGoals,
  isStars,
  starsFor,
  type ScoringRules,
} from '../../src/core/scoring';

const rules: ScoringRules = {
  pricePerStep: 10,
  tipPerHeart: 2,
  comboStep: 0.1,
  maxComboMultiplier: 2,
};

describe('comboMultiplier', () => {
  it('연속으로 내줄 때마다 오르고 최대값에서 멈춘다', () => {
    expect(comboMultiplier(0, rules)).toBe(1);
    expect(comboMultiplier(3, rules)).toBeCloseTo(1.3);
    expect(comboMultiplier(10, rules)).toBe(2);
    expect(comboMultiplier(50, rules)).toBe(2);
  });
});

describe('earningFor', () => {
  const serving = { steps: 3, heartsLeft: 4, streak: 0, tipMultiplier: 1 };

  it('기본 가격은 단계 수에 비례하고 팁은 남은 하트에 비례한다', () => {
    expect(earningFor(serving, rules)).toEqual({ base: 30, tip: 8, total: 38 });
  });

  it('콤보 배수는 팁에만 붙는다', () => {
    const earning = earningFor({ ...serving, streak: 5 }, rules);
    expect(earning.base).toBe(30);
    expect(earning.tip).toBe(12);
    expect(earning.total).toBe(42);
  });

  it('손님 팁 배수도 팁에만 붙고 콤보와 곱해진다', () => {
    const earning = earningFor({ ...serving, streak: 5, tipMultiplier: 3 }, rules);
    expect(earning).toEqual({ base: 30, tip: 36, total: 66 });
  });

  it('하트가 없으면 팁도 없다', () => {
    expect(earningFor({ ...serving, steps: 2, heartsLeft: 0, streak: 9 }, rules).total).toBe(20);
  });
});

describe('starsFor', () => {
  const goals = [300, 390, 510] as const;

  it('목표 금액을 넘을 때마다 별이 하나씩 늘어난다', () => {
    expect(starsFor(299, goals)).toBe(0);
    expect(starsFor(300, goals)).toBe(1);
    expect(starsFor(389, goals)).toBe(1);
    expect(starsFor(390, goals)).toBe(2);
    expect(starsFor(510, goals)).toBe(3);
    expect(starsFor(9999, goals)).toBe(3);
  });
});

describe('isCleared', () => {
  it('별을 하나라도 따야 깬 것이다', () => {
    expect(isCleared(0)).toBe(false);
    expect(isCleared(1)).toBe(true);
    expect(isCleared(3)).toBe(true);
  });
});

describe('isStars / isStarGoals', () => {
  it('별 수는 0~3 정수만, 목표는 숫자 세 개만 받는다', () => {
    expect([0, 1, 2, 3].every(isStars)).toBe(true);
    expect(isStars(4)).toBe(false);
    expect(isStars('1')).toBe(false);
    expect(isStarGoals([300, 390, 510])).toBe(true);
    expect(isStarGoals([300, 390])).toBe(false);
    expect(isStarGoals([300, '390', 510])).toBe(false);
  });
});
