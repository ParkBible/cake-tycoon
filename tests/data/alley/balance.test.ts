import { describe, expect, it } from 'vitest';
import { buyInEvening, eveningItems } from '../../../src/core/alley/eveningShop';
import {
  NEW_JOURNEY,
  brewTea,
  finishMainStory,
  finishPrep,
  type Journey,
} from '../../../src/core/alley/journey';
import { acceptFavor } from '../../../src/core/alley/neighbors';
import { shopDayFor } from '../../../src/core/alley/shopDay';
import { MAX_ABILITY, STARTING_ABILITIES, type AbilityLevels } from '../../../src/data/abilities';
import { FAVORS, FAVOR_IDS, type FavorId } from '../../../src/data/alley/favors';
import { LAST_ALLEY_DAY } from '../../../src/data/alley/mainStories';
import { GIFT_IDS, type GiftId } from '../../../src/data/alley/script';
import { SEAT_PIECES, SEAT_STEPS } from '../../../src/data/alley/windowSeat';
import { DAYS, type DayPlan } from '../../../src/data/days';
import { UPGRADES } from '../../../src/data/upgrades';
import { autoPlayDay } from '../../support/autoPlayer';

// 아침에 무엇을 하고 와도 장사가 막히거나 싱거워지지 않는지 자동 플레이어로 확인한다

const CASUAL_MS = 1200;
const SLOW_MS = 1800;
const seedsUpTo = (count: number) => Array.from({ length: count }, (_, index) => index + 1);
const SEEDS = seedsUpTo(40);
/** 거의 비기는 둘을 견줄 때나 지킨 날의 비율을 볼 때. 마흔 번으로는 운에 따라 뒤집힌다 */
const MANY_SEEDS = seedsUpTo(400);
const ALLEY_DAYS = DAYS.slice(0, LAST_ALLEY_DAY);
const LAST_PLAN = ALLEY_DAYS[LAST_ALLEY_DAY - 1];
if (!LAST_PLAN) throw new Error('마지막 날이 없다');

const journeyWith = (abilities: AbilityLevels, gifts: readonly GiftId[] = []): Journey => ({
  ...NEW_JOURNEY,
  abilities,
  morning: { ...NEW_JOURNEY.morning, gifts },
});
const earnings = (journey: Journey, plan = LAST_PLAN, reactionMs = CASUAL_MS, seeds = SEEDS) =>
  seeds.map((seed) => autoPlayDay(shopDayFor(journey, plan), seed, reactionMs).money);
