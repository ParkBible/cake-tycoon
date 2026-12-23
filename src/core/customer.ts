import {
  CUSTOMER_KINDS,
  CUSTOMER_PARTIES,
  UPSET_HEARTS,
  type CustomerKind,
  type CustomerLook,
  type CustomerMix,
  type CustomerMood,
  type CustomerTraits,
} from '../data/customers';
import { fitsOrder, type Cake, type Order } from './order';
import type { Rng } from './rng';

export interface Customer {
  readonly id: number;
  readonly kind: CustomerKind;
  /** 아직 못 받은 케이크. 다 받으면 자리에서 일어난다 */
  readonly orders: readonly Order[];
  readonly patienceMs: number;
  /** 하트 하나가 버티는 시간. 손님 종류마다 다르다 */
  readonly msPerHeart: number;
  readonly tipMultiplier: number;
}

export interface CustomerOptions extends Pick<Customer, 'id' | 'kind' | 'orders'> {
  readonly hearts: number;
  /** 보통 손님의 하트 하나가 버티는 시간 */
  readonly baseMsPerHeart: number;
  readonly traits: CustomerTraits;
}

export function createCustomer(options: CustomerOptions): Customer {
  const { id, kind, orders, hearts, baseMsPerHeart, traits } = options;
  const msPerHeart = Math.round(baseMsPerHeart * traits.patienceScale);
  const { tipMultiplier } = traits;
  return { id, kind, orders, patienceMs: hearts * msPerHeart, msPerHeart, tipMultiplier };
}

export function tickCustomer(customer: Customer, dtMs: number): Customer {
  return { ...customer, patienceMs: Math.max(0, customer.patienceMs - dtMs) };
}

/** 남은 하트 수. 하트 하나가 조금이라도 남아 있으면 하나로 센다 */
export function heartsLeft(customer: Customer): number {
  return Math.ceil(customer.patienceMs / customer.msPerHeart);
}

/**
 * 자리에 앉은 사람들의 겉모습. 번호로 정해서 앉아 있는 동안 바뀌지 않는다.
 * 일행은 목록에서 멀리 떨어진 사람끼리 골라서, 비슷한 때 온 다른 손님과 되도록 겹치지 않게 한다
 */
export function customerLooks({ id, kind }: Pick<Customer, 'id' | 'kind'>): CustomerLook[] {
  const { peopleCount, looks } = CUSTOMER_PARTIES[kind];
  const step = Math.floor(looks.length / peopleCount);
  const picked = Array.from(
    { length: peopleCount },
    (_, i) => looks[(id + i * step) % looks.length],
  );
  return picked.filter((look) => look !== undefined);
}

export function customerMood(customer: Customer): CustomerMood {
  return heartsLeft(customer) <= UPSET_HEARTS ? 'upset' : 'calm';
}

/** 주문한 케이크를 하나 받은 뒤의 손님. 주문에 없는 케이크면 null */
export function receiveCake(customer: Customer, cake: Cake): Customer | null {
  const index = customer.orders.findIndex((order) => fitsOrder(cake, order));
  if (index === -1) return null;
  return { ...customer, orders: customer.orders.filter((_, other) => other !== index) };
}

/** 비율에 맞춰 다음에 올 손님 종류를 고른다 */
export function pickCustomerKind(mix: CustomerMix, rng: Rng): CustomerKind {
  const kinds = CUSTOMER_KINDS.filter((kind) => (mix[kind] ?? 0) > 0);
  const total = kinds.reduce((sum, kind) => sum + (mix[kind] ?? 0), 0);
  let roll = rng.next() * total;
  for (const kind of kinds) {
    roll -= mix[kind] ?? 0;
    if (roll < 0) return kind;
  }
  // 소수 계산 오차로 끝까지 왔으면 마지막 종류로 친다
  return kinds.at(-1) ?? 'normal';
}
