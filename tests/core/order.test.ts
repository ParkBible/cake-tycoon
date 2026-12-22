import { describe, expect, it } from 'vitest';
import { countSteps, createOrder, isSameCake } from '../../src/core/order';
import { createRng } from '../../src/core/rng';
import type { Menu } from '../../src/data/recipes';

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
});

describe('isSameCake', () => {
  it('세 층이 모두 같아야 같은 케이크다', () => {
    const cake = { sheet: 'vanilla', cream: 'fresh', topping: 'cherry' } as const;
    expect(isSameCake(cake, { ...cake })).toBe(true);
    expect(isSameCake(cake, { ...cake, topping: null })).toBe(false);
    expect(isSameCake(cake, { ...cake, sheet: 'choco' })).toBe(false);
  });
});

describe('countSteps', () => {
  it('올라간 층 수를 센다', () => {
    expect(countSteps({ sheet: 'vanilla', cream: null, topping: null })).toBe(1);
    expect(countSteps({ sheet: 'vanilla', cream: 'fresh', topping: null })).toBe(2);
    expect(countSteps({ sheet: 'vanilla', cream: 'fresh', topping: 'cherry' })).toBe(3);
  });
});
