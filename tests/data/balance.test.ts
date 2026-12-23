import { describe, expect, it } from 'vitest';
import { dayConfigFor, nextUpgradeStep } from '../../src/core/economy';
import { DAYS, type DayPlan } from '../../src/data/days';
import { NO_UPGRADES, UPGRADES, UPGRADE_IDS, type UpgradeLevels } from '../../src/data/upgrades';
import { autoPlayDay } from '../support/autoPlayer';

// 수치를 바꿨을 때 게임이 막히거나 너무 쉬워지지 않는지 자동 플레이어로 확인한다.
/** 다음 버튼을 누르기까지 걸리는 시간 */
const ACTION_MS = { verySlow: 2000, slow: 1600, casual: 1200, skilled: 700 } as const;
const SEEDS = Array.from({ length: 20 }, (_, index) => index + 1);
/** 열 판 중 몇 판인지 따질 때는 판이 적으면 운에 따라 흔들린다 */
const MANY_SEEDS = Array.from({ length: 300 }, (_, index) => index + 1);
/** 이날부터는 배우는 날이 아니다 */
const FIRST_REAL_DAY = 3;

const ALL_UPGRADES: UpgradeLevels = {
  'oven-speed': UPGRADES['oven-speed'].length,
  'second-oven': UPGRADES['second-oven'].length,
  'third-plate': UPGRADES['third-plate'].length,
  'burn-warning': UPGRADES['burn-warning'].length,
  decor: UPGRADES.decor.length,
};

/** 시드마다 하루를 돌려서 번 돈을 적은 것부터 늘어놓는다 */
function earnings(
  plan: DayPlan,
  upgrades: UpgradeLevels,
  actionMs: number,
  seeds = SEEDS,
): number[] {
  const config = dayConfigFor(plan, upgrades);
  return seeds.map((seed) => autoPlayDay(config, seed, actionMs).money).sort((a, b) => a - b);
}

const worst = (sorted: readonly number[]): number => sorted[0] ?? 0;
const median = (sorted: readonly number[]): number => sorted[Math.floor(sorted.length / 2)] ?? 0;
/** 열 판 중 아홉 판은 이만큼 넘게 번다 */
const nineInTen = (sorted: readonly number[]): number =>
  sorted[Math.floor(sorted.length / 10)] ?? 0;

describe('밸런스', () => {
  it.each(DAYS)('$day일차: 느긋해도 실수만 안 하면 업그레이드 없이 별 1개를 딴다', (plan) => {
    const money = worst(earnings(plan, NO_UPGRADES, ACTION_MS.casual));
    expect(money).toBeGreaterThanOrEqual(plan.goals[0]);
  });

  it.each(DAYS.filter(({ day }) => day >= FIRST_REAL_DAY))(
    '$day일차: 업그레이드 없이 느긋하게 해서는 보통 별 3개를 못 딴다',
    (plan) => {
      const money = median(earnings(plan, NO_UPGRADES, ACTION_MS.casual));
      expect(money).toBeLessThan(plan.goals[2]);
    },
  );

  it.each(DAYS)('$day일차: 업그레이드를 다 사고 손에 익으면 보통 별 3개를 딴다', (plan) => {
    const money = median(earnings(plan, ALL_UPGRADES, ACTION_MS.skilled));
    expect(money).toBeGreaterThanOrEqual(plan.goals[2]);
  });

  it.each(DAYS)('$day일차: 조금 느려도 업그레이드를 다 사면 별 1개를 딴다', (plan) => {
    const money = worst(earnings(plan, ALL_UPGRADES, ACTION_MS.slow));
    expect(money).toBeGreaterThanOrEqual(plan.goals[0]);
  });

  it.each(DAYS)('$day일차: 많이 느려도 업그레이드를 다 사면 거의 별 1개를 딴다', (plan) => {
    const money = nineInTen(earnings(plan, ALL_UPGRADES, ACTION_MS.verySlow, MANY_SEEDS));
    expect(money).toBeGreaterThanOrEqual(plan.goals[0]);
  });

  it('조금 느린 사람은 8일차부터 업그레이드 덕을 30% 넘게 본다', () => {
    for (const plan of DAYS.slice(7)) {
      const before = median(earnings(plan, NO_UPGRADES, ACTION_MS.slow));
      const after = median(earnings(plan, ALL_UPGRADES, ACTION_MS.slow));
      expect(after / before).toBeGreaterThan(1.3);
    }
  });

  it('별 1개씩만 따도 이틀이면 빠른 오븐을 사고, 15일 안에 모두 살 수 있다', () => {
    const oneStarIncome = (days: readonly DayPlan[]) =>
      days.reduce((sum, plan) => sum + plan.goals[0], 0);

    const fasterOven = nextUpgradeStep('oven-speed', NO_UPGRADES);
    expect(oneStarIncome(DAYS.slice(0, 2))).toBeGreaterThanOrEqual(fasterOven?.cost ?? Infinity);
    const steps = UPGRADE_IDS.flatMap((id) => UPGRADES[id]);
    const totalCost = steps.reduce((sum, step) => sum + step.cost, 0);
    expect(oneStarIncome(DAYS)).toBeGreaterThanOrEqual(totalCost);
  });
});
