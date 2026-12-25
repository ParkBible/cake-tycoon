import { describe, expect, it } from 'vitest';
import {
  NEW_JOURNEY,
  brewTea,
  coinsAfter,
  earningsWhenSkipped,
  errandsLeft,
  finishErrand,
  finishMainStory,
  finishPrep,
  helpableCount,
  isFirstTeaDay,
  isPastLastDay,
  journeyFrom,
  nextMorning,
  preparedIngredient,
  shopDayFor,
  teaPrice,
  todaysPrep,
  waitingPrep,
  todaysErrands,
  type Journey,
} from '../../../src/core/alley/journey';
import { acceptFavor } from '../../../src/core/alley/neighbors';
import { addCoins, dayConfigFor } from '../../../src/core/economy';
import {
  ERRANDS,
  ERRANDS_PER_MORNING,
  ERRAND_IDS,
  GIFT_EFFECTS,
  type ErrandId,
} from '../../../src/data/alley/errands';
import { FAVORS } from '../../../src/data/alley/favors';
import { LAST_ALLEY_DAY } from '../../../src/data/alley/mainStories';
import { PREP_BONUS, PREP_BY_DAY } from '../../../src/data/alley/prep';
import type { GiftId } from '../../../src/data/alley/script';
import { SHOP_VISITS } from '../../../src/data/alley/visits';
import { DAYS } from '../../../src/data/days';
import { PRICE_PER_PERFECT_CUP, TEA_SERVICE } from '../../../src/data/tea';
import { NO_UPGRADES, UPGRADES } from '../../../src/data/upgrades';

const NOTHING = { gain: null, gift: null } as const;
const THIRD_DAY = DAYS[2];
if (!THIRD_DAY) throw new Error('3일차가 없다');

const seenIds = (journey: Journey) => todaysErrands(journey).map(({ id }) => id);
const openIds = (journey: Journey) =>
  todaysErrands(journey)
    .filter(({ isOpen }) => isOpen)
    .map(({ id }) => id);
const doAll = (journey: Journey, ids: readonly ErrandId[]) =>
  ids.reduce((current, id) => finishErrand(current, id, NOTHING), journey);
const withGifts = (...gifts: GiftId[]): Journey => ({
  ...NEW_JOURNEY,
  day: 3,
  morning: { ...NEW_JOURNEY.morning, gifts },
});

