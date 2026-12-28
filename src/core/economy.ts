import { CUSTOMER_TRAITS } from '../data/customers';
import { BASE_KITCHEN, SCORING, type Kitchen } from '../data/kitchen';
import type { DayPlan } from '../data/days';
import {
  NO_UPGRADES,
  UPGRADES,
  UPGRADE_IDS,
  type ShopStep,
  type UpgradeId,
  type UpgradeLevels,
  type UpgradeStep,
} from '../data/upgrades';
import type { DayConfig } from './day';
import { isCount, isRecord } from './validate';

/** 다음에 살 단계. 다 샀으면 null */
export function nextUpgradeStep(id: UpgradeId, levels: UpgradeLevels): UpgradeStep | null {
  return UPGRADES[id][levels[id]] ?? null;
}

/** 지갑과 산 업그레이드. 저장 데이터가 이 모양을 포함한다 */
export interface Wallet {
  readonly coins: number;
  readonly upgrades: UpgradeLevels;
}

export function addCoins<T extends Wallet>(wallet: T, amount: number): T {
  return { ...wallet, coins: wallet.coins + amount };
}

export function canBuyUpgrade(wallet: Wallet, id: UpgradeId): boolean {
  return buyUpgrade(wallet, id) !== null;
}

/** 다음 단계를 사고 남은 돈과 단계를 돌려준다. 돈이 모자라거나 더 살 게 없으면 null */
export function buyUpgrade<T extends Wallet>(wallet: T, id: UpgradeId): T | null {
  const { step, canBuy } = upgradeOffer(wallet, id);
  if (!canBuy) return null;
  return {
    ...wallet,
    coins: wallet.coins - step.cost,
    upgrades: { ...wallet.upgrades, [id]: wallet.upgrades[id] + 1 },
  };
}

/** 상점에 한 줄로 보이는 것 */
export interface Offer {
  /** 다음에 살 단계. 다 샀으면 마지막으로 산 단계를 그대로 보여 준다 */
  readonly step: ShopStep;
  /** 지금까지 산 단계 수 */
  readonly level: number;
  readonly stepCount: number;
  readonly isSoldOut: boolean;
  readonly canBuy: boolean;
}

export function upgradeOffer({ coins, upgrades }: Wallet, id: UpgradeId): Offer {
  return offerIn(UPGRADES[id], upgrades[id], coins);
}

/** 차례로 사는 것들 가운데 level만큼 샀을 때 */
export function offerIn(steps: readonly ShopStep[], level: number, coins: number): Offer {
  const next = steps[level];
  const step = next ?? steps.at(-1);
  if (!step) throw new Error('파는 것이 하나도 없다');
  return {
    step,
    level,
    stepCount: steps.length,
    isSoldOut: !next,
    canBuy: next !== undefined && coins >= next.cost,
  };
}

/** 저장된 값에서 산 단계를 읽는다. 못 읽는 것이 하나라도 있으면 null */
export function parseUpgrades(value: unknown): UpgradeLevels | null {
  if (!isRecord(value) || !UPGRADE_IDS.every((id) => isCount(value[id]))) return null;
  return parseKnownUpgrades(value);
}

/** 저장된 값에서 산 단계를 읽는다. 못 읽는 것만 안 산 것으로 친다 */
export function parseKnownUpgrades(value: unknown): UpgradeLevels {
  const levels = { ...NO_UPGRADES };
  if (!isRecord(value)) return levels;
  for (const id of UPGRADE_IDS) {
    const level = value[id];
    // 밸런스를 고치면서 단계가 줄었을 때 저장을 통째로 잃지 않게, 남은 단계까지만 산 것으로 읽는다
    if (isCount(level)) levels[id] = Math.min(level, UPGRADES[id].length);
  }
  return levels;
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
  return {
    ...upgradedKitchen(levels),
    ...SCORING,
    customerTraits: CUSTOMER_TRAITS,
    freshIngredients: [],
    tea: null,
    visits: [],
    neighbors: [],
    awayLooks: [],
    ...plan,
  };
}
