import { describe, expect, it } from 'vitest';
import {
  addCoins,
  buyUpgrade,
  canBuyUpgrade,
  dayConfigFor,
  nextUpgradeStep,
  upgradeOffer,
  upgradedKitchen,
  type Wallet,
} from '../../src/core/economy';
import { CUSTOMER_TRAITS } from '../../src/data/customers';
import { DAYS } from '../../src/data/days';
import { BASE_KITCHEN, SCORING } from '../../src/data/kitchen';
import { NO_UPGRADES, UPGRADES } from '../../src/data/upgrades';

const [firstOven, secondOven] = UPGRADES['oven-speed'];
const firstCost = firstOven?.cost ?? 0;
const secondCost = secondOven?.cost ?? 0;

describe('addCoins', () => {
  it('돈만 늘고 산 업그레이드는 그대로다', () => {
    const wallet: Wallet = { coins: 50, upgrades: { ...NO_UPGRADES, decor: 1 } };
    expect(addCoins(wallet, 500)).toEqual({ ...wallet, coins: 550 });
  });
});

describe('buyUpgrade', () => {
  it('값을 내고 한 단계 올린다', () => {
    const wallet: Wallet = { coins: firstCost + 50, upgrades: NO_UPGRADES };
    const bought = buyUpgrade(wallet, 'oven-speed');
    expect(bought).toEqual({ coins: 50, upgrades: { ...NO_UPGRADES, 'oven-speed': 1 } });
  });

  it('값이 딱 맞으면 살 수 있고 1원이라도 모자라면 못 산다', () => {
    const enough: Wallet = { coins: firstCost, upgrades: NO_UPGRADES };
    const short: Wallet = { coins: firstCost - 1, upgrades: NO_UPGRADES };
    expect(canBuyUpgrade(enough, 'oven-speed')).toBe(true);
    expect(canBuyUpgrade(short, 'oven-speed')).toBe(false);
    expect(buyUpgrade(short, 'oven-speed')).toBeNull();
  });

  it('다음 단계는 그 단계 값을 내고, 다 사면 더 살 수 없다', () => {
    const once = { coins: secondCost, upgrades: { ...NO_UPGRADES, 'oven-speed': 1 } };
    const twice = buyUpgrade(once, 'oven-speed');
    expect(twice).toEqual({ coins: 0, upgrades: { ...NO_UPGRADES, 'oven-speed': 2 } });

    const maxed: Wallet = { coins: 999_999, upgrades: { ...NO_UPGRADES, 'oven-speed': 2 } };
    expect(nextUpgradeStep('oven-speed', maxed.upgrades)).toBeNull();
    expect(canBuyUpgrade(maxed, 'oven-speed')).toBe(false);
    expect(buyUpgrade(maxed, 'oven-speed')).toBeNull();
  });

  it('지갑 말고 다른 저장 내용은 그대로 둔다', () => {
    const save = { coins: firstCost, upgrades: NO_UPGRADES, unlockedDay: 4 };
    expect(buyUpgrade(save, 'oven-speed')?.unlockedDay).toBe(4);
  });
});

describe('upgradeOffer', () => {
  const offerAt = (level: number, coins: number) =>
    upgradeOffer({ coins, upgrades: { ...NO_UPGRADES, 'oven-speed': level } }, 'oven-speed');

  it('다음에 살 단계를 보여 주고, 돈이 되면 살 수 있다', () => {
    expect(offerAt(0, firstCost)).toEqual({
      step: firstOven,
      level: 0,
      stepCount: 2,
      isSoldOut: false,
      canBuy: true,
    });
    expect(offerAt(1, secondCost - 1)).toMatchObject({ step: secondOven, canBuy: false });
  });

  it('다 샀으면 마지막으로 산 단계를 그대로 보여 준다', () => {
    const soldOut = { step: secondOven, level: 2, isSoldOut: true, canBuy: false };
    expect(offerAt(2, 999_999)).toMatchObject(soldOut);
  });
});

describe('upgradedKitchen', () => {
  it('아무것도 안 샀으면 처음 가게 그대로다', () => {
    expect(upgradedKitchen(NO_UPGRADES)).toEqual(BASE_KITCHEN);
  });

  it('산 것만 바뀌고, 두 단계를 사면 뒤 단계 효과가 남는다', () => {
    const kitchen = upgradedKitchen({ ...NO_UPGRADES, 'oven-speed': 2, 'second-oven': 1 });
    expect(kitchen).toEqual({ ...BASE_KITCHEN, ...secondOven?.effect, ovenCount: 2 });
  });
});

describe('dayConfigFor', () => {
  it('그날 설정, 업그레이드한 가게, 점수 규칙을 합친다', () => {
    const plan = DAYS[4];
    if (!plan) throw new Error('5일차가 없다');
    const config = dayConfigFor(plan, { ...NO_UPGRADES, 'third-plate': 1 });
    expect(config).toMatchObject({ ...SCORING, plateCount: 3, ovenCount: 1 });
    expect(config.customerTraits).toEqual(CUSTOMER_TRAITS);
    expect(config).toMatchObject({ menu: plan.menu, burnMs: plan.burnMs, goals: plan.goals });
  });
});