describe('아침 골목', () => {
  it('첫날에는 바로 할 수 있는 일이 하루에 할 수 있는 수보다 많아서 골라야 한다', () => {
    expect(openIds(NEW_JOURNEY)).toEqual(['boxes', 'kitten', 'button', 'run', 'brew']);
    expect(openIds(NEW_JOURNEY).length).toBeGreaterThan(ERRANDS_PER_MORNING);
  });

  it('능력치가 모자란 일도 첫날부터 보여서 무엇을 키울지 고를 수 있다', () => {
    const locked = todaysErrands(NEW_JOURNEY).filter(({ isOpen }) => !isOpen);
    expect(locked.map(({ id }) => id)).toEqual(['sign', 'bori']);
  });

  it('하루에 세 번 돕고 나면 남은 일은 안 보인다', () => {
    const helped = doAll(NEW_JOURNEY, ['boxes', 'kitten', 'button']);
    expect(errandsLeft(helped)).toBe(0);
    expect(seenIds(helped)).toEqual([]);
    expect(finishErrand(helped, 'run', NOTHING)).toBe(helped);
  });

  it('메인 이야기는 도울 수 있는 횟수를 쓰지 않는다', () => {
    const told = finishMainStory(NEW_JOURNEY);
    expect(told.morning.isMainDone).toBe(true);
    expect(errandsLeft(told)).toBe(ERRANDS_PER_MORNING);
  });

  it('메인 이야기 속 싸움에서 한 대도 안 맞았으면 체력이 하나 오른다', () => {
    const { stamina } = NEW_JOURNEY.abilities;
    expect(finishMainStory(NEW_JOURNEY).abilities.stamina).toBe(stamina);
    expect(finishMainStory(NEW_JOURNEY, true).abilities).toEqual({
      ...NEW_JOURNEY.abilities,
      stamina: stamina + 1,
    });
  });

  it('한 번 한 일은 다시 안 나오고, 못 한 일은 다음 날에도 남는다', () => {
    const tomorrow = nextMorning(doAll(NEW_JOURNEY, ['boxes', 'button']));
    expect(seenIds(tomorrow)).not.toContain('boxes');
    expect(seenIds(tomorrow)).toContain('kitten');
  });

  it('새벽 달리기는 날마다 한 번씩 할 수 있다', () => {
    const ran = doAll(NEW_JOURNEY, ['run']);
    expect(seenIds(ran)).not.toContain('run');
    expect(seenIds(nextMorning(ran))).toContain('run');
  });

  it('일을 마치면 능력치가 오르고 받은 것이 쌓인다', () => {
    const helped = finishErrand(NEW_JOURNEY, 'boxes', { gain: 'stamina', gift: 'strawberry' });
    expect(helped.abilities.stamina).toBe(NEW_JOURNEY.abilities.stamina + 1);
    expect(helped.morning.gifts).toEqual(['strawberry']);
  });

  it('능력치가 모자라거나 아직 안 나온 일은 마칠 수 없다', () => {
    const reward = { gain: 'kindness', gift: 'bori' } as const;
    expect(finishErrand(NEW_JOURNEY, 'bori', reward)).toBe(NEW_JOURNEY);
    expect(finishErrand(NEW_JOURNEY, 'truck', reward)).toBe(NEW_JOURNEY);
  });

  it('다음 날로 가면 돈과 능력치는 남고 아침에 한 일과 받은 것은 비운다', () => {
    const helped = finishErrand(finishMainStory(NEW_JOURNEY), 'boxes', {
      gain: 'stamina',
      gift: 'strawberry',
    });
    const tomorrow = nextMorning(addCoins(helped, 230));
    expect(tomorrow).toMatchObject({ day: 2, coins: 230, abilities: helped.abilities });
    expect(tomorrow.morning).toEqual(NEW_JOURNEY.morning);
  });

  it('골고루 키우면 셋째 날에 능력치가 필요한 일 셋을 모두 할 수 있다', () => {
    const gain = (journey: Journey, id: ErrandId, ability: 'stamina' | 'dexterity' | 'kindness') =>
      finishErrand(journey, id, { gain: ability, gift: null });
    let journey = NEW_JOURNEY;
    journey = gain(journey, 'boxes', 'stamina');
    journey = gain(journey, 'button', 'dexterity');
    journey = gain(journey, 'kitten', 'kindness');
    journey = nextMorning(journey);
    journey = gain(journey, 'run', 'stamina');
    journey = gain(journey, 'pot', 'dexterity');
    journey = gain(journey, 'janggi', 'kindness');
    journey = nextMorning(journey);
    expect(openIds(journey)).toEqual(['run', 'bench', 'sign', 'bori', 'truck', 'brew']);
  });

  it('더 도울 수 있는 횟수는 남은 횟수와 지금 할 수 있는 일 가운데 적은 쪽이다', () => {
    expect(helpableCount(NEW_JOURNEY)).toBe(ERRANDS_PER_MORNING);
    const others = ERRAND_IDS.filter((id) => !['run', 'sign', 'bori'].includes(id));
    // 첫날에 달리기 하나만 남고 나머지는 능력치가 모자란 아침
    const almostDone = { ...NEW_JOURNEY, doneErrands: others };
    expect(helpableCount(almostDone)).toBe(1);
    expect(helpableCount(doAll(almostDone, ['run']))).toBe(0);
  });

  it('무엇을 먼저 했든 셋째 날에도 바로 할 수 있는 일이 하루치는 있다', () => {
    const early = ERRAND_IDS.filter((id) => ERRANDS[id].fromDay < 3 && !ERRANDS[id].isDaily);
    expect(openIds({ ...NEW_JOURNEY, day: 3, doneErrands: early }).length).toBe(
      ERRANDS_PER_MORNING,
    );
  });

  it('만들어 둔 마지막 날의 다음 날이면 다 지낸 것이다', () => {
    const last = { ...NEW_JOURNEY, day: LAST_ALLEY_DAY };
    expect(isPastLastDay(last)).toBe(false);
    expect(isPastLastDay(nextMorning(last))).toBe(true);
  });

  it('정산에서 보여 주는 모은 돈은 저녁에 챙기는 돈과 같다', () => {
    const journey = { ...NEW_JOURNEY, coins: 300 };
    expect(coinsAfter(journey, 120)).toBe(addCoins(journey, 120).coins);
  });

  it('저녁에 산 것은 다음 날에도 남고, 창가 자리를 놓은 이야기는 본 것이 된다', () => {
    const upgrades = { ...NO_UPGRADES, 'oven-speed': 1 };
    const evening = { ...NEW_JOURNEY, upgrades, seatLevel: 2, seatStoriesSeen: 1 };
    expect(nextMorning(evening)).toMatchObject({ upgrades, seatLevel: 2, seatStoriesSeen: 2 });
  });

  it('앞의 날을 건너뛰고 시작하면 그날 아침이고, 만들어 둔 날을 벗어나지 않는다', () => {
    expect(journeyFrom(1)).toEqual(NEW_JOURNEY);
    expect(journeyFrom(3)).toEqual({ ...NEW_JOURNEY, day: 3 });
    expect(journeyFrom(0).day).toBe(1);
    expect(journeyFrom(99).day).toBe(LAST_ALLEY_DAY);
  });

  it('장사를 건너뛰면 별 하나를 딸 만큼 번 것으로 친다', () => {
    for (let day = 1; day <= LAST_ALLEY_DAY; day++) {
      const goals = DAYS[day - 1]?.goals;
      expect(earningsWhenSkipped(journeyFrom(day))).toBe(goals?.[0]);
    }
  });

  it('목록에 적은 순서대로 보여 준다', () => {
    const everything = { ...NEW_JOURNEY, day: 3 };
    expect(seenIds(everything)).toEqual([...ERRAND_IDS]);
  });
});

