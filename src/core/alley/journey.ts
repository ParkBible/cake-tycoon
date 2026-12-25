import { STARTING_ABILITIES, type AbilityLevels } from '../../data/abilities';
import {
  ERRANDS,
  ERRANDS_PER_MORNING,
  ERRAND_IDS,
  GIFT_EFFECTS,
  type Errand,
  type ErrandId,
} from '../../data/alley/errands';
import { FAVORS, type FavorId, type NeighborFavor } from '../../data/alley/favors';
import { LAST_ALLEY_DAY } from '../../data/alley/mainStories';
import type { FriendId } from '../../data/alley/neighbors';
import { PREPS, PREP_BONUS, PREP_BY_DAY, type PrepId } from '../../data/alley/prep';
import type { AlleyOutcome, GiftId } from '../../data/alley/script';
import { SHOP_VISITS } from '../../data/alley/visits';
import { DAYS, type DayPlan } from '../../data/days';
import { PRICE_PER_PERFECT_CUP, TEA_ARRIVAL_SCALE, TEA_SERVICE } from '../../data/tea';
import { NO_UPGRADES } from '../../data/upgrades';
import { helpWithAbilities, meetsNeed, raiseAbility } from '../abilities';
import type { DayConfig, FreshIngredient } from '../day';
import { dayConfigFor, type Wallet } from '../economy';

/** 오늘 아침에 한 일. 날이 바뀌면 비운다 */
export interface Morning {
  readonly isMainDone: boolean;
  readonly errands: readonly ErrandId[];
  readonly gifts: readonly GiftId[];
  /** 찻집에서 한 번에 맞춰 우린 잔 수. 오늘 안 우렸으면 null */
  readonly perfectCups: number | null;
  /** 재료를 손질하고 받은 별. 오늘 안 했으면 null */
  readonly prepStars: number | null;
  /** 이웃에게 들어 본 부탁 */
  readonly heardFavors: readonly FavorId[];
  /** 오늘 장사에서 지키기로 한 부탁. 안 맡았으면 null */
  readonly favor: FavorId | null;
}

/** 하루하루 이어지는 2판의 기록. 저장할 때는 journeySave.ts가 이 모양 그대로 적는다 */
export interface Journey extends Wallet {
  /** 1부터 센다 */
  readonly day: number;
  /** 창가 자리에 새로 놓은 것의 수. 앞에서부터 차례로 놓는다 (data/alley/windowSeat.ts) */
  readonly seatLevel: number;
  /** 창가 자리에 놓을 때 나누는 이야기를 몇 개까지 봤는지. 놓은 날 저녁이 지나면 다 본 것이 된다 */
  readonly seatStoriesSeen: number;
  readonly abilities: AbilityLevels;
  /** 다시 나오지 않는 일들 */
  readonly doneErrands: readonly ErrandId[];
  /** 찻집에서 차를 우린 횟수. 한 번이라도 우렸으면 그날부터 가게에서 냉차를 판다 */
  readonly brewCount: number;
  /** 장사하며 끝까지 지킨 이웃의 부탁 */
  readonly keptFavors: readonly FavorId[];
  /** 속 이야기를 들려준 이웃 */
  readonly heartTalks: readonly FriendId[];
  readonly morning: Morning;
}

const NEW_MORNING: Morning = {
  isMainDone: false,
  errands: [],
  gifts: [],
  perfectCups: null,
  prepStars: null,
  heardFavors: [],
  favor: null,
};

export const NEW_JOURNEY: Journey = {
  day: 1,
  coins: 0,
  upgrades: NO_UPGRADES,
  seatLevel: 0,
  seatStoriesSeen: 0,
  abilities: STARTING_ABILITIES,
  doneErrands: [],
  brewCount: 0,
  keptFavors: [],
  heartTalks: [],
  morning: NEW_MORNING,
};

/** 앞의 날을 건너뛰고 그날 아침부터 시작한다. 만들어 둔 날을 벗어나면 가장 가까운 날이다 */
export function journeyFrom(day: number): Journey {
  return { ...NEW_JOURNEY, day: Math.min(Math.max(day, 1), LAST_ALLEY_DAY) };
}

/** 오늘 아침에 더 도울 수 있는 횟수 */
export function errandsLeft({ morning }: Journey): number {
  return Math.max(0, ERRANDS_PER_MORNING - morning.errands.length);
}

export interface TodaysErrand {
  readonly id: ErrandId;
  readonly errand: Errand;
  /** 능력치가 모자라면 false. 보이기는 해서 무엇을 키울지 고를 수 있다 */
  readonly isOpen: boolean;
}

/** 지금 골목에 보이는 동네 일. 해가 다 뜨면 하나도 안 보인다 */
export function todaysErrands(journey: Journey): readonly TodaysErrand[] {
  if (errandsLeft(journey) === 0) return [];
  const { day, abilities, doneErrands, morning } = journey;
  return ERRAND_IDS.map((id) => ({ id, errand: ERRANDS[id] }))
    .filter(({ id, errand }) => {
      return day >= errand.fromDay && ![...doneErrands, ...morning.errands].includes(id);
    })
    .map((found) => ({ ...found, isOpen: meetsNeed(abilities, found.errand.need) }));
}

/** 골목에서 그 이웃이나 동물과 하는 동네 일 */
export function errandsWith(journey: Journey, person: string): readonly TodaysErrand[] {
  return todaysErrands(journey).filter(
    ({ errand }) => errand.room === null && errand.from === person,
  );
}

