import { describe, expect, it } from 'vitest';
import {
  createCustomer,
  customerLooks,
  customerMood,
  heartsLeft,
  isWaiting,
  pickCustomerKind,
  receiveCake,
  regainHeart,
  tickCustomer,
  type CustomerOptions,
} from '../../src/core/customer';
import type { Cake } from '../../src/core/order';
import { createRng } from '../../src/core/rng';
import { CUSTOMER_KINDS, type CustomerKind, type CustomerLook } from '../../src/data/customers';
import { ANYTHING } from '../../src/data/recipes';

const cherryCake: Cake = { sheet: 'vanilla', cream: 'fresh', topping: 'cherry' };
const chocoCake: Cake = { ...cherryCake, sheet: 'choco' };

const options: CustomerOptions = {
  id: 1,
  kind: 'normal',
  orders: [cherryCake],
  wantsTea: false,
  hearts: 3,
  baseMsPerHeart: 1000,
  traits: { patienceScale: 1, cakeCount: 1, tipMultiplier: 1, orderStyle: 'whole-cake' },
  awayLooks: [],
  seatedLooks: [],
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

  it('되찾은 하트는 처음보다 많아지지 않는다', () => {
    const waited = tickCustomer(createCustomer(options), 1500);
    expect(regainHeart(waited, options.hearts).patienceMs).toBe(2500);
    expect(regainHeart(regainHeart(waited, options.hearts), options.hearts).patienceMs).toBe(3000);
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

  it('체리만 정한 손님은 체리가 올라간 케이크면 다른 층이 무엇이든 받는다', () => {
    const cherryOnly = { sheet: ANYTHING, cream: ANYTHING, topping: 'cherry' } as const;
    const customer = createCustomer({ ...options, kind: 'easygoing', orders: [cherryOnly] });
    expect(receiveCake(customer, cherryCake)?.orders).toEqual([]);
    expect(receiveCake(customer, chocoCake)?.orders).toEqual([]);
    expect(receiveCake(customer, { ...cherryCake, topping: 'strawberry' })).toBeNull();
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
  const IDS = [1, 2, 3, 4, 5, 6, 7, 8];
  const looksOf = (
    id: number,
    kind: CustomerKind,
    awayLooks: readonly CustomerLook[] = [],
    seatedLooks: readonly CustomerLook[] = [],
  ) => customerLooks({ id, kind, awayLooks, seatedLooks });

  it('종류마다 겉모습이 달라서 보통 손님과 헷갈리지 않는다', () => {
    const normalLooks = IDS.flatMap((id) => looksOf(id, 'normal'));
    expect(new Set(normalLooks).size).toBe(8);
    // 단체는 둘이 함께 와서 알아보므로 보통 손님과 같은 사람들이다
    const specialKinds = CUSTOMER_KINDS.filter((kind) => kind !== 'normal' && kind !== 'group');
    const specialLooks = specialKinds.flatMap((kind) => looksOf(1, kind));
    expect(new Set([...normalLooks, ...specialLooks]).size).toBe(8 + specialKinds.length);
  });

  it('연달아 온 손님 셋은 단체가 섞여 있어도 모두 다른 사람이다', () => {
    for (const id of IDS) {
      const people = [
        ...looksOf(id, 'group'),
        ...looksOf(id + 1, 'group'),
        ...looksOf(id + 2, 'group'),
      ];
      expect(new Set(people).size).toBe(6);
    }
  });

  it('오늘 안 오는 얼굴은 빼고, 연달아 온 손님은 그래도 서로 다르다', () => {
    const away = ['granny', 'student', 'grandpa'] as const;
    const people = IDS.flatMap((id) => looksOf(id, 'normal', away));
    expect(people.some((look) => away.some((other) => other === look))).toBe(false);
    for (const id of IDS) {
      const inRow = [id, id + 1, id + 2].flatMap((next) => looksOf(next, 'normal', away));
      expect(new Set(inRow).size).toBe(3);
    }
  });

  it('빼고 나면 올 사람이 없는 종류는 그대로 온다', () => {
    expect(looksOf(1, 'easygoing', ['relaxed'])).toEqual(['relaxed']);
  });

  it('앉아 있는 얼굴은 피하고, 피할 얼굴이 모자라도 오늘 안 오기로 한 얼굴은 오지 않는다', () => {
    const away = ['granny', 'student', 'grandpa', 'relaxed'] as const;
    for (const id of IDS) {
      const [seated] = looksOf(id, 'normal', away);
      if (!seated) throw new Error('손님의 얼굴이 없다');
      expect(looksOf(id, 'normal', away, [seated])).not.toContain(seated);
      const group = looksOf(id, 'group', away, ['bob', 'short', 'curly']);
      expect(group.some((look) => away.some((other) => other === look))).toBe(false);
    }
  });
});

describe('isWaiting', () => {
  it('케이크나 냉차 가운데 하나라도 못 받았으면 기다린다', () => {
    const customer = createCustomer(options);
    expect(isWaiting(customer)).toBe(true);
    expect(isWaiting({ ...customer, orders: [], wantsTea: true })).toBe(true);
    expect(isWaiting({ ...customer, orders: [] })).toBe(false);
  });
});

describe('customerMood', () => {
  it('하트가 두 개 남으면 얼굴을 찡그린다', () => {
    const customer = createCustomer(options);
    expect(customerMood(customer, false)).toBe('calm');
    expect(customerMood(tickCustomer(customer, 1000), false)).toBe('upset');
  });

  it('무서운 손님이 있으면 하트가 남았어도 겁먹지만, 다 먹은 손님은 태연하다', () => {
    const customer = createCustomer(options);
    expect(customerMood(customer, true)).toBe('upset');
    expect(customerMood({ ...customer, orders: [] }, true)).toBe('calm');
  });
});
