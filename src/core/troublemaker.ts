import { TROUBLE } from '../data/troublemakers';
import { heartsLeft, type Customer } from './customer';

/** 장사를 훼방 놓는 손님. 무서운 손님은 앉아서 겁을 주고, 먹튀 손님은 케이크만 먹고 몰래 나간다 */

export interface ScaryOptions extends Pick<Customer, 'id' | 'looks'> {
  readonly hearts: number;
}

/** 아무것도 시키지 않고 앉아만 있는 손님. 하트는 인내심이 아니라 기세다. 다 떨어지면 나간다 */
export function createScary({ id, looks, hearts }: ScaryOptions): Customer {
  const msPerHeart = TROUBLE.scaryMsPerHeart;
  return {
    id,
    kind: 'scary',
    looks,
    orders: [],
    wantsTea: false,
    patienceMs: hearts * msPerHeart,
    msPerHeart,
    tipMultiplier: 1,
    owed: null,
    neighbor: null,
  };
}

export function isScary({ kind }: Customer): boolean {
  return kind === 'scary';
}

/** 민구가 째려보면 기세가 한 칸 꺾인다 */
export function glareAt(customer: Customer): Customer {
  const patienceMs = (heartsLeft(customer) - 1) * customer.msPerHeart;
  return { ...customer, patienceMs: Math.max(0, patienceMs) };
}

/** 먹튀 손님이 케이크를 받았다. 한입에 먹고 나면 몰래 나간다 */
export function startGulping(customer: Customer, owed: number): Customer {
  return { ...customer, owed, patienceMs: TROUBLE.gulpMs + TROUBLE.sneakMs };
}

/** 돈을 안 내고 몰래 나가는 중인지. 이때 눌러야 잡는다 */
export function isSneaking({ owed, patienceMs }: Customer): boolean {
  return owed !== null && patienceMs <= TROUBLE.sneakMs;
}

/** 얼마나 빠져나갔는지. 1이면 다 나갔다 */
export function sneakProgress(customer: Customer): number {
  return isSneaking(customer) ? 1 - customer.patienceMs / TROUBLE.sneakMs : 0;
}
