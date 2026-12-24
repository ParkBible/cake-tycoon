import { DAYS } from '../data/days';
import {
  BRIEFINGS,
  HINTS,
  HINT_AFTER_FAILS,
  SHOP_ALL_BOUGHT,
  SHOP_GREETING,
  SITUATIONAL_HINTS,
  type HintCondition,
} from '../data/guide';
import { UPGRADE_IDS, type UpgradeId } from '../data/upgrades';
import { canBuyUpgrade, nextUpgradeStep, upgradedKitchen, type Wallet } from './economy';
import type { SaveData } from './save';

/** 문을 열기 전에 새미가 차례로 하는 말. 처음 하는 날은 새로 나오는 것을, 여러 번 못 채운 날은 힌트를 말한다 */
export function openingLines(save: SaveData, day: number): readonly string[] {
  if (save.stars[day] === undefined) return BRIEFINGS[day] ?? [];
  const hint = hintFor(save, day);
  return hint === null ? [] : [hint];
}

/** 상점에서 새미가 하는 말. 아직 아무것도 안 눌렀으면(null) 인사한다 */
export function shopLine(wallet: Wallet, selected: UpgradeId | null): string {
  if (selected === null) return SHOP_GREETING;
  return nextUpgradeStep(selected, wallet.upgrades)?.explanation ?? SHOP_ALL_BOUGHT;
}

function hintFor(save: SaveData, day: number): string | null {
  const turn = (save.failCounts[day] ?? 0) - HINT_AFTER_FAILS;
  if (turn < 0) return null;
  // 상황에 맞는 힌트는 한 번 걸러 한 번씩만 준다. 그사이 상황이 바뀌어도 같은 말을 연달아 하지 않는다
  const situational = SITUATIONAL_HINTS.filter(({ when }) => isUseful(when, save, day));
  if (turn % 2 === 0 && situational.length > 0) {
    return situational[(turn / 2) % situational.length]?.text ?? null;
  }
  return HINTS[turn % HINTS.length] ?? null;
}

function isUseful(when: HintCondition, save: SaveData, day: number): boolean {
  switch (when) {
    case 'can-buy':
      return UPGRADE_IDS.some((id) => canBuyUpgrade(save, id) && isHelpfulOn(id, day));
    case 'two-ovens':
      return upgradedKitchen(save.upgrades).ovenCount > 1;
  }
}

/** 타이머 경고는 시트가 타지 않는 날에는 할 일이 없다 */
export function isHelpfulOn(id: UpgradeId, day: number): boolean {
  return id !== 'burn-warning' || DAYS[day - 1]?.burnMs !== null;
}
