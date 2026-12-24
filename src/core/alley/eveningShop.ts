import { EVENING_GREETINGS, SEAT_COMPLETE } from '../../data/alley/eveningShop';
import { SEAT_FROM_DAY, SEAT_PIECES, SEAT_STEPS } from '../../data/alley/windowSeat';
import { SHOP_GREETING } from '../../data/guide';
import { UPGRADE_IDS, type UpgradeId } from '../../data/upgrades';
import { buyUpgrade, offerIn, upgradeOffer, type Offer } from '../economy';
import { isHelpfulOn, shopLine } from '../guide';
import type { Journey } from './journey';

/** 저녁에 살 수 있는 것. 장사가 편해지는 것과 창가 자리 */
export type EveningItemId = UpgradeId | 'window-seat';

/** 오늘 저녁에 파는 것. 내일 장사에 아무 쓸모가 없는 것은 쓸모가 생기는 날의 전날부터 판다 */
export function eveningItems({ day }: Journey): readonly EveningItemId[] {
  const upgrades = UPGRADE_IDS.filter((id) => isHelpfulOn(id, day + 1));
  return day < SEAT_FROM_DAY ? upgrades : ['window-seat', ...upgrades];
}

export function eveningOffer(journey: Journey, id: EveningItemId): Offer {
  if (id !== 'window-seat') return upgradeOffer(journey, id);
  const steps = SEAT_PIECES.map((piece) => SEAT_STEPS[piece]);
  return offerIn(steps, journey.seatLevel, journey.coins);
}

/** 다음 단계를 사고 남은 돈과 단계를 돌려준다. 돈이 모자라거나 더 살 게 없으면 null */
export function buyInEvening(journey: Journey, id: EveningItemId): Journey | null {
  if (id !== 'window-seat') return buyUpgrade(journey, id);
  const { step, canBuy } = eveningOffer(journey, id);
  if (!canBuy) return null;
  return { ...journey, coins: journey.coins - step.cost, seatLevel: journey.seatLevel + 1 };
}

/** 창가 자리가 지금 어떤 모습인지 */
export interface WindowSeat {
  /** 새로 놓은 것의 수. 앞에서부터 차례로 놓는다 */
  readonly level: number;
  /** "예약" 종이가 서 있는지 */
  readonly isReserved: boolean;
}

/** 종이는 민구가 1일차 저녁 이야기에서 세운다. 세우는 장면은 그 이야기가 따로 보여 준다 (data/story.ts) */
export function windowSeatOf({ day, seatLevel }: Journey): WindowSeat {
  return { level: seatLevel, isReserved: day >= SEAT_FROM_DAY };
}

/** 새미가 하는 말. 아직 아무것도 안 눌렀으면(null) 그날의 인사를 한다 */
export function eveningShopLine(journey: Journey, selected: EveningItemId | null): string {
  if (selected === null) return EVENING_GREETINGS[journey.day - 1] ?? SHOP_GREETING;
  if (selected !== 'window-seat') return shopLine(journey, selected);
  const { step, isSoldOut } = eveningOffer(journey, selected);
  return isSoldOut ? SEAT_COMPLETE : step.explanation;
}
