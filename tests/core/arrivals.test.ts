import { describe, expect, it } from 'vitest';
import { Arrivals } from '../../src/core/arrivals';
import type { DayConfig, NeighborVisit } from '../../src/core/day';
import { dayConfigFor } from '../../src/core/economy';
import { createRng } from '../../src/core/rng';
import type { CustomerLook } from '../../src/data/customers';
import { DAYS } from '../../src/data/days';
import { TEA_SERVICE } from '../../src/data/tea';
import { TROUBLE } from '../../src/data/troublemakers';
import { NO_UPGRADES } from '../../src/data/upgrades';

const [FIRST_DAY] = DAYS;
if (!FIRST_DAY) throw new Error('1일차가 없다');
const config: DayConfig = {
  ...dayConfigFor(FIRST_DAY, NO_UPGRADES),
  firstArrivalMs: 500,
  arrivalIntervalMs: [2000, 2000],
};
const ALWAYS_TEA = { ...TEA_SERVICE, thirstyShare: 1, teaOnlyShare: 1 };
const open = (overrides: Partial<DayConfig> = {}) =>
  new Arrivals({ ...config, ...overrides }, createRng(1));

describe('Arrivals', () => {
  it('때가 되면 문밖에 와 있고, 들어오면 다음 손님까지 다시 센다', () => {
    const arrivals = open();
    arrivals.update(499);
    expect(arrivals.isSomeoneWaiting).toBe(false);
    arrivals.update(1);
    expect(arrivals.isSomeoneWaiting).toBe(true);
    expect(arrivals.enter(null)).toMatchObject({ id: 1, kind: 'normal' });
    expect(arrivals.isSomeoneWaiting).toBe(false);
    arrivals.update(2000);
    expect(arrivals.enter(null).id).toBe(2);
  });

  it('말썽꾼과 보통 손님이 함께 기다리면 말썽꾼이 먼저 들어온다', () => {
    const arrivals = open({ visits: [{ kind: 'runner', look: 'chan', atMs: 400 }] });
    arrivals.update(500);
    expect(arrivals.enter(null)).toMatchObject({ kind: 'runner', looks: ['chan'] });
    expect(arrivals.enter(null).kind).toBe('normal');
  });

  it('말썽꾼을 막은 뒤에는 기다리던 사람도 잠깐 못 들어온다', () => {
    const arrivals = open();
    arrivals.update(500);
    arrivals.relieve();
    arrivals.update(TROUBLE.reliefMs - 1);
    expect(arrivals.isSomeoneWaiting).toBe(false);
    arrivals.update(1);
    expect(arrivals.isSomeoneWaiting).toBe(true);
  });

  it('러시아워에는 바로 오고, 끝나면 정해 둔 만큼 쉰다', () => {
    const arrivals = open();
    arrivals.hurry();
    expect(arrivals.isSomeoneWaiting).toBe(true);
    arrivals.rest(3000);
    arrivals.update(2999);
    expect(arrivals.isSomeoneWaiting).toBe(false);
    arrivals.update(1);
    expect(arrivals.isSomeoneWaiting).toBe(true);
  });

  describe('냉차를 파는 날', () => {
    const comeIn = (overrides: Partial<DayConfig>, count: number) => {
      const arrivals = open({ tea: ALWAYS_TEA, ...overrides });
      return Array.from({ length: count }, () => arrivals.enter(null));
    };

    it('첫 손님은 케이크만 시키고, 그다음부터 냉차를 찾는다', () => {
      const [first, second] = comeIn({}, 2);
      expect(first).toMatchObject({ wantsTea: false });
      expect(first?.orders).toHaveLength(1);
      expect(second).toMatchObject({ wantsTea: true, orders: [] });
    });

    it('케이크를 여러 개 시키는 단체 손님은 냉차까지 시키지 않는다', () => {
      const guests = comeIn({ customerMix: { group: 1 } }, 3);
      expect(guests.every(({ wantsTea, orders }) => !wantsTea && orders.length === 2)).toBe(true);
    });

    it('먹튀 손님은 케이크만 시킨다', () => {
      const arrivals = open({
        tea: ALWAYS_TEA,
        visits: [{ kind: 'runner', look: 'chan', atMs: 1000 }],
      });
      arrivals.enter(null);
      arrivals.update(1000);
      expect(arrivals.enter(null)).toMatchObject({ kind: 'runner', wantsTea: false });
    });

    it('냉차를 안 파는 날에는 아무도 찾지 않는다', () => {
      expect(comeIn({ tea: null }, 20).some(({ wantsTea }) => wantsTea)).toBe(false);
    });
  });

  describe('이웃이 오는 날', () => {
    const WORDS = { seated: '안녕하세요', served: '맛있어요', left: '다음에 올게요' };
    const FRIEND: NeighborVisit = {
      atMs: 1000,
      neighbor: { name: '덕배', words: WORDS },
      look: 'relaxed',
      order: { sheet: 'vanilla', cream: 'fresh', topping: null },
      patienceScale: 1.5,
      tipMultiplier: 2,
    };
    const STRANGER = { neighbor: null };
    const comeInAt = (arrivals: Arrivals, dtMs: number) => {
      arrivals.update(dtMs);
      return arrivals.enter(null);
    };

    it('올 때가 되면 다음에 오는 보통 손님 한 명을 대신해 한 번만 온다', () => {
      const arrivals = open({ neighbors: [FRIEND] });
      expect(comeInAt(arrivals, 500)).toMatchObject(STRANGER);
      expect(comeInAt(arrivals, 499)).toMatchObject(STRANGER);
      expect(comeInAt(arrivals, 1)).toMatchObject({
        kind: 'normal',
        looks: ['relaxed'],
        orders: [FRIEND.order],
        neighbor: FRIEND.neighbor,
      });
      expect(comeInAt(arrivals, 5000)).toMatchObject(STRANGER);
    });

    it('새미가 짚어 주는 첫 손님 자리에는 끼어들지 않는다', () => {
      const arrivals = open({ neighbors: [{ ...FRIEND, atMs: 0 }] });
      expect(comeInAt(arrivals, 500)).toMatchObject(STRANGER);
      expect(arrivals.enter(null).neighbor).toBe(FRIEND.neighbor);
    });

    it('특별한 손님과 말썽꾼이 올 차례는 뺏지 않고 다음 보통 손님을 기다린다', () => {
      const special = open({ neighbors: [FRIEND], customerMix: { vip: 1 } });
      expect([500, 1000, 5000].map((ms) => comeInAt(special, ms).neighbor)).toEqual([
        null,
        null,
        null,
      ]);
      const visited = open({
        neighbors: [FRIEND],
        visits: [{ kind: 'scary', look: 'duchil', atMs: 1000 }],
      });
      visited.enter(null);
      expect(comeInAt(visited, 1000)).toMatchObject({ kind: 'scary', neighbor: null });
      expect(visited.enter(null).neighbor).toBe(FRIEND.neighbor);
    });

    it('둘이 함께 기다리면 적어 둔 차례로 하나씩 들어온다', () => {
      const second = { ...FRIEND, neighbor: { name: '할아버지', words: WORDS } };
      const arrivals = open({ neighbors: [FRIEND, second] });
      comeInAt(arrivals, 1000);
      expect(arrivals.enter(null).neighbor?.name).toBe('덕배');
      expect(arrivals.enter(null).neighbor?.name).toBe('할아버지');
    });

    it('더 오래 기다리고 팁을 더 주고, 냉차는 시키지 않는다', () => {
      const arrivals = open({ neighbors: [FRIEND], tea: ALWAYS_TEA });
      const stranger = comeInAt(arrivals, 1000);
      const friend = arrivals.enter(null);
      expect(friend.patienceMs).toBe(stranger.patienceMs * FRIEND.patienceScale);
      expect(friend.tipMultiplier).toBe(stranger.tipMultiplier * FRIEND.tipMultiplier);
      expect(friend).toMatchObject({ wantsTea: false, orders: [FRIEND.order] });
    });

    it('늘 시키는 것이 없으면 그날의 보통 손님처럼 시킨다', () => {
      const arrivals = open({ neighbors: [{ ...FRIEND, order: null }] });
      comeInAt(arrivals, 1000);
      const [order] = arrivals.enter(null).orders;
      expect(FIRST_DAY.menu.sheets).toContain(order?.sheet);
      expect(FIRST_DAY.menu.creams).toContain(order?.cream);
    });
  });

  it('오늘 안 오기로 한 얼굴은 모르는 손님으로도 오지 않는다', () => {
    const arrivals = open({ awayLooks: ['relaxed', 'bun', 'messy'] });
    const looks = Array.from({ length: 30 }, () => arrivals.enter(null).looks).flat();
    expect(looks).not.toContain('relaxed');
    expect(looks).not.toContain('bun');
    expect(looks).not.toContain('messy');
  });

  it('안 오는 얼굴이 있어 남은 얼굴이 적은 날에는, 지금 앉아 있는 얼굴도 피한다', () => {
    const arrivals = open({ awayLooks: ['relaxed', 'granny', 'student', 'grandpa'] });
    let seated: readonly CustomerLook[] = [];
    for (let i = 0; i < 30; i++) {
      const { looks } = arrivals.enter(null, seated);
      expect(seated).not.toEqual(expect.arrayContaining([...looks]));
      seated = [...seated.slice(-1), ...looks];
    }
  });

  it('빠진 얼굴이 없는 날에는 누가 앉아 있든 번호대로 온다', () => {
    const looksWith = (seated: readonly CustomerLook[]) => {
      const arrivals = open({});
      return Array.from({ length: 20 }, () => arrivals.enter(null, seated).looks);
    };
    expect(looksWith(['relaxed', 'bun'])).toEqual(looksWith([]));
  });
});
