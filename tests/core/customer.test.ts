import { describe, expect, it } from 'vitest';
import { createCustomer, heartsLeft, tickCustomer } from '../../src/core/customer';

const order = { sheet: 'vanilla', cream: 'fresh', topping: 'cherry' } as const;

describe('customer', () => {
  it('시간이 지나면 인내심이 줄고 0 아래로는 안 내려간다', () => {
    const customer = createCustomer(1, order, 3000);
    expect(tickCustomer(customer, 1000).patienceMs).toBe(2000);
    expect(tickCustomer(customer, 9999).patienceMs).toBe(0);
  });

  it('하트가 조금이라도 남아 있으면 하나로 센다', () => {
    expect(heartsLeft(createCustomer(1, order, 3000), 1000)).toBe(3);
    expect(heartsLeft(createCustomer(1, order, 2001), 1000)).toBe(3);
    expect(heartsLeft(createCustomer(1, order, 2000), 1000)).toBe(2);
    expect(heartsLeft(createCustomer(1, order, 0), 1000)).toBe(0);
  });
});
