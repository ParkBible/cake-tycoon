import { describe, expect, it } from 'vitest';
import { canBecome, countSteps, createOrder, fitsOrder, isWholeCake } from '../../src/core/order';
import { createRng } from '../../src/core/rng';
import { ANYTHING, POPULAR_SHARE, type Menu } from '../../src/data/recipes';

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
      const order = createOrder(menu, 'whole-cake', rng);
      expect(menu.sheets).toContain(order.sheet);
      expect(order.cream).toBe('fresh');
      expect(order.topping).toBe('cherry');
    }
  });

  it('2단계 메뉴면 토핑 없이 주문한다', () => {
    const order = createOrder({ ...menu, steps: 2 }, 'whole-cake', createRng(3));
    expect(order.topping).toBeNull();
  });

  it('인기 재료는 정해 둔 비율만큼 자주 시키고, 나머지는 다른 재료를 시킨다', () => {
    const rng = createRng(3);
    const popular = { sheet: 'choco' } as const;
    const orders = Array.from({ length: 2000 }, () =>
      createOrder({ ...menu, popular }, 'whole-cake', rng),
    );
    const chocoCount = orders.filter(({ sheet }) => sheet === 'choco').length;
    expect(chocoCount / orders.length).toBeCloseTo(POPULAR_SHARE, 1);
  });

  it('재료 하나만 정하는 손님은 세 층 중 하나만 정하고, 어느 층이든 나올 수 있다', () => {
    const rng = createRng(3);
    const kept = Array.from({ length: 60 }, () => {
      const { sheet, cream, topping } = createOrder(menu, 'one-ingredient', rng);
      const layers = Object.entries({ sheet, cream, topping });
      const chosen = layers.filter(([, id]) => id !== ANYTHING).map(([layer]) => layer);
      expect(chosen).toHaveLength(1);
      return chosen[0];
    });
    expect(new Set(kept)).toEqual(new Set(['sheet', 'cream', 'topping']));
  });

  it('2단계 메뉴면 재료 하나만 정하는 손님도 토핑은 올리지 말라고 한다', () => {
    const rng = createRng(3);
    for (let i = 0; i < 20; i++) {
      const order = createOrder({ ...menu, steps: 2 }, 'one-ingredient', rng);
      expect(order.topping).toBeNull();
      expect([order.sheet, order.cream]).toContain(ANYTHING);
      expect([order.sheet, order.cream]).not.toEqual([ANYTHING, ANYTHING]);
    }
  });
});

describe('isWholeCake', () => {
  it('한 층이라도 무엇이든 좋다고 하면 정해진 케이크가 아니다', () => {
    const cake = { sheet: 'vanilla', cream: 'fresh', topping: null } as const;
    expect(isWholeCake(cake)).toBe(true);
    expect(isWholeCake({ ...cake, sheet: ANYTHING })).toBe(false);
    expect(isWholeCake({ ...cake, topping: ANYTHING })).toBe(false);
  });
});

describe('fitsOrder', () => {
  const cake = { sheet: 'vanilla', cream: 'fresh', topping: 'cherry' } as const;

  it('케이크를 통째로 정했으면 세 층이 모두 같아야 한다', () => {
    expect(fitsOrder(cake, { ...cake })).toBe(true);
    expect(fitsOrder({ ...cake, topping: null }, cake)).toBe(false);
    expect(fitsOrder({ ...cake, sheet: 'choco' }, cake)).toBe(false);
  });

  it('무엇이든 좋다는 층은 무엇을 올려도 되지만 비워 두면 안 된다', () => {
    const order = { ...cake, cream: ANYTHING, topping: ANYTHING } as const;
    expect(fitsOrder(cake, order)).toBe(true);
    expect(fitsOrder({ ...cake, cream: 'choco', topping: 'strawberry' }, order)).toBe(true);
    expect(fitsOrder({ ...cake, topping: null }, order)).toBe(false);
    expect(fitsOrder({ ...cake, sheet: 'choco' }, order)).toBe(false);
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

  it('무엇이든 좋다는 층은 아직 비어 있어도, 무엇을 올렸어도 이어서 만들 수 있다', () => {
    const cherryOnly = { sheet: ANYTHING, cream: ANYTHING, topping: 'cherry' } as const;
    expect(canBecome({ sheet: 'choco', cream: null, topping: null }, cherryOnly)).toBe(true);
    expect(canBecome({ sheet: 'choco', cream: 'choco', topping: null }, cherryOnly)).toBe(true);
    expect(canBecome({ ...order, topping: 'strawberry' }, cherryOnly)).toBe(false);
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
