import { describe, expect, it } from 'vitest';
import {
  createCustomer,
  customerLooks,
  customerMood,
  heartsLeft,
  pickCustomerKind,
  receiveCake,
  tickCustomer,
  type CustomerOptions,
} from '../../src/core/customer';
import type { Cake } from '../../src/core/order';
import { createRng } from '../../src/core/rng';

const cherryCake: Cake = { sheet: 'vanilla', cream: 'fresh', topping: 'cherry' };
const chocoCake: Cake = { ...cherryCake, sheet: 'choco' };

const options: CustomerOptions = {
  id: 1,
  kind: 'normal',
  orders: [cherryCake],
  hearts: 3,
  baseMsPerHeart: 1000,
  traits: { patienceScale: 1, cakeCount: 1, tipMultiplier: 1 },
};

describe('customer', () => {
  it('시간이 지나면 인내심이 줄고 0 아래로는 안 내려간다', () => {
    const customer = createCustomer(options);
    expect(tickCustomer(customer, 1000).patienceMs).toBe(2000);
    expect(tickCustomer(customer, 9999).patienceMs).toBe(0);
  });

  it('하트가 조금이라도 남아 있으면 하나로 센다', () => {
    const customer = createCustomer(options);
    expect(heartsLeft(customer)).toBe(3);
    expect(heartsLeft(tickCustomer(customer, 999))).toBe(3);
    expect(heartsLeft(tickCustomer(customer, 1000))).toBe(2);
    expect(heartsLeft(tickCustomer(customer, 3000))).toBe(0);
  });

  it('종류가 달라도 하트는 똑같이 가득 차서 오고, 줄어드는 빠르기만 다르다', () => {
    const traits = { ...options.traits, patienceScale: 0.5 };
    const hasty = createCustomer({ ...options, kind: 'hasty', traits });
    expect(heartsLeft(hasty)).toBe(3);
    expect(heartsLeft(tickCustomer(hasty, 1000))).toBe(1);
  });
});

describe('receiveCake', () => {
  it('받은 케이크만 주문에서 빠진다', () => {
    const group = createCustomer({ ...options, orders: [cherryCake, chocoCake] });
    expect(receiveCake(group, chocoCake)?.orders).toEqual([cherryCake]);
  });

  it('똑같은 케이크를 두 개 주문했으면 하나씩 빠진다', () => {
    const group = createCustomer({ ...options, orders: [cherryCake, cherryCake] });
    expect(receiveCake(group, cherryCake)?.orders).toEqual([cherryCake]);
  });

  it('주문에 없는 케이크는 받지 않는다', () => {
    expect(receiveCake(createCustomer(options), chocoCake)).toBeNull();
  });
});

describe('pickCustomerKind', () => {
  it('비율에 있는 종류만, 비율만큼 고른다', () => {
    const rng = createRng(5);
    const kinds = Array.from({ length: 1000 }, () =>
      pickCustomerKind({ normal: 0.75, vip: 0.25 }, rng),
    );
    const vipCount = kinds.filter((kind) => kind === 'vip').length;
    expect(vipCount).toBeGreaterThan(200);
    expect(vipCount).toBeLessThan(300);
    expect(new Set(kinds)).toEqual(new Set(['normal', 'vip']));
  });
});

describe('customerLooks', () => {
  it('종류마다 겉모습이 달라서 보통 손님과 헷갈리지 않는다', () => {
    const ids = [1, 2, 3, 4, 5, 6, 7, 8];
    const normalLooks = ids.flatMap((id) => customerLooks({ id, kind: 'normal' }));
    expect(new Set(normalLooks).size).toBe(8);
    expect(normalLooks).not.toContain(customerLooks({ id: 1, kind: 'hasty' })[0]);
    expect(normalLooks).not.toContain(customerLooks({ id: 1, kind: 'vip' })[0]);
  });

  it('연달아 온 손님 셋은 단체가 섞여 있어도 모두 다른 사람이다', () => {
    for (const id of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const people = [
        ...customerLooks({ id, kind: 'group' }),
        ...customerLooks({ id: id + 1, kind: 'group' }),
        ...customerLooks({ id: id + 2, kind: 'group' }),
      ];
      expect(new Set(people).size).toBe(6);
    }
  });
});

describe('customerMood', () => {
  it('하트가 두 개 남으면 얼굴을 찡그린다', () => {
    const customer = createCustomer(options);
    expect(customerMood(customer)).toBe('calm');
    expect(customerMood(tickCustomer(customer, 1000))).toBe('upset');
  });
});
