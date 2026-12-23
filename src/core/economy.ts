import { BASE_KITCHEN, SCORING, type Kitchen } from '../data/kitchen';
import type { DayPlan } from '../data/days';
import {
  UPGRADES,
  UPGRADE_IDS,
  type UpgradeId,
  type UpgradeLevels,
  type UpgradeStep,
} from '../data/upgrades';
import type { DayConfig } from './day';

/** 다음에 살 단계. 다 샀으면 null */
export function nextUpgradeStep(id: UpgradeId, levels: UpgradeLevels): UpgradeStep | null {
  return UPGRADES[id][levels[id]] ?? null;
}

export function canBuyUpgrade(id: UpgradeId, levels: UpgradeLevels, coins: number): boolean {
  const step = nextUpgradeStep(id, levels);
  return step !== null && coins >= step.cost;
}

/** 지갑과 산 업그레이드. 저장 데이터가 이 모양을 포함한다 */
export interface Wallet {
  readonly coins: number;
  readonly upgrades: UpgradeLevels;
}

/** 다음 단계를 사고 남은 돈과 단계를 돌려준다. 돈이 모자라거나 더 살 게 없으면 null */
export function buyUpgrade<T extends Wallet>(wallet: T, id: UpgradeId): T | null {
  const step = nextUpgradeStep(id, wallet.upgrades);
  if (step === null || wallet.coins < step.cost) return null;
  return {
    ...wallet,
    coins: wallet.coins - step.cost,
    upgrades: { ...wallet.upgrades, [id]: wallet.upgrades[id] + 1 },
  };
}

/** 산 업그레이드를 모두 적용한 가게 */
export function upgradedKitchen(levels: UpgradeLevels): Kitchen {
  const effects = UPGRADE_IDS.flatMap((id) =>
    UPGRADES[id].slice(0, levels[id]).map((step) => step.effect),
  );
  return effects.reduce<Kitchen>((kitchen, effect) => ({ ...kitchen, ...effect }), BASE_KITCHEN);
}

/** 그날 설정과 가게 업그레이드를 합쳐서 하루 장사 설정을 만든다 */
export function dayConfigFor(plan: DayPlan, levels: UpgradeLevels): DayConfig {
  const { menu, durationMs, burnMs, firstArrivalMs, arrivalIntervalMs, goals } = plan;
  return {
    ...upgradedKitchen(levels),
    ...SCORING,
    menu,
    durationMs,
    burnMs,
    firstArrivalMs,
    arrivalIntervalMs,
    goals,
  };
}