/** 지금 능력치로 오늘 더 도울 수 있는 횟수 */
export function helpableCount(journey: Journey): number {
  const open = todaysErrands(journey).filter(({ isOpen }) => isOpen);
  return Math.min(errandsLeft(journey), open.length);
}

/** 싸움에서 한 대도 안 맞았으면 체력이 오른다 */
export function finishMainStory(journey: Journey, isFlawless = false): Journey {
  const { abilities, morning } = journey;
  return {
    ...journey,
    abilities: isFlawless ? raiseAbility(abilities, 'stamina') : abilities,
    morning: { ...morning, isMainDone: true },
  };
}

/** 동네 일을 마치고 오른 능력치와 받은 것을 적는다. 이미 했거나 할 수 없는 일이면 그대로다 */
export function finishErrand(
  journey: Journey,
  id: ErrandId,
  { gain, gift }: Pick<AlleyOutcome, 'gain' | 'gift'>,
): Journey {
  if (!todaysErrands(journey).some((errand) => errand.id === id && errand.isOpen)) return journey;
  const { abilities, doneErrands, morning } = journey;
  return {
    ...journey,
    abilities: gain ? raiseAbility(abilities, gain) : abilities,
    doneErrands: ERRANDS[id].isDaily ? doneErrands : [...doneErrands, id],
    morning: {
      ...morning,
      errands: [...morning.errands, id],
      gifts: gift ? [...morning.gifts, gift] : morning.gifts,
    },
  };
}

/** 찻집에서 차를 우려 왔다. perfectCups는 한 번에 맞춘 잔 수 */
export function brewTea(journey: Journey, perfectCups: number): Journey {
  return {
    ...journey,
    brewCount: journey.brewCount + 1,
    morning: { ...journey.morning, perfectCups },
  };
}

/** 오늘 냉차 한 잔 값. 아직 차를 안 배웠으면 null */
export function teaPrice({ brewCount, morning }: Journey): number | null {
  if (brewCount === 0) return null;
  return TEA_SERVICE.price + (morning.perfectCups ?? 0) * PRICE_PER_PERFECT_CUP;
}

/** 오늘 처음 차를 배워서 냉차를 처음 파는 날인지 */
export function isFirstTeaDay({ brewCount, morning }: Journey): boolean {
  return brewCount === 1 && morning.perfectCups !== null;
}

/** 오늘 손질할 재료. 했는지는 morning.prepStars를 본다. 만들어 둔 날이 지났으면 null */
export function todaysPrep({ day }: Journey): PrepId | null {
  return PREP_BY_DAY[day - 1] ?? null;
}

/** 오늘 아직 안 한 재료 손질. 도울 수 있는 횟수와 상관없이 하루에 한 번 할 수 있다 */
export function waitingPrep(journey: Journey): PrepId | null {
  return journey.morning.prepStars === null ? todaysPrep(journey) : null;
}

/** 재료를 다 손질했다. 이미 했으면 그대로다 */
export function finishPrep(journey: Journey, stars: number): Journey {
  if (waitingPrep(journey) === null) return journey;
  return { ...journey, morning: { ...journey.morning, prepStars: stars } };
}

/** 오늘 손질한 재료와, 그 재료가 든 케이크에 더 받는 돈. 아직 안 했으면 null */
export function preparedIngredient(journey: Journey): FreshIngredient | null {
  const id = todaysPrep(journey);
  const { prepStars } = journey.morning;
  if (id === null || prepStars === null) return null;
  return {
    ingredient: PREPS[id].ingredient,
    bonus: PREP_BONUS.base + prepStars * PREP_BONUS.perStar,
  };
}

/** 오늘 장사에서 지키기로 한 이웃의 부탁. 안 맡았으면 null */
export function promisedFavor({ morning }: Journey): NeighborFavor | null {
  return morning.favor && FAVORS[morning.favor];
}

/** 저녁에 산 것과 아침에 한 일까지 더한 그날 장사. 새미의 부탁 대신 이웃에게 맡은 부탁이 걸리고, 상구파가 찾아온다 */
export function shopDayFor(journey: Journey, plan: DayPlan): DayConfig {
  const visits = SHOP_VISITS[plan.day - 1] ?? [];
  const favor = promisedFavor(journey)?.favor ?? null;
  const base = { ...dayConfigFor({ ...plan, favor }, journey.upgrades), visits };
  const helped = helpWithAbilities(withTea(base, teaPrice(journey)), journey.abilities);
  return withFresh(journey.morning.gifts.reduce(withGift, helped), preparedIngredient(journey));
}

/** 장사를 건너뛴 날 번 것으로 치는 돈. 별 하나를 딸 만큼이다 */
export function earningsWhenSkipped({ day }: Journey): number {
  return DAYS[day - 1]?.goals[0] ?? 0;
}

/** 오늘 번 돈까지 더하면 얼마인지 */
export function coinsAfter({ coins }: Journey, earned: number): number {
  return coins + earned;
}

/** 다음 날 아침으로 넘어간다. 목표를 못 채워도 날은 흘러간다 */
export function nextMorning(journey: Journey): Journey {
  return {
    ...journey,
    day: journey.day + 1,
    seatStoriesSeen: journey.seatLevel,
    morning: NEW_MORNING,
  };
}

/** 만들어 둔 마지막 날까지 다 지냈는지 */
export function isPastLastDay({ day }: Journey): boolean {
  return day > LAST_ALLEY_DAY;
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
