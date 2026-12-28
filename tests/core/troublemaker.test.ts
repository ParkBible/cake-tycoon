import { describe, expect, it } from 'vitest';
import { createCustomer, heartsLeft, tickCustomer } from '../../src/core/customer';
import {
  createScary,
  glareAt,
  isScary,
  isSneaking,
  sneakProgress,
  startGulping,
} from '../../src/core/troublemaker';
import { TROUBLE } from '../../src/data/troublemakers';

const scary = createScary({ id: 1, looks: ['duchil'], hearts: 3 });
const guest = createCustomer({
  id: 2,
  kind: 'normal',
  orders: [],
  wantsTea: false,
  hearts: 3,
  baseMsPerHeart: 1000,
  traits: { patienceScale: 1, cakeCount: 1, tipMultiplier: 1, orderStyle: 'whole-cake' },
  awayLooks: [],
  seatedLooks: [],
});

describe('무서운 손님', () => {
  it('아무것도 시키지 않고, 정해 둔 모습으로 앉아 있다', () => {
    expect(scary.orders).toEqual([]);
    expect(scary.looks).toEqual(['duchil']);
    expect(isScary(scary)).toBe(true);
    expect(isScary(guest)).toBe(false);
  });

  it('째려볼 때마다 기세가 딱 한 칸씩 꺾인다', () => {
    const halfway = tickCustomer(scary, TROUBLE.scaryMsPerHeart / 2);
    expect(heartsLeft(halfway)).toBe(3);
    expect(heartsLeft(glareAt(halfway))).toBe(2);
    expect(glareAt(glareAt(glareAt(scary))).patienceMs).toBe(0);
    expect(glareAt({ ...scary, patienceMs: 0 }).patienceMs).toBe(0);
  });
});

describe('먹튀 손님', () => {
  const gulping = startGulping(guest, 40);

  it('케이크를 다 먹고 나서야 몰래 나가기 시작한다', () => {
    expect(gulping.owed).toBe(40);
    expect(isSneaking(guest)).toBe(false);
    expect(isSneaking(gulping)).toBe(false);
    expect(isSneaking(tickCustomer(gulping, TROUBLE.gulpMs - 1))).toBe(false);
    expect(isSneaking(tickCustomer(gulping, TROUBLE.gulpMs))).toBe(true);
  });

  it('빠져나간 만큼을 0에서 1까지로 알려 준다', () => {
    const after = (ms: number) => sneakProgress(tickCustomer(gulping, TROUBLE.gulpMs + ms));
    expect(sneakProgress(gulping)).toBe(0);
    expect(after(0)).toBe(0);
    expect(after(TROUBLE.sneakMs / 2)).toBeCloseTo(0.5);
    expect(after(TROUBLE.sneakMs)).toBe(1);
  });
});
