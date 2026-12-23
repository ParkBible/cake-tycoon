import type { CreamId, Menu, SheetId, ToppingId } from '../data/recipes';
import type { Rng } from './rng';

/** 접시 위 케이크, 또는 손님이 주문한 케이크. 아직 안 올린 층은 null */
export interface Cake {
  readonly sheet: SheetId;
  readonly cream: CreamId | null;
  readonly topping: ToppingId | null;
}

export function createOrder(menu: Menu, rng: Rng): Cake {
  return {
    sheet: rng.pick(menu.sheets),
    cream: rng.pick(menu.creams),
    topping: menu.steps === 3 ? rng.pick(menu.toppings) : null,
  };
}

export function isSameCake(a: Cake, b: Cake): boolean {
  return a.sheet === b.sheet && a.cream === b.cream && a.topping === b.topping;
}

/** 만드는 중인 케이크를 이어서 만들면 주문한 케이크가 되는지. 이미 다 만든 것도 된다 */
export function canBecome(cake: Cake, order: Cake): boolean {
  return (
    cake.sheet === order.sheet &&
    (cake.cream === null || cake.cream === order.cream) &&
    (cake.topping === null || cake.topping === order.topping)
  );
}

/** 시트·크림·토핑 중 몇 단계가 올라가 있는지. 가격이 이 값에 비례한다 */
export function countSteps(cake: Cake): number {
  return 1 + (cake.cream === null ? 0 : 1) + (cake.topping === null ? 0 : 1);
}
