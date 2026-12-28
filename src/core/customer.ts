import {
  CUSTOMER_KINDS,
  CUSTOMER_PARTIES,
  UPSET_HEARTS,
  type CustomerKind,
  type CustomerLook,
  type CustomerMix,
  type CustomerMood,
  type CustomerTraits,
  type SeatedKind,
} from '../data/customers';
import { fitsOrder, type Cake, type Order } from './order';
import type { Rng } from './rng';

/** 이름을 아는 손님이 입을 여는 때. 자리에 앉았을 때, 시킨 것을 다 받았을 때, 기다리다 떠날 때 */
export type NeighborMoment = 'seated' | 'served' | 'left';

/** 이름을 아는 손님과, 그 손님이 가게에서 하는 말 */
export interface Neighbor {
  readonly name: string;
  readonly words: Readonly<Record<NeighborMoment, string>>;
}

export interface Customer {
  readonly id: number;
  readonly kind: SeatedKind;
  /** 자리에 앉은 사람들의 겉모습. 앉아 있는 동안 바뀌지 않는다 */
  readonly looks: readonly CustomerLook[];
  /** 아직 못 받은 케이크. 보통 손님은 시킨 것을 다 받으면 바로 일어난다 */
  readonly orders: readonly Order[];
  /** 냉차를 시켰는데 아직 못 받았는지 */
  readonly wantsTea: boolean;
  /** 자리를 뜨기까지 남은 시간. 보통 손님에게는 인내심이고, 말썽꾼은 core/troublemaker.ts가 다르게 쓴다 */
  readonly patienceMs: number;
  /** 하트 하나가 버티는 시간. 손님 종류마다 다르다 */
  readonly msPerHeart: number;
  readonly tipMultiplier: number;
  /** 케이크를 먹고 아직 안 낸 돈. 먹튀 손님이 아니면 늘 null이다 (core/troublemaker.ts) */
  readonly owed: number | null;
  /** 골목에서 알고 지내는 이웃이면 누구인지. 모르는 손님이면 null */
  readonly neighbor: Neighbor | null;
}

export interface CustomerOptions extends Pick<Customer, 'id' | 'orders' | 'wantsTea'> {
  readonly kind: CustomerKind;
  readonly hearts: number;
  /** 보통 손님의 하트 하나가 버티는 시간 */
  readonly baseMsPerHeart: number;
  readonly traits: CustomerTraits;
  /** 오늘 모르는 손님으로는 오지 않는 겉모습 */
  readonly awayLooks: readonly CustomerLook[];
  /** 지금 앉아 있어서 되도록 피할 겉모습 */
  readonly seatedLooks: readonly CustomerLook[];
}

export function createCustomer(options: CustomerOptions): Customer {
  const { id, kind, orders, wantsTea, hearts, baseMsPerHeart, traits } = options;
  const msPerHeart = Math.round(baseMsPerHeart * traits.patienceScale);
  return {
    id,
    kind,
    looks: customerLooks(options),
    orders,
    wantsTea,
    patienceMs: hearts * msPerHeart,
    msPerHeart,
    tipMultiplier: traits.tipMultiplier,
    owed: null,
    neighbor: null,
  };
}

export function tickCustomer(customer: Customer, dtMs: number): Customer {
  return { ...customer, patienceMs: Math.max(0, customer.patienceMs - dtMs) };
}

/** 하트 하나를 되찾는다. 처음 왔을 때보다 많아지지는 않는다 */
export function regainHeart(customer: Customer, maxHearts: number): Customer {
  const { patienceMs, msPerHeart } = customer;
  return { ...customer, patienceMs: Math.min(patienceMs + msPerHeart, maxHearts * msPerHeart) };
}

/** 남은 하트 수. 하트 하나가 조금이라도 남아 있으면 하나로 센다 */
export function heartsLeft(customer: Customer): number {
  return Math.ceil(customer.patienceMs / customer.msPerHeart);
}

/**
 * 종류에 맞는 겉모습을 번호로 고른다.
 * 일행은 목록에서 멀리 떨어진 사람끼리 골라서, 비슷한 때 온 다른 손님과 되도록 겹치지 않게 한다
 */
export function customerLooks({
  id,
  kind,
  awayLooks,
  seatedLooks,
}: Pick<CustomerOptions, 'id' | 'kind' | 'awayLooks' | 'seatedLooks'>): CustomerLook[] {
  const { peopleCount, looks: allLooks } = CUSTOMER_PARTIES[kind];
  const present = allLooks.filter((look) => !awayLooks.includes(look));
  const unseated = present.filter((look) => !seatedLooks.includes(look));
  // 올 수 있는 얼굴이 모자라면 아무도 안 보이는 것보다 닮은 사람이 오는 편이 낫다
  const looks = [unseated, present].find(({ length }) => length >= peopleCount) ?? allLooks;
  const step = Math.floor(looks.length / peopleCount);
  const picked = Array.from(
    { length: peopleCount },
    (_, i) => looks[(id + i * step) % looks.length],
  );
  return picked.filter((look) => look !== undefined);
}

/** 시킨 것을 기다리는지. 겁만 주러 온 손님과 다 먹고 나가려는 손님은 아니다 */
export function isWaiting({ orders, wantsTea }: Customer): boolean {
  return orders.length > 0 || wantsTea;
}

/** 기다리는 손님은 무서운 손님이 있으면 하트가 많이 남았어도 겁먹은 얼굴이 된다 */
export function customerMood(customer: Customer, isScared: boolean): CustomerMood {
  if (isScared && isWaiting(customer)) return 'upset';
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