const average = (values: readonly number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

const IDLE = average(earnings(NEW_JOURNEY));
/** 사흘 내내 한 가지만 키운 사람들 */
const SPECIALISTS = {
  // 동네 일로 다섯 번 오르면 이미 끝까지 올라서, 싸움을 잘해도 더 오르지 않는다
  체력: { ...STARTING_ABILITIES, stamina: MAX_ABILITY },
  손재주: { ...STARTING_ABILITIES, dexterity: STARTING_ABILITIES.dexterity + 3 },
  다정함: { ...STARTING_ABILITIES, kindness: STARTING_ABILITIES.kindness + 2 },
};

describe('골목을 다녀온 날의 밸런스', () => {
  it.each(ALLEY_DAYS)('$day일차: 골목에서 아무것도 안 해도 별 1개를 딴다', (plan) => {
    expect(Math.min(...earnings(NEW_JOURNEY, plan))).toBeGreaterThanOrEqual(plan.goals[0]);
  });

  it.each(ALLEY_DAYS)('$day일차: 말썽꾼을 내버려 두어도 별 1개는 딴다', (plan) => {
    const earned = SEEDS.map(
      (seed) =>
        autoPlayDay(shopDayFor(NEW_JOURNEY, plan), seed, CASUAL_MS, { ignoresTrouble: true }).money,
    );
    expect(Math.min(...earned)).toBeGreaterThanOrEqual(plan.goals[0]);
  });

  it.each(ALLEY_DAYS)('$day일차: 말썽꾼을 상대하면 내버려 둘 때보다 더 번다', (plan) => {
    const play = (ignoresTrouble: boolean) =>
      average(
        SEEDS.map(
          (seed) =>
            autoPlayDay(shopDayFor(NEW_JOURNEY, plan), seed, CASUAL_MS, { ignoresTrouble }).money,
        ),
      );
    const ratio = play(false) / play(true);
    expect(ratio).toBeGreaterThan(1.05);
    expect(ratio).toBeLessThan(1.4);
  });

  describe('차를 배우면', () => {
    const PERFECT_CUPS = 3;
    const earnedWith = (perfectCups: number) =>
      average(earnings(brewTea(NEW_JOURNEY, perfectCups), LAST_PLAN));

    it('냉차를 팔아서 더 벌고, 잘 우리면 거기서 더 번다', () => {
      expect(earnedWith(0) / IDLE).toBeGreaterThan(1.05);
      expect(earnedWith(PERFECT_CUPS) / earnedWith(0)).toBeGreaterThan(1.05);
      expect(earnedWith(PERFECT_CUPS) / IDLE).toBeLessThan(1.35);
    });

    it('손이 느린 사람도 손해가 아니다', () => {
      const slow = (journey: Journey) => average(earnings(journey, LAST_PLAN, SLOW_MS, MANY_SEEDS));
      expect(slow(brewTea(NEW_JOURNEY, 0))).toBeGreaterThanOrEqual(slow(NEW_JOURNEY));
    });

    it.each(ALLEY_DAYS)('$day일차: 별 1개는 딴다', (plan) => {
      const earned = earnings(brewTea(NEW_JOURNEY, 0), plan, SLOW_MS);
      expect(Math.min(...earned)).toBeGreaterThanOrEqual(plan.goals[0]);
    });
  });

  describe('재료를 손질하면', () => {
    const BEST_STARS = 3;
    const earnedWith = (stars: number, plan: DayPlan) =>
      average(earnings(finishPrep({ ...NEW_JOURNEY, day: plan.day }, stars), plan));

    it.each(ALLEY_DAYS)('$day일차: 서툴러도 조금 더 벌고, 별을 다 받으면 더 번다', (plan) => {
      const idle = average(earnings(NEW_JOURNEY, plan));
      expect(earnedWith(0, plan) / idle).toBeGreaterThan(1.02);
      expect(earnedWith(BEST_STARS, plan) / earnedWith(0, plan)).toBeGreaterThan(1.03);
      expect(earnedWith(BEST_STARS, plan) / idle).toBeLessThan(1.15);
    });
  });

  describe('이웃의 부탁', () => {
    /** 여러 테스트가 같은 장사를 견주는데, 400번씩 다시 하면 느린 컴퓨터에서는 제한 시간을 넘긴다 */
    const played = new Map<string, number>();
    /** 부탁을 맡고 연 장사에서 그 부탁을 지킨 날이 얼마나 되는지. 0~1 */
    const keptShare = (id: FavorId, reactionMs: number, learnsTea: boolean): number => {
      const key = [id, reactionMs, learnsTea].join();
      const share = played.get(key) ?? playForShare(id, reactionMs, learnsTea);
      played.set(key, share);
      return share;
    };
    const playForShare = (id: FavorId, reactionMs: number, learnsTea: boolean): number => {
      const { day } = FAVORS[id];
      const plan = DAYS[day - 1] ?? LAST_PLAN;
      const morning = finishMainStory({ ...NEW_JOURNEY, day });
      const promised = acceptFavor(learnsTea ? brewTea(morning, 0) : morning, id);
      const kept = MANY_SEEDS.filter(
        (seed) => autoPlayDay(shopDayFor(promised, plan), seed, reactionMs).favor?.isDone,
      );
      return kept.length / MANY_SEEDS.length;
    };
    const EASY = ['ripe-strawberries', 'seven-in-a-row'] as const;
    const HARD = 'empty-chairs';

    it.each(EASY)('%s: 보통 빠르기면 거의 해내고, 손이 느려도 절반은 넘게 해낸다', (id) => {
      expect(keptShare(id, CASUAL_MS, true)).toBeGreaterThan(0.9);
      expect(keptShare(id, SLOW_MS, true)).toBeGreaterThan(0.5);
      expect(keptShare(id, SLOW_MS, false)).toBeGreaterThan(0.9);
    });

    it('빈 의자 부탁은 손이 빨라야 해서 가장 어렵고, 그만큼 돈을 가장 많이 준다', () => {
      expect(keptShare(HARD, CASUAL_MS, true)).toBeGreaterThan(0.6);
      expect(keptShare(HARD, SLOW_MS, false)).toBeLessThan(0.5);
      for (const id of EASY) {
        expect(FAVORS[HARD].favor.reward).toBeGreaterThan(FAVORS[id].favor.reward);
        for (const reactionMs of [CASUAL_MS, SLOW_MS]) {
          expect(keptShare(HARD, reactionMs, true)).toBeLessThan(keptShare(id, reactionMs, true));
        }
      }
    });

    it.each(FAVOR_IDS)('%s: 받는 돈이 하루 번 돈의 열에 하나를 넘지 않는다', (id) => {
      expect(FAVORS[id].favor.reward / IDLE).toBeLessThan(0.1);
    });
  });

  it.each(Object.entries(SPECIALISTS))('%s만 키워도 버는 돈이 눈에 띄게 는다', (_name, levels) => {
    const ratio = average(earnings(journeyWith(levels))) / IDLE;
    expect(ratio).toBeGreaterThan(1.05);
    expect(ratio).toBeLessThan(1.35);
  });

  it.each(GIFT_IDS)('%s: 받은 날은 돈을 눈에 띄게 더 번다', (gift) => {
    const ratio = average(earnings(journeyWith(STARTING_ABILITIES, [gift]))) / IDLE;
    expect(ratio).toBeGreaterThan(1.05);
    expect(ratio).toBeLessThan(1.35);
  });

  it.each(GIFT_IDS)('%s: 손이 느린 사람이 받아도 손해가 아니다', (gift) => {
    const slow = (gifts: readonly GiftId[]) =>
      average(earnings(journeyWith(STARTING_ABILITIES, gifts), LAST_PLAN, SLOW_MS));
    expect(slow([gift])).toBeGreaterThan(slow([]));
  });

  describe('사흘 동안 골고루 키우고 좋은 것을 모두 받으면', () => {
    const { stamina, dexterity, kindness } = STARTING_ABILITIES;
    const allRounder = { stamina: stamina + 2, dexterity: dexterity + 2, kindness: kindness + 2 };
    const earned = average(earnings(journeyWith(allRounder, GIFT_IDS)));

    it('싱거워질 만큼 벌지는 않는다', () => {
      expect(earned / IDLE).toBeGreaterThan(1.35);
      expect(earned / IDLE).toBeLessThan(1.75);
    });

    it('날마다 한 대도 안 맞고 이겨도 그 덕은 열에 하나 남짓이다', () => {
      const fighter = { ...allRounder, stamina: allRounder.stamina + LAST_ALLEY_DAY };
      const ratio = average(earnings(journeyWith(fighter, GIFT_IDS))) / earned;
      expect(ratio).toBeGreaterThan(1.05);
      expect(ratio).toBeLessThan(1.15);
    });
  });

  describe('저녁에 쓰는 돈', () => {
    const seatCost = SEAT_PIECES.reduce((sum, piece) => sum + SEAT_STEPS[piece].cost, 0);
    const shopCost = Object.values(UPGRADES)
      .flat()
      .reduce((sum, { cost }) => sum + cost, 0);
    /** 이웃들이 창가 자리의 남은 것을 들고 오는 날 */
    const SEAT_DUE_DAY = 14;
    /** 능력치를 안 올리고 아무것도 안 사도 그날 아침까지 모으는 돈 */
    const savedBefore = (day: number) =>
      DAYS.slice(0, day - 1).reduce((sum, plan) => sum + average(earnings(NEW_JOURNEY, plan)), 0);

    it('첫날 저녁부터 살 수 있는 것이 있다', () => {
      const firstDay = { ...NEW_JOURNEY, coins: Math.min(...earnings(NEW_JOURNEY, DAYS[0])) };
      const canBuySomething = eveningItems(firstDay).some((id) => buyInEvening(firstDay, id));
      expect(canBuySomething).toBe(true);
    });

    it('일주일 만에 다 살 수는 없어서 무엇부터 살지 고르게 되고, 열나흘이면 다 살 수 있다', () => {
      expect(savedBefore(8)).toBeLessThan(seatCost + shopCost);
      expect(savedBefore(SEAT_DUE_DAY)).toBeGreaterThan(seatCost + shopCost);
    });

    it('장사를 날마다 건너뛰어도 창가 자리는 다 꾸밀 수 있다', () => {
      const saved = DAYS.slice(0, SEAT_DUE_DAY - 1).reduce((sum, { goals }) => sum + goals[0], 0);
      expect(saved).toBeGreaterThan(seatCost);
    });

    it('사흘째에 가게를 다 키워 놓아도 장사가 싱거워지지 않는다', () => {
      const upgrades = {
        'oven-speed': 2,
        'second-oven': 1,
        'third-plate': 1,
        'burn-warning': 1,
        decor: 2,
      };
      const ratio = average(earnings({ ...NEW_JOURNEY, upgrades })) / IDLE;
      expect(ratio).toBeGreaterThan(1.05);
      expect(ratio).toBeLessThan(1.35);
    });
  });
});
