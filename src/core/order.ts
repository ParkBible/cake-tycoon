import type { OrderStyle } from '../data/customers';
import {
  ANYTHING,
  POPULAR_SHARE,
  type Anything,
  type CreamId,
  type Ingredient,
  type Menu,
  type SheetId,
  type ToppingId,
} from '../data/recipes';
import type { Rng } from './rng';

/** 접시 위 케이크. 아직 안 올린 층은 null */
export interface Cake {
  readonly sheet: SheetId;
  readonly cream: CreamId | null;
  readonly topping: ToppingId | null;
}

/** 손님의 주문. ANYTHING인 층에는 무엇을 올려도 되지만 비워 둘 수는 없다. null인 층은 비워야 한다 */
export interface Order {
  readonly sheet: SheetId | Anything;
  readonly cream: CreamId | Anything | null;
  readonly topping: ToppingId | Anything | null;
}

/** 케이크에 그 재료가 들었는지 */
export function hasIngredient(cake: Cake, { kind, id }: Ingredient): boolean {
  return cake[kind] === id;
}

export function createOrder(menu: Menu, style: OrderStyle, rng: Rng): Order {
  const { sheets, creams, toppings, steps, popular } = menu;
  const cake: Cake = {
    sheet: pickIngredient(sheets, popular?.sheet, rng),
    cream: pickIngredient(creams, popular?.cream, rng),
    topping: steps === 3 ? pickIngredient(toppings, popular?.topping, rng) : null,
  };
  return style === 'one-ingredient' ? keepOneIngredient(cake, rng) : cake;
}

/** 시킨 층 중 하나만 정해 두고 나머지는 무엇이든 좋다고 한다 */
function keepOneIngredient(cake: Cake, rng: Rng): Order {
  const layers = (['sheet', 'cream', 'topping'] as const).filter((layer) => cake[layer] !== null);
  const kept = rng.pick(layers);
  const { sheet, cream, topping } = cake;
  return {
    sheet: kept === 'sheet' ? sheet : ANYTHING,
    cream: kept === 'cream' || cream === null ? cream : ANYTHING,
    topping: kept === 'topping' || topping === null ? topping : ANYTHING,
  };
}

/** 인기 재료가 있으면 그것을 더 자주 고른다 */
function pickIngredient<T>(choices: readonly T[], popular: T | undefined, rng: Rng): T {
  if (popular === undefined) return rng.pick(choices);
  return rng.next() < POPULAR_SHARE ? popular : rng.pick(choices.filter((id) => id !== popular));
}

/** 케이크를 통째로 정해 준 주문인지 */
export function isWholeCake(order: Order): order is Cake {
  return order.sheet !== ANYTHING && order.cream !== ANYTHING && order.topping !== ANYTHING;
}

/** 이대로 내주면 받는 케이크인지 */
export function fitsOrder(cake: Cake, order: Order): boolean {
  return (
    fitsLayer(cake.sheet, order.sheet) &&
    fitsLayer(cake.cream, order.cream) &&
    fitsLayer(cake.topping, order.topping)
  );
}

function fitsLayer(made: string | null, ordered: string | null): boolean {
  return ordered === ANYTHING ? made !== null : made === ordered;
}

/** 만드는 중인 케이크를 이어서 만들면 주문에 맞게 되는지. 이미 다 만든 것도 된다 */
export function canBecome(cake: Cake, order: Order): boolean {
  return (
    fitsLayer(cake.sheet, order.sheet) &&
    (cake.cream === null || fitsLayer(cake.cream, order.cream)) &&
    (cake.topping === null || fitsLayer(cake.topping, order.topping))
  );
}

/** 시트·크림·토핑 중 몇 단계가 올라가 있는지. 가격이 이 값에 비례한다 */
export function countSteps(cake: Cake): number {
  return 1 + (cake.cream === null ? 0 : 1) + (cake.topping === null ? 0 : 1);
}
