import { GIFT_EFFECTS } from '../../data/alley/errands';
import type { GiftId } from '../../data/alley/script';
import { SHOP_VISITS } from '../../data/alley/visits';
import type { DayPlan } from '../../data/days';
import { TEA_ARRIVAL_SCALE, TEA_SERVICE } from '../../data/tea';
import { helpWithAbilities } from '../abilities';
import type { DayConfig, FreshIngredient } from '../day';
import { dayConfigFor } from '../economy';
import { preparedIngredient, promisedFavor, teaPrice, type Journey } from './journey';
import { menuWithRumors } from './rumors';
import { awayLooksOn, neighborVisits } from './shopGuests';

/**
 * 저녁에 산 것과 아침에 한 일까지 더한 그날 장사. 새미의 부탁 대신 이웃에게 맡은 부탁이 걸리고,
 * 소문난 재료가 잘 나가고, 이웃과 상구파가 찾아온다
 */
export function shopDayFor(journey: Journey, plan: DayPlan): DayConfig {
  const favor = promisedFavor(journey)?.favor ?? null;
  const base: DayConfig = {
    ...dayConfigFor({ ...plan, favor, menu: menuWithRumors(plan) }, journey.upgrades),
    visits: SHOP_VISITS[plan.day - 1] ?? [],
    neighbors: neighborVisits(journey, plan),
    awayLooks: awayLooksOn(journey, plan.day),
  };
  const helped = helpWithAbilities(withTea(base, teaPrice(journey)), journey.abilities);
  return withFresh(journey.morning.gifts.reduce(withGift, helped), preparedIngredient(journey));
}

function withTea(config: DayConfig, price: number | null): DayConfig {
  if (price === null) return config;
  const [min, max] = config.arrivalIntervalMs;
  return {
    ...config,
    tea: { ...TEA_SERVICE, price },
    arrivalIntervalMs: [Math.round(min * TEA_ARRIVAL_SCALE), Math.round(max * TEA_ARRIVAL_SCALE)],
  };
}

function withFresh(config: DayConfig, fresh: FreshIngredient | null): DayConfig {
  if (!fresh) return config;
  return { ...config, freshIngredients: [...config.freshIngredients, fresh] };
}

function withGift(config: DayConfig, gift: GiftId): DayConfig {
  switch (gift) {
    case 'strawberry':
      return withFresh(config, {
        ingredient: { kind: 'topping', id: 'strawberry' },
        bonus: GIFT_EFFECTS.strawberryBonus,
      });
    case 'teaguests':
      return {
        ...config,
        msPerHeart: Math.round(config.msPerHeart * GIFT_EFFECTS.teaGuestPatienceScale),
      };
    case 'bori':
      return { ...config, tipPerHeart: config.tipPerHeart + GIFT_EFFECTS.boriTipPerHeart };
  }
}
