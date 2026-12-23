import { describe, expect, it } from 'vitest';
import { openingLines, shopLine, shownUpgradeStep } from '../../src/core/guide';
import { NEW_SAVE, type SaveData } from '../../src/core/save';
import { BRIEFINGS, HINTS, HINT_AFTER_FAILS, SHOP_GREETING } from '../../src/data/guide';
import { UPGRADES, UPGRADE_IDS } from '../../src/data/upgrades';

const hintsWhen = (...conditions: string[]) =>
  HINTS.filter(({ when }) => conditions.includes(when)).map(({ text }) => text);

/** 3일차를 failCount번 연달아 못 채운 기록 */
function failed(failCount: number, extra: Partial<SaveData> = {}): SaveData {
  return { ...NEW_SAVE, unlockedDay: 3, stars: { 3: 0 }, failCounts: { 3: failCount }, ...extra };
}

/** 힌트가 한 바퀴 넘게 돌 만큼 계속 실패했을 때 들은 힌트 */
function hintsHeard(extra: Partial<SaveData> = {}): string[] {
  return HINTS.flatMap((_, i) => [...openingLines(failed(HINT_AFTER_FAILS + i, extra), 3)]);
}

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
    const always = hintsWhen('always');
    expect(hintsHeard().slice(0, always.length)).toEqual(always);
    expect(hintsHeard()[always.length]).toBe(always[0]);
  });

  it('살 수 있는 것이 있을 때만 상점에 가 보라고 한다', () => {
    const [goToShop] = hintsWhen('can-buy');
    const firstCosts = UPGRADE_IDS.flatMap((id) => UPGRADES[id].slice(0, 1)).map(
      ({ cost }) => cost,
    );
    const cheapest = Math.min(...firstCosts);
    expect(hintsHeard({ coins: cheapest })).toContain(goToShop);
    expect(hintsHeard({ coins: cheapest - 1 })).not.toContain(goToShop);
  });

  it('오븐이 두 개일 때만 같이 돌려 보라고 한다', () => {
    const [useBoth] = hintsWhen('two-ovens');
    const upgrades = { ...NEW_SAVE.upgrades, 'second-oven': 1 };
    expect(hintsHeard({ upgrades })).toContain(useBoth);
    expect(hintsHeard()).not.toContain(useBoth);
  });
});

describe('shownUpgradeStep', () => {
  it('다음에 살 단계를 보여 주고, 다 샀으면 마지막 단계를 그대로 둔다', () => {
    const shownAt = (level: number) =>
      shownUpgradeStep({ coins: 0, upgrades: { ...NEW_SAVE.upgrades, decor: level } }, 'decor');
    expect([0, 1, 2].map(shownAt)).toEqual([
      UPGRADES.decor[0],
      UPGRADES.decor[1],
      UPGRADES.decor[1],
    ]);
  });
});

describe('shopLine', () => {
  it('아무것도 안 눌렀으면 인사하고, 업그레이드를 누르면 그 줄에 보이는 단계를 설명한다', () => {
    expect(shopLine(NEW_SAVE, null)).toBe(SHOP_GREETING);
    expect(shopLine(NEW_SAVE, 'oven-speed')).toBe(UPGRADES['oven-speed'][0]?.explanation);
  });
});
