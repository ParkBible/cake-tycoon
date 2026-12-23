import { describe, expect, it } from 'vitest';
import { dayConfigFor, nextUpgradeStep } from '../../src/core/economy';
import { DAYS, type DayPlan } from '../../src/data/days';
import { NO_UPGRADES, UPGRADES, UPGRADE_IDS, type UpgradeLevels } from '../../src/data/upgrades';
import { autoPlayDay } from '../support/autoPlayer';

// 수치를 바꿨을 때 게임이 막히거나 너무 쉬워지지 않는지 자동 플레이어로 확인한다.
/** 느긋한 사람이 다음 버튼을 누르기까지 */
const CASUAL_ACTION_MS = 1200;
/** 손에 익은 사람이 다음 버튼을 누르기까지 */
const SKILLED_ACTION_MS = 700;
const SEEDS = Array.from({ length: 20 }, (_, index) => index + 1);

const ALL_UPGRADES: UpgradeLevels = {
  'oven-speed': UPGRADES['oven-speed'].length,
  'second-oven': UPGRADES['second-oven'].length,
  'third-plate': UPGRADES['third-plate'].length,
  'burn-warning': UPGRADES['burn-warning'].length,
  decor: UPGRADES.decor.length,
};

function earnings(plan: DayPlan, upgrades: UpgradeLevels, actionMs: number): number[] {
  const config = dayConfigFor(plan, upgrades);
  return SEEDS.map((seed) => autoPlayDay(config, seed, actionMs).money);
}

const average = (values: readonly number[]): number =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

describe('밸런스', () => {
  it.each(DAYS)('$day일차: 느긋해도 실수만 안 하면 업그레이드 없이 별 1개를 딴다', (plan) => {
    expect(Math.min(...earnings(plan, NO_UPGRADES, CASUAL_ACTION_MS))).toBeGreaterThanOrEqual(
      plan.goals[0],
    );
  });

  it.each(DAYS)('$day일차: 업그레이드를 다 사고 손에 익으면 별 3개를 딴다', (plan) => {
    expect(Math.min(...earnings(plan, ALL_UPGRADES, SKILLED_ACTION_MS))).toBeGreaterThanOrEqual(
      plan.goals[2],
    );
  });

  it('3주차에는 업그레이드를 다 산 가게가 20% 넘게 더 번다', () => {
    for (const plan of DAYS.slice(10)) {
      const before = average(earnings(plan, NO_UPGRADES, CASUAL_ACTION_MS));
      const after = average(earnings(plan, ALL_UPGRADES, CASUAL_ACTION_MS));
      expect(after / before).toBeGreaterThan(1.2);
    }
  });

  it('별 1개씩만 따도 이틀이면 빠른 오븐을 사고, 15일 안에 모두 살 수 있다', () => {
    const steps = UPGRADE_IDS.flatMap((id) => UPGRADES[id]);
    const oneStarIncome = (days: readonly DayPlan[]) =>
      days.reduce((sum, plan) => sum + plan.goals[0], 0);

    const fasterOven = nextUpgradeStep('oven-speed', NO_UPGRADES);
    expect(oneStarIncome(DAYS.slice(0, 2))).toBeGreaterThanOrEqual(fasterOven?.cost ?? Infinity);
    const totalCost = steps.reduce((sum, step) => sum + step.cost, 0);
    expect(oneStarIncome(DAYS)).toBeGreaterThanOrEqual(totalCost);
  });
});
