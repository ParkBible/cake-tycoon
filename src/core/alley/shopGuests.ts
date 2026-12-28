import { ALLEY_SPEAKER_NAMES } from '../../data/alley/script';
import {
  HEART_PERKS,
  LOOKALIKES,
  SHOP_GUESTS,
  SHOP_GUEST_LOOKS,
  USUAL_CAKES,
  type ShopGuest,
  type ShopGuestId,
} from '../../data/alley/shopGuests';
import type { CustomerLook } from '../../data/customers';
import type { DayPlan } from '../../data/days';
import type { Menu } from '../../data/recipes';
import type { NeighborVisit } from '../day';
import type { Cake } from '../order';
import { nthOrLast } from './happenings';
import type { Journey } from './journey';
import { asFriend, heartsOf } from './neighbors';

/** 그날 케이크를 사러 오는 이웃. 친한 만큼 오래 기다리고 팁을 더 준다 */
export function neighborVisits(
  journey: Journey,
  { day, menu }: Pick<DayPlan, 'day' | 'menu'>,
): readonly NeighborVisit[] {
  return shopGuestsOn(journey, day).map(({ id, atMs, words }): NeighborVisit => {
    const hearts = heartsWith(journey, id);
    return {
      atMs,
      neighbor: { name: ALLEY_SPEAKER_NAMES[id], words: nthOrLast(words, hearts) },
      look: SHOP_GUEST_LOOKS[id],
      order: usualCake(id, menu),
      patienceScale: 1 + hearts * HEART_PERKS.patience,
      tipMultiplier: 1 + hearts * HEART_PERKS.tip,
    };
  });
}

/** 그날 모르는 손님으로는 오지 않는 얼굴. 오기로 한 이웃과, 닮으면 이야기가 헷갈리는 사람 */
export function awayLooksOn(journey: Journey, day: number): readonly CustomerLook[] {
  return [...LOOKALIKES, ...shopGuestsOn(journey, day).map(({ id }) => SHOP_GUEST_LOOKS[id])];
}

/** 이미 친한 그 이웃이 오늘 오는지 */
export function isFriendComing(journey: Journey, friend: ShopGuestId): boolean {
  const isComing = shopGuestsOn(journey, journey.day).some(({ id }) => id === friend);
  return isComing && heartsWith(journey, friend) > 0;
}

function shopGuestsOn({ morning }: Journey, day: number): readonly ShopGuest[] {
  return SHOP_GUESTS.filter((guest) => {
    return guest.day === day && (!guest.needsBrew || morning.errands.includes('brew'));
  });
}

/**
 * 문을 열기 전까지 찬 하트. 오늘의 부탁을 지키고 나서 같은 날 장사를 다시 해도, 방금 찬 하트로 덤을 받지는 않는다.
 * 찻집 단골과는 하트를 주고받지 않는다
 */
function heartsWith(journey: Journey, id: ShopGuestId): number {
  const friend = asFriend(id);
  if (!friend) return 0;
  const keptFavors = journey.keptFavors.filter((kept) => kept !== journey.morning.favor);
  return heartsOf({ ...journey, keptFavors }, friend);
}

function usualCake(id: ShopGuestId, { steps }: Menu): Cake | null {
  const cake = USUAL_CAKES[id];
  if (!cake) return null;
  return steps === 3 ? cake : { ...cake, topping: null };
}
