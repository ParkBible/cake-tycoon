import { describe, expect, it } from 'vitest';
import {
  NEW_JOURNEY,
  brewTea,
  finishMainStory,
  finishPrep,
  nextMorning,
  type Journey,
} from '../../../src/core/alley/journey';
import { acceptFavor } from '../../../src/core/alley/neighbors';
import { shopDayFor } from '../../../src/core/alley/shopDay';
import { dayConfigFor } from '../../../src/core/economy';
import { GIFT_EFFECTS } from '../../../src/data/alley/errands';
import { FAVORS } from '../../../src/data/alley/favors';
import { PREP_BONUS } from '../../../src/data/alley/prep';
import type { GiftId } from '../../../src/data/alley/script';
import { SHOP_GUESTS } from '../../../src/data/alley/shopGuests';
import { SHOP_VISITS } from '../../../src/data/alley/visits';
import { DAYS } from '../../../src/data/days';
import { TEA_SERVICE } from '../../../src/data/tea';
import { NO_UPGRADES, UPGRADES } from '../../../src/data/upgrades';

const THIRD_DAY = DAYS[2];
if (!THIRD_DAY) throw new Error('3일차가 없다');

const withGifts = (...gifts: GiftId[]): Journey => ({
  ...NEW_JOURNEY,
  day: 3,
  morning: { ...NEW_JOURNEY.morning, gifts },
});

describe('골목을 다녀온 날의 장사', () => {
  it('아무것도 안 해도 1판의 장사에 상구파와 이웃이 찾아오고, 소문난 재료가 잘 나간다', () => {
    const plain = dayConfigFor({ ...THIRD_DAY, favor: null }, NO_UPGRADES);
    const config = shopDayFor(NEW_JOURNEY, THIRD_DAY);
    const { neighbors, awayLooks } = config;
    expect(config).toEqual({
      ...plain,
      menu: { ...plain.menu, popular: { sheet: 'choco' } },
      visits: SHOP_VISITS[2],
      neighbors,
      awayLooks,
    });
    const expected = SHOP_GUESTS.filter(({ day, needsBrew }) => day === 3 && !needsBrew);
    expect(neighbors.map(({ atMs }) => atMs)).toEqual(expected.map(({ atMs }) => atMs));
    // 오기로 한 이웃과 똑같이 생긴 손님이 먼저 앉아 있으면 안 된다
    expect(neighbors.every(({ look }) => awayLooks.includes(look))).toBe(true);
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

  it('차를 배운 날부터 냉차를 팔고, 손님이 더 자주 온다', () => {
    expect(shopDayFor(NEW_JOURNEY, THIRD_DAY).tea).toBeNull();
    const config = shopDayFor(brewTea(NEW_JOURNEY, 0), THIRD_DAY);
    expect(config.tea).toEqual(TEA_SERVICE);
    expect(config.arrivalIntervalMs[0]).toBeLessThan(THIRD_DAY.arrivalIntervalMs[0]);
    expect(config.arrivalIntervalMs[1]).toBeLessThan(THIRD_DAY.arrivalIntervalMs[1]);
  });

  it('손질한 재료는 그날 장사에서만 비싸게 팔리고, 선물받은 딸기와 함께 더해진다', () => {
    const ready = finishPrep(withGifts('strawberry'), 3);
    const strawberry = { kind: 'topping', id: 'strawberry' };
    expect(shopDayFor(ready, THIRD_DAY).freshIngredients).toEqual([
      { ingredient: strawberry, bonus: GIFT_EFFECTS.strawberryBonus },
      { ingredient: strawberry, bonus: PREP_BONUS.base + 3 * PREP_BONUS.perStar },
    ]);
    expect(shopDayFor(nextMorning(ready), THIRD_DAY).freshIngredients).toEqual([]);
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
