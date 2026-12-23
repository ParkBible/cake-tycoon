import { describe, expect, it } from 'vitest';
import type { Wallet } from '../../src/core/economy';
import { openingLines, shopLine } from '../../src/core/guide';
import { NEW_SAVE, type SaveData } from '../../src/core/save';
import {
  BRIEFINGS,
  HINTS,
  HINT_AFTER_FAILS,
  SHOP_ALL_BOUGHT,
  SHOP_GREETING,
  SITUATIONAL_HINTS,
  type HintCondition,
} from '../../src/data/guide';
import { UPGRADES, UPGRADE_IDS, type UpgradeId } from '../../src/data/upgrades';

const situationalHints = (condition: HintCondition) =>
  SITUATIONAL_HINTS.filter(({ when }) => when === condition).map(({ text }) => text);

const firstCost = (id: UpgradeId) => UPGRADES[id][0]?.cost ?? 0;
const cheapestExcept = (skipped: UpgradeId | null) =>
  Math.min(...UPGRADE_IDS.filter((id) => id !== skipped).map(firstCost));

/** 3일차를 failCount번 연달아 못 채운 기록 */
function failed(failCount: number, extra: Partial<SaveData> = {}): SaveData {
  return { ...NEW_SAVE, unlockedDay: 3, stars: { 3: 0 }, failCounts: { 3: failCount }, ...extra };
}

/** 힌트가 몇 바퀴 돌 만큼 계속 실패하는 동안 차례로 들은 힌트 */
function hintsHeard(extraAt: (failCount: number) => Partial<SaveData>): string[] {
  const failCounts = Array.from({ length: 12 }, (_, i) => HINT_AFTER_FAILS + i);
  return failCounts.flatMap((count) => [...openingLines(failed(count, extraAt(count)), 3)]);
}

const [GO_TO_SHOP] = situationalHints('can-buy');
const [USE_BOTH_OVENS] = situationalHints('two-ovens');

describe('openingLines', () => {
  it('처음 하는 날에는 새로 나오는 것을 설명한다', () => {
    expect(openingLines({ ...NEW_SAVE, unlockedDay: 8 }, 8)).toEqual(BRIEFINGS[8]);
  });

  it('한 번이라도 끝까지 한 날은 다시 설명하지 않는다', () => {
    expect(openingLines(failed(1), 3)).toEqual([]);
    expect(openingLines({ ...NEW_SAVE, stars: { 3: 2 } }, 3)).toEqual([]);
  });

  it('새로 나오는 것이 없는 날에는 아무 말도 하지 않는다', () => {
    expect(openingLines({ ...NEW_SAVE, unlockedDay: 9 }, 9)).toEqual([]);
  });

  it('같은 날을 여러 번 못 채워야 힌트를 하나 준다', () => {
    expect(openingLines(failed(HINT_AFTER_FAILS - 1), 3)).toEqual([]);
    expect(openingLines(failed(HINT_AFTER_FAILS), 3)).toHaveLength(1);
  });

  it('또 실패하면 다른 힌트를 주고, 다 말했으면 처음부터 다시 말한다', () => {
    const heard = hintsHeard(() => ({}));
    expect(heard.slice(0, HINTS.length)).toEqual(HINTS);
    expect(heard[HINTS.length]).toBe(HINTS[0]);
  });

  it('상황에 맞는 힌트가 있으면 먼저 말하고, 늘 맞는 힌트와 번갈아 준다', () => {
    const upgrades = { ...NEW_SAVE.upgrades, 'second-oven': 1 };
    const heard = hintsHeard(() => ({ coins: 10_000, upgrades }));
    expect([heard[0], heard[2], heard[4]]).toEqual([GO_TO_SHOP, USE_BOTH_OVENS, GO_TO_SHOP]);
    expect(heard).toEqual(expect.arrayContaining([...HINTS]));
  });

  it('그사이 돈이 모여 상점 힌트가 끼어들어도 같은 말을 연달아 하지 않는다', () => {
    [2, 3, 4, 5, 6, 7, 8].forEach((richFrom) => {
      const heard = hintsHeard((count) => ({ coins: count >= richFrom ? 10_000 : 0 }));
      const repeated = heard.filter((hint, i) => hint === heard[i - 1]);
      expect(repeated, `실패 ${richFrom}번째부터 살 수 있을 때`).toEqual([]);
    });
  });

  it('살 수 있는 것이 있을 때만 상점에 가 보라고 한다', () => {
    const cheapest = cheapestExcept('burn-warning');
    expect(hintsHeard(() => ({ coins: cheapest }))).toContain(GO_TO_SHOP);
    expect(hintsHeard(() => ({ coins: 0 }))).not.toContain(GO_TO_SHOP);
  });

  it('시트가 타지 않는 날에는 타이머 경고만 살 수 있다고 상점에 보내지 않는다', () => {
    const save = (day: number): SaveData => ({
      ...NEW_SAVE,
      coins: firstCost('burn-warning'),
      stars: { [day]: 0 },
      failCounts: { [day]: HINT_AFTER_FAILS },
    });
    expect(firstCost('burn-warning')).toBeLessThan(cheapestExcept('burn-warning'));
    expect(openingLines(save(4), 4)).not.toEqual([GO_TO_SHOP]);
    expect(openingLines(save(5), 5)).toEqual([GO_TO_SHOP]);
  });

  it('오븐이 두 개일 때만 같이 돌려 보라고 한다', () => {
    const upgrades = { ...NEW_SAVE.upgrades, 'second-oven': 1 };
    expect(hintsHeard(() => ({ upgrades }))).toContain(USE_BOTH_OVENS);
    expect(hintsHeard(() => ({}))).not.toContain(USE_BOTH_OVENS);
  });
});

describe('shopLine', () => {
  const bought = (level: number): Wallet => ({
    coins: 0,
    upgrades: { ...NEW_SAVE.upgrades, 'oven-speed': level },
  });

  it('아무것도 안 눌렀으면 인사한다', () => {
    expect(shopLine(NEW_SAVE, null)).toBe(SHOP_GREETING);
  });

  it('업그레이드를 누르면 다음에 살 단계를 설명하고, 다 샀으면 더 살 게 없다고 한다', () => {
    const steps = UPGRADES['oven-speed'];
    expect(shopLine(bought(0), 'oven-speed')).toBe(steps[0]?.explanation);
    expect(shopLine(bought(1), 'oven-speed')).toBe(steps[1]?.explanation);
    expect(shopLine(bought(steps.length), 'oven-speed')).toBe(SHOP_ALL_BOUGHT);
  });
});
