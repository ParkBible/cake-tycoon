import {
  BRIEFINGS,
  HINTS,
  HINT_AFTER_FAILS,
  SHOP_GREETING,
  type HintCondition,
} from '../data/guide';
import { UPGRADES, UPGRADE_IDS, type UpgradeId, type UpgradeStep } from '../data/upgrades';
import { canBuyUpgrade, nextUpgradeStep, upgradedKitchen, type Wallet } from './economy';
import type { SaveData } from './save';

/** 문을 열기 전에 새미가 차례로 하는 말. 처음 하는 날은 새로 나오는 것을, 여러 번 못 채운 날은 힌트를 말한다 */
export function openingLines(save: SaveData, day: number): readonly string[] {
  if (save.stars[day] === undefined) return BRIEFINGS[day] ?? [];
  const hint = hintFor(save, save.failCounts[day] ?? 0);
  return hint === null ? [] : [hint];
}

/** 상점 줄에 보여 줄 단계. 다음에 살 단계이고, 다 샀으면 마지막으로 산 단계 */
export function shownUpgradeStep(wallet: Wallet, id: UpgradeId): UpgradeStep | null {
  return nextUpgradeStep(id, wallet.upgrades) ?? UPGRADES[id].at(-1) ?? null;
}

/** 상점에서 새미가 하는 말. 아직 아무것도 안 눌렀으면(null) 인사 */
export function shopLine(wallet: Wallet, selected: UpgradeId | null): string {
  const step = selected && shownUpgradeStep(wallet, selected);
  return step ? step.explanation : SHOP_GREETING;
}

function hintFor(save: SaveData, failCount: number): string | null {
  if (failCount < HINT_AFTER_FAILS) return null;
  const useful = HINTS.filter(({ when }) => isUseful(when, save));
  return useful[(failCount - HINT_AFTER_FAILS) % useful.length]?.text ?? null;
}

function isUseful(when: HintCondition, save: SaveData): boolean {
  switch (when) {
    case 'always':
      return true;
    case 'can-buy':
      return UPGRADE_IDS.some((id) => canBuyUpgrade(save, id));
    case 'two-ovens':
      return upgradedKitchen(save.upgrades).ovenCount > 1;
  }
}
