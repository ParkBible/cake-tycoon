import { STARTING_ABILITIES, type AbilityLevels } from '../../data/abilities';
import {
  ERRANDS,
  ERRANDS_PER_MORNING,
  ERRAND_IDS,
  GIFT_EFFECTS,
  type Errand,
  type ErrandId,
} from '../../data/alley/errands';
import type { AlleyOutcome, GiftId } from '../../data/alley/script';
import type { DayPlan } from '../../data/days';
import { NO_UPGRADES } from '../../data/upgrades';
import { helpWithAbilities, meetsNeed, raiseAbility } from '../abilities';
import type { DayConfig } from '../day';
import { dayConfigFor } from '../economy';

/** 오늘 아침에 한 일. 날이 바뀌면 비운다 */
export interface Morning {
  readonly isMainDone: boolean;
  readonly errands: readonly ErrandId[];
  readonly gifts: readonly GiftId[];
}

/** 하루하루 이어지는 2판의 기록. 아직 저장하지 않아서 창을 닫으면 사라진다 (V2에서 저장한다) */
export interface Journey {
  /** 1부터 센다 */
  readonly day: number;
  readonly coins: number;
  readonly abilities: AbilityLevels;
  /** 다시 나오지 않는 일들 */
  readonly doneErrands: readonly ErrandId[];
  readonly morning: Morning;
}

const NEW_MORNING: Morning = { isMainDone: false, errands: [], gifts: [] };

export const NEW_JOURNEY: Journey = {
  day: 1,
  coins: 0,
  abilities: STARTING_ABILITIES,
  doneErrands: [],
  morning: NEW_MORNING,
};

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

export function finishMainStory(journey: Journey): Journey {
  return { ...journey, morning: { ...journey.morning, isMainDone: true } };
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

/** 아침에 한 일까지 더한 그날 장사. 새미의 부탁은 1판에만 있어서 뺀다 */
export function shopDayFor(journey: Journey, plan: DayPlan): DayConfig {
  const base = dayConfigFor({ ...plan, favor: null }, NO_UPGRADES);
  return journey.morning.gifts.reduce(withGift, helpWithAbilities(base, journey.abilities));
}

/** 번 돈을 챙기고 다음 날 아침으로 넘어간다. 목표를 못 채워도 날은 흘러간다 */
export function nextMorning(journey: Journey, earned: number): Journey {
  return {
    ...journey,
    day: journey.day + 1,
    coins: journey.coins + earned,
    morning: NEW_MORNING,
  };
}

function withGift(config: DayConfig, gift: GiftId): DayConfig {
  switch (gift) {
    case 'strawberry':
      return {
        ...config,
        freshIngredient: {
          ingredient: { kind: 'topping', id: 'strawberry' },
          bonus: GIFT_EFFECTS.strawberryBonus,
        },
      };
    case 'rumor': {
      const [min, max] = config.arrivalIntervalMs;
      const sooner = (ms: number) => Math.round(ms * GIFT_EFFECTS.rumorArrivalScale);
      return { ...config, arrivalIntervalMs: [sooner(min), sooner(max)] };
    }
    case 'bori':
      return { ...config, tipPerHeart: config.tipPerHeart + GIFT_EFFECTS.boriTipPerHeart };
  }
}
