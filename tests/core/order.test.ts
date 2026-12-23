import { describe, expect, it } from 'vitest';
import { canBecome, countSteps, createOrder, isSameCake } from '../../src/core/order';
import { createRng } from '../../src/core/rng';
import { POPULAR_SHARE, type Menu } from '../../src/data/recipes';

const menu: Menu = {
  sheets: ['vanilla', 'choco'],
  creams: ['fresh'],
  toppings: ['cherry'],
  steps: 3,
};

describe('createOrder', () => {
  it('그날 메뉴에 있는 재료로만 주문한다', () => {
    const rng = createRng(3);
    for (let i = 0; i < 20; i++) {
      const order = createOrder(menu, rng);
      expect(menu.sheets).toContain(order.sheet);
      expect(order.cream).toBe('fresh');
      expect(order.topping).toBe('cherry');
    }
  });

  it('2단계 메뉴면 토핑 없이 주문한다', () => {
    const order = createOrder({ ...menu, steps: 2 }, createRng(3));
    expect(order.topping).toBeNull();
  });

  it('인기 재료는 정해 둔 비율만큼 자주 시키고, 나머지는 다른 재료를 시킨다', () => {
    const rng = createRng(3);
    const popular = { sheet: 'choco' } as const;
    const orders = Array.from({ length: 2000 }, () => createOrder({ ...menu, popular }, rng));
    const chocoCount = orders.filter(({ sheet }) => sheet === 'choco').length;
    expect(chocoCount / orders.length).toBeCloseTo(POPULAR_SHARE, 1);
  });

  it('하나뿐인 재료가 인기여도 그대로 시킨다', () => {
    const rng = createRng(3);
    for (let i = 0; i < 20; i++) {
      expect(createOrder({ ...menu, popular: { topping: 'cherry' } }, rng).topping).toBe('cherry');
    }
  });
});

describe('isSameCake', () => {
  it('세 층이 모두 같아야 같은 케이크다', () => {
    const cake = { sheet: 'vanilla', cream: 'fresh', topping: 'cherry' } as const;
    expect(isSameCake(cake, { ...cake })).toBe(true);
    expect(isSameCake(cake, { ...cake, topping: null })).toBe(false);
    expect(isSameCake(cake, { ...cake, sheet: 'choco' })).toBe(false);
  });
});

describe('canBecome', () => {
  const order = { sheet: 'vanilla', cream: 'fresh', topping: 'cherry' } as const;

  it('지금까지 올린 층이 주문과 같으면 이어서 만들 수 있다', () => {
    expect(canBecome({ sheet: 'vanilla', cream: null, topping: null }, order)).toBe(true);
    expect(canBecome({ sheet: 'vanilla', cream: 'fresh', topping: null }, order)).toBe(true);
    expect(canBecome(order, order)).toBe(true);
  });

  it('한 층이라도 다르게 올렸으면 주문한 케이크가 될 수 없다', () => {
    expect(canBecome({ sheet: 'choco', cream: null, topping: null }, order)).toBe(false);
    expect(canBecome({ sheet: 'vanilla', cream: 'choco', topping: null }, order)).toBe(false);
    expect(canBecome({ ...order, topping: 'strawberry' }, order)).toBe(false);
  });

  it('토핑이 없는 주문에 토핑을 올리면 되돌릴 수 없다', () => {
    expect(canBecome(order, { ...order, topping: null })).toBe(false);
  });
});

describe('countSteps', () => {
  it('올라간 층 수를 센다', () => {
    expect(countSteps({ sheet: 'vanilla', cream: null, topping: null })).toBe(1);
    expect(countSteps({ sheet: 'vanilla', cream: 'fresh', topping: null })).toBe(2);
    expect(countSteps({ sheet: 'vanilla', cream: 'fresh', topping: 'cherry' })).toBe(3);
  });
});
