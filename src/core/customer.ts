import type { Cake } from './order';

export interface Customer {
  readonly id: number;
  readonly order: Cake;
  readonly patienceMs: number;
}

export function createCustomer(id: number, order: Cake, patienceMs: number): Customer {
  return { id, order, patienceMs };
}

export function tickCustomer(customer: Customer, dtMs: number): Customer {
  return { ...customer, patienceMs: Math.max(0, customer.patienceMs - dtMs) };
}

/** 남은 하트 수. 하트 하나가 조금이라도 남아 있으면 하나로 센다 */
export function heartsLeft(customer: Customer, msPerHeart: number): number {
  return Math.ceil(customer.patienceMs / msPerHeart);
}