describe('골목을 다녀온 날의 장사', () => {
  it('아무것도 안 하면 부탁이 없고 상구파가 찾아오는 1판의 장사와 같다', () => {
    const plain = dayConfigFor({ ...THIRD_DAY, favor: null }, NO_UPGRADES);
    expect(shopDayFor(NEW_JOURNEY, THIRD_DAY)).toEqual({
      ...plain,
      visits: SHOP_VISITS[2],
    });
  });

  it('이웃에게 맡은 부탁이 그날 장사의 부탁이 된다', () => {
    const morning = finishMainStory({ ...NEW_JOURNEY, day: 3 });
    const promised = acceptFavor(morning, 'ripe-strawberries');
    expect(shopDayFor(morning, THIRD_DAY).favor).toBeNull();
    expect(shopDayFor(promised, THIRD_DAY).favor).toBe(FAVORS['ripe-strawberries'].favor);
  });

  it('저녁에 산 것이 다음 날 장사에 쓰인다', () => {
    const upgrades = { ...NO_UPGRADES, 'third-plate': 1, 'oven-speed': 1 };
    const config = shopDayFor({ ...NEW_JOURNEY, upgrades }, THIRD_DAY);
    expect(config.plateCount).toBe(UPGRADES['third-plate'][0]?.effect.plateCount);
    expect(config.bakeMs).toBeLessThan(shopDayFor(NEW_JOURNEY, THIRD_DAY).bakeMs);
  });

  it('오른 능력치가 장사에 더해진다', () => {
    const abilities = { ...NEW_JOURNEY.abilities, stamina: NEW_JOURNEY.abilities.stamina + 1 };
    const config = shopDayFor({ ...NEW_JOURNEY, abilities }, THIRD_DAY);
    expect(config.durationMs).toBeGreaterThan(THIRD_DAY.durationMs);
  });

  describe('냉차', () => {
    it('차를 배운 날부터 팔고, 손님이 더 자주 온다', () => {
      expect(teaPrice(NEW_JOURNEY)).toBeNull();
      expect(shopDayFor(NEW_JOURNEY, THIRD_DAY).tea).toBeNull();
      const config = shopDayFor(brewTea(NEW_JOURNEY, 0), THIRD_DAY);
      expect(config.tea).toEqual(TEA_SERVICE);
      expect(config.arrivalIntervalMs[0]).toBeLessThan(THIRD_DAY.arrivalIntervalMs[0]);
      expect(config.arrivalIntervalMs[1]).toBeLessThan(THIRD_DAY.arrivalIntervalMs[1]);
    });

    it('한 번에 맞춘 잔이 많을수록 그날만 비싸게 팔린다', () => {
      const brewed = brewTea(NEW_JOURNEY, 3);
      expect(teaPrice(brewed)).toBe(TEA_SERVICE.price + 3 * PRICE_PER_PERFECT_CUP);
      expect(teaPrice(nextMorning(brewed))).toBe(TEA_SERVICE.price);
    });

    it('처음 배운 날만 처음 파는 날이다', () => {
      const brewed = brewTea(NEW_JOURNEY, 0);
      expect(isFirstTeaDay(NEW_JOURNEY)).toBe(false);
      expect(isFirstTeaDay(brewed)).toBe(true);
      expect(isFirstTeaDay(nextMorning(brewed))).toBe(false);
      expect(isFirstTeaDay(brewTea(nextMorning(brewed), 1))).toBe(false);
    });
  });

  describe('재료 손질', () => {
    const third = { ...NEW_JOURNEY, day: 3 };

    it('날마다 다른 재료를 하루에 한 번만 손질하고, 도울 수 있는 횟수는 그대로다', () => {
      expect([1, 2, 3].map((day) => waitingPrep({ ...NEW_JOURNEY, day }))).toEqual(PREP_BY_DAY);
      const done = finishPrep(NEW_JOURNEY, 2);
      expect(waitingPrep(done)).toBeNull();
      expect(todaysPrep(done)).toBe('whisk');
      expect(errandsLeft(done)).toBe(errandsLeft(NEW_JOURNEY));
      expect(finishPrep(done, 3)).toBe(done);
      expect(waitingPrep(nextMorning(done))).toBe('zest');
    });

    it('만들어 둔 날이 지나면 손질할 것이 없다', () => {
      const late = { ...NEW_JOURNEY, day: PREP_BY_DAY.length + 1 };
      expect(waitingPrep(late)).toBeNull();
      expect(finishPrep(late, 3)).toBe(late);
    });

    it('안 하면 덤이 없고, 서툴러도 조금은 받고, 별이 많을수록 더 받는다', () => {
      expect(preparedIngredient(third)).toBeNull();
      const bonuses = [0, 1, 2, 3].map(
        (stars) => preparedIngredient(finishPrep(third, stars))?.bonus,
      );
      const { base, perStar } = PREP_BONUS;
      expect(bonuses).toEqual([0, 1, 2, 3].map((stars) => base + stars * perStar));
    });

    it('손질한 재료는 그날 장사에서만 비싸게 팔리고, 선물받은 딸기와 함께 더해진다', () => {
      const ready = finishPrep({ ...withGifts('strawberry'), day: 3 }, 3);
      const strawberry = { kind: 'topping', id: 'strawberry' };
      expect(shopDayFor(ready, THIRD_DAY).freshIngredients).toEqual([
        { ingredient: strawberry, bonus: GIFT_EFFECTS.strawberryBonus },
        { ingredient: strawberry, bonus: PREP_BONUS.base + 3 * PREP_BONUS.perStar },
      ]);
      expect(shopDayFor(nextMorning(ready), THIRD_DAY).freshIngredients).toEqual([]);
    });
  });

  it('받은 것은 딸기 값, 손님이 기다리는 시간, 팁을 하나씩 바꾼다', () => {
    const plain = shopDayFor(withGifts(), THIRD_DAY);
    const { strawberryBonus, boriTipPerHeart } = GIFT_EFFECTS;
    expect(shopDayFor(withGifts('strawberry'), THIRD_DAY).freshIngredients).toEqual([
      { ingredient: { kind: 'topping', id: 'strawberry' }, bonus: strawberryBonus },
    ]);
    expect(shopDayFor(withGifts('teaguests'), THIRD_DAY).msPerHeart).toBeGreaterThan(
      plain.msPerHeart,
    );
    expect(shopDayFor(withGifts('bori'), THIRD_DAY).tipPerHeart).toBeCloseTo(
      plain.tipPerHeart + boriTipPerHeart,
    );
  });
});
