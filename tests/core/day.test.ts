import { describe, expect, it } from 'vitest';
import { Day, parseDayResult, type DayConfig, type NeighborVisit } from '../../src/core/day';
import { heartsLeft } from '../../src/core/customer';
import type { FavorGoal } from '../../src/core/favor';
import { createRng, type Rng } from '../../src/core/rng';
import type { TeaService } from '../../src/core/tea';
import type { CustomerTraits } from '../../src/data/customers';
import { CLOSING_SOON_MS } from '../../src/data/days';
import { ANYTHING, type CreamId, type Menu, type ToppingId } from '../../src/data/recipes';
import { TROUBLE } from '../../src/data/troublemakers';

const PLAIN: CustomerTraits = {
  patienceScale: 1,
  cakeCount: 1,
  tipMultiplier: 1,
  orderStyle: 'whole-cake',
};

// 메뉴가 하나뿐이라 주문은 항상 바닐라 + 생크림 + 체리.
// 하루는 끝나지 않고, 시트는 타지 않고, 팁·콤보는 0이라서 돈은 기본 가격만 들어온다.
// 시간·타기·팁·콤보·특수 손님은 그 규칙을 보는 테스트에서만 켠다.
const config: DayConfig = {
  menu: { sheets: ['vanilla'], creams: ['fresh'], toppings: ['cherry'], steps: 3 },
  durationMs: 999_999,
  ovenCount: 1,
  plateCount: 2,
  seatCount: 2,
  bakeMs: 1000,
  burnMs: null,
  burnWarningMs: null,
  patienceHearts: 3,
  msPerHeart: 1000,
  customerMix: { normal: 1 },
  customerTraits: {
    normal: PLAIN,
    easygoing: { ...PLAIN, orderStyle: 'one-ingredient' },
    hasty: { ...PLAIN, patienceScale: 0.5 },
    group: { ...PLAIN, cakeCount: 2 },
    vip: { ...PLAIN, tipMultiplier: 3 },
  },
  firstArrivalMs: 500,
  arrivalIntervalMs: [2000, 2000],
  rushHours: [],
  pricePerStep: 10,
  tipPerHeart: 0,
  comboStep: 0,
  maxComboMultiplier: 1,
  goals: [30, 60, 90],
  favor: null,
  freshIngredients: [],
  visits: [],
  neighbors: [],
  awayLooks: [],
  tea: null,
};

/** 언제나 첫 번째 것을 고른다. 누가 무엇을 시키는지까지 정해 놓고 볼 때 쓴다 */
const ALWAYS_FIRST: Rng = {
  next: () => 0,
  int: (min) => min,
  pick: ([first]) => {
    if (first === undefined) throw new Error('빈 목록에서는 고를 수 없다');
    return first;
  },
};

/** 재료 하나만 정하는 손님이 차례로 이 층들을 정한다. 나머지는 언제나 첫 번째 것 */
function keepingLayers(layers: readonly string[]): Rng {
  const remaining = [...layers];
  return {
    ...ALWAYS_FIRST,
    pick: (items) => {
      const layer = items.some((item) => item === 'sheet') ? remaining.shift() : undefined;
      return items.find((item) => item === layer) ?? ALWAYS_FIRST.pick(items);
    },
  };
}

function openDay(overrides: Partial<DayConfig> = {}): Day {
  return new Day({ ...config, ...overrides }, createRng(1));
}

function occupiedSeat(day: Day): number {
  const seat = day.seats.findIndex((customer) => customer !== null);
  if (seat === -1) throw new Error('앉아 있는 손님이 없다');
  return seat;
}

/** 시트를 구워서 접시로 옮기고, 옮긴 접시 번호를 돌려준다 */
function bakeOntoPlate(day: Day): number {
  day.bake('vanilla');
  day.update(config.bakeMs);
  const plate = day.takeFromOven(0);
  if (plate === null) throw new Error('접시로 옮기지 못했다');
  return plate;
}

/** 주문대로(바닐라 + 생크림 + 체리) 만들고, 만든 접시 번호를 돌려준다 */
function makeCake(day: Day): number {
  const plate = bakeOntoPlate(day);
  day.addCream('fresh', plate);
  day.addTopping('cherry', plate);
  return plate;
}

function serveFirstCustomer(day: Day): void {
  const plate = makeCake(day);
  day.serve(occupiedSeat(day), plate);
}

describe('Day', () => {
  describe('손님', () => {
    it('첫 손님은 정해진 시간이 지나야 앉는다', () => {
      const day = openDay();
      day.update(499);
      expect(day.seats.every((customer) => customer === null)).toBe(true);

      day.update(1);
      expect(day.seats.filter((customer) => customer !== null)).toHaveLength(1);
      expect(day.drainEvents()).toEqual([{ type: 'customer-arrived', seat: occupiedSeat(day) }]);
    });

    it('인내심이 다 떨어지면 화나서 떠나고 놓친 손님으로 센다', () => {
      const day = openDay({ arrivalIntervalMs: [99999, 99999] });
      day.update(500);
      const seat = occupiedSeat(day);
      day.drainEvents();

      day.update(2999);
      expect(day.seats[seat]).not.toBeNull();

      day.update(1);
      expect(day.seats[seat]).toBeNull();
      expect(day.lostCount).toBe(1);
      expect(day.drainEvents()).toEqual([{ type: 'customer-left', seat }]);
    });

    it('남은 인내심을 하트 수로 알려 준다', () => {
      const day = openDay({ arrivalIntervalMs: [99999, 99999] });
      day.update(500);
      const seat = occupiedSeat(day);
      const hearts = () => {
        const customer = day.seats[seat];
        return customer ? heartsLeft(customer) : 0;
      };

      expect(hearts()).toBe(3);
      day.update(1000);
      expect(hearts()).toBe(2);
    });

    it('자리가 다 차 있으면 다음 손님은 자리가 나자마자 앉는다', () => {
      const day = openDay({ seatCount: 1, patienceHearts: 100 });
      day.update(500);
      day.update(5000);
      expect(day.seats[0]?.id).toBe(1);

      const plate = bakeOntoPlate(day);
      day.addCream('fresh', plate);
      day.addTopping('cherry', plate);
      expect(day.serve(0, plate)).toBe('served');

      day.update(1);
      expect(day.seats[0]?.id).toBe(2);
    });

    it('같은 시드면 손님이 같은 자리에 같은 주문으로 온다', () => {
      const menu: Menu = {
        ...config.menu,
        sheets: ['vanilla', 'choco'],
        creams: ['fresh', 'choco'],
        toppings: ['cherry'],
      };
      const run = () => {
        const day = new Day({ ...config, menu }, createRng(99));
        day.update(500);
        return day.seats;
      };
      expect(run()).toEqual(run());
    });
  });

  describe('특수 손님', () => {
    it('급한 손님은 인내심이 두 배 빨리 준다', () => {
      const day = openDay({ customerMix: { hasty: 1 }, arrivalIntervalMs: [99999, 99999] });
      day.update(500);
      const seat = occupiedSeat(day);
      expect(day.seats[seat]?.kind).toBe('hasty');

      day.update(1499);
      expect(day.seats[seat]).not.toBeNull();
      day.update(1);
      expect(day.seats[seat]).toBeNull();
    });

    it('단체 손님은 케이크마다 돈을 내고, 두 개를 다 받아야 일어난다', () => {
      const day = openDay({
        customerMix: { group: 1 },
        patienceHearts: 100,
        arrivalIntervalMs: [99999, 99999],
      });
      day.update(500);
      const seat = occupiedSeat(day);

      serveFirstCustomer(day);
      expect(day.seats[seat]?.orders).toHaveLength(1);
      expect(day.money).toBe(30);
      expect(day.servedCount).toBe(0);

      serveFirstCustomer(day);
      expect(day.seats[seat]).toBeNull();
      expect(day.money).toBe(60);
      expect(day.servedCount).toBe(1);
      // 콤보는 손님이 아니라 내준 케이크로 센다
      expect(day.comboStreak).toBe(2);
    });

    it('단체 손님이 하나만 받고 떠나면 놓친 손님이지만 받은 돈은 남는다', () => {
      const day = openDay({ customerMix: { group: 1 }, arrivalIntervalMs: [99999, 99999] });
      day.update(500);
      serveFirstCustomer(day);
      day.update(3000);
      expect(day.money).toBe(30);
      expect(day.servedCount).toBe(0);
      expect(day.lostCount).toBe(1);
    });

    it('VIP는 팁을 세 배로 준다', () => {
      const earned = (customerMix: DayConfig['customerMix']) => {
        const day = openDay({ customerMix, tipPerHeart: 2 });
        day.update(500);
        serveFirstCustomer(day);
        return day.money;
      };
      // 굽는 1초 동안 하트 1개가 줄어 2개 남음 → 팁 4
      expect(earned({ normal: 1 })).toBe(34);
      expect(earned({ vip: 1 })).toBe(42);
    });
  });

  describe('마감 임박', () => {
    it('남은 시간이 정해진 만큼 줄면 시작해서, 남은 손님까지 받고 문을 닫으면 끝난다', () => {
      const day = openDay({ durationMs: CLOSING_SOON_MS + 1000, patienceHearts: 1000 });
      day.update(999);
      expect(day.isClosingSoon).toBe(false);

      day.update(1);
      expect(day.isClosingSoon).toBe(true);

      day.fastForwardToClosing();
      day.update(1);
      expect(day.phase).toBe('closing');
      expect(day.isClosingSoon).toBe(true);

      serveFirstCustomer(day);
      day.update(1);
      expect(day.phase).toBe('closed');
      expect(day.isClosingSoon).toBe(false);
    });
  });

  describe('러시아워', () => {
    const rushHour = {
      startMs: 3000,
      durationMs: 1000,
      arrivalIntervalMs: [100, 100],
      customerMix: { vip: 1 },
      restMs: 3000,
    } as const;
    // 손님은 0.5초, 2.5초에 앉고, 러시아워가 아니면 다음은 4.5초다
    const rushDay = {
      rushHours: [rushHour],
      durationMs: 20_000,
      seatCount: 5,
      patienceHearts: 100,
    } as const;

    it('시작하면 한 번 알리고, 정해 둔 간격을 기다리지 않고 바로 몰려온다', () => {
      const day = openDay(rushDay);
      day.update(500);
      day.update(2000);
      day.update(499);
      expect(day.isRushHour).toBe(false);
      expect(day.seats.filter(Boolean)).toHaveLength(2);
      day.drainEvents();

      day.update(1);
      expect(day.isRushHour).toBe(true);
      expect(day.drainEvents()[0]).toEqual({ type: 'rush-started' });
      expect(day.seats.filter(Boolean)).toHaveLength(3);

      day.update(100);
      expect(day.seats.filter(Boolean)).toHaveLength(4);
      expect(day.drainEvents()).not.toContainEqual({ type: 'rush-started' });
    });

    it('시작한 뒤에 오는 손님은 러시아워 비율로 고른다', () => {
      const day = openDay(rushDay);
      const kinds = () => day.seats.flatMap((customer) => (customer ? [customer.kind] : []));
      day.update(500);
      day.update(2499);
      expect(kinds()).toEqual(['normal', 'normal']);

      day.update(1);
      expect(kinds().filter((kind) => kind === 'vip')).toHaveLength(1);
    });

    it('끝나면 한 번 알리고, 한동안 새 손님이 오지 않는다', () => {
      const day = openDay({ ...rushDay, seatCount: 20 });
      day.update(500);
      day.update(2499);
      day.update(1);
      day.update(999);
      expect(day.isRushHour).toBe(true);
      day.drainEvents();

      day.update(1);
      expect(day.isRushHour).toBe(false);
      expect(day.drainEvents()).toEqual([{ type: 'rush-ended' }]);
      day.update(2999);
      expect(day.drainEvents()).toEqual([]);
      day.update(1);
      expect(day.drainEvents().map(({ type }) => type)).toEqual(['customer-arrived']);
    });

    it('하루에 여러 번 몰려올 수 있다', () => {
      const second = { ...rushHour, startMs: 9000 };
      const day = openDay({ ...rushDay, rushHours: [rushHour, second] });
      const startedAtSec = [];
      for (let sec = 1; sec <= 12; sec++) {
        day.update(1000);
        if (day.drainEvents().some(({ type }) => type === 'rush-started')) startedAtSec.push(sec);
      }
      expect(startedAtSec).toEqual([3, 9]);
    });

    it('러시아워인 채로 문 닫을 시간이 되면 마감과 함께 끝난다', () => {
      const day = openDay({ ...rushDay, durationMs: 4000 });
      day.update(500);
      day.update(2500);
      expect(day.isRushHour).toBe(true);
      day.drainEvents();
      day.update(1000);
      expect(day.phase).toBe('closing');
      expect(day.isRushHour).toBe(false);
      expect(day.drainEvents()).toEqual([{ type: 'closing' }]);
    });
  });

  describe('케이크 만들기', () => {
    it('굽고, 크림을 바르고, 토핑을 올려서 주문대로 내주면 돈을 받는다', () => {
      const day = openDay();
      day.update(500);
      const seat = occupiedSeat(day);

      const plate = bakeOntoPlate(day);
      expect(day.addCream('fresh', plate)).toBe(plate);
      expect(day.addTopping('cherry', plate)).toBe(plate);
      day.drainEvents();

      expect(day.serve(seat, plate)).toBe('served');
      expect(day.money).toBe(30);
      expect(day.servedCount).toBe(1);
      expect(day.seats[seat]).toBeNull();
      expect(day.plates[plate]).toBeNull();
      const cake = { sheet: 'vanilla', cream: 'fresh', topping: 'cherry' };
      const served = { type: 'served', seat, plate, cake, earned: 30, streak: 1 };
      expect(day.drainEvents()).toEqual([served]);
    });

    it('빈 오븐이 없으면 시트를 더 넣지 못한다', () => {
      const day = openDay();
      expect(day.bake('vanilla')).toBe(true);
      expect(day.canBake()).toBe(false);
      expect(day.bake('vanilla')).toBe(false);
    });

    it('덜 구운 시트는 꺼낼 수 없다', () => {
      const day = openDay();
      day.bake('vanilla');
      day.update(999);
      expect(day.takeFromOven(0)).toBeNull();
      day.update(1);
      expect(day.drainEvents()).toContainEqual({ type: 'baked', oven: 0 });
      expect(day.takeFromOven(0)).toBe(0);
    });

    it('빈 접시가 없으면 다 구운 시트를 오븐에 둔 채로 기다린다', () => {
      const day = openDay({ plateCount: 1 });
      bakeOntoPlate(day);
      day.bake('vanilla');
      day.update(config.bakeMs);

      expect(day.takeFromOven(0)).toBeNull();
      expect(day.ovens[0]?.status).toBe('done');
    });

    it('고른 접시가 없으면 크림을 바를 수 있는 첫 접시에 바른다', () => {
      const day = openDay();
      const first = bakeOntoPlate(day);
      day.addCream('fresh', first);
      const second = bakeOntoPlate(day);

      expect(day.addCream('fresh', null)).toBe(second);
    });

    it('고른 접시에 바를 수 없으면 다른 접시에도 바르지 않는다', () => {
      const day = openDay();
      const first = bakeOntoPlate(day);
      day.addCream('fresh', first);
      bakeOntoPlate(day);

      expect(day.canAddCream(first)).toBe(false);
      expect(day.addCream('fresh', first)).toBeNull();
    });

    it('크림까지 바른 접시가 있어야 토핑을 올릴 수 있다고 알려 준다', () => {
      const day = openDay();
      const plate = bakeOntoPlate(day);
      expect(day.canAddTopping(null)).toBe(false);
      expect(day.canAddTopping(plate)).toBe(false);

      day.addCream('fresh', plate);
      expect(day.canAddTopping(null)).toBe(true);
      expect(day.canAddTopping(plate)).toBe(true);
    });

    it('크림을 바르기 전에는 토핑을 올릴 수 없다', () => {
      const day = openDay();
      const plate = bakeOntoPlate(day);
      expect(day.addTopping('cherry', plate)).toBeNull();
      expect(day.addTopping('cherry', null)).toBeNull();
    });

    it('버리면 접시가 빈다', () => {
      const day = openDay();
      const plate = bakeOntoPlate(day);
      expect(day.trash(plate)).toBe(true);
      expect(day.plates[plate]).toBeNull();
      expect(day.trash(plate)).toBe(false);
    });
  });

  describe('내주기', () => {
    it('주문과 다른 케이크는 손님이 거절하고 아무것도 바뀌지 않는다', () => {
      const day = openDay();
      day.update(500);
      const seat = occupiedSeat(day);
      const plate = bakeOntoPlate(day);
      day.addCream('fresh', plate);
      day.drainEvents();

      expect(day.serve(seat, plate)).toBe('rejected');
      expect(day.money).toBe(0);
      expect(day.seats[seat]).not.toBeNull();
      expect(day.plates[plate]).toEqual({ sheet: 'vanilla', cream: 'fresh', topping: null });
      expect(day.drainEvents()).toEqual([{ type: 'rejected', seat }]);
    });

    it('고른 접시가 없으면 주문과 똑같은 케이크가 있는 접시를 찾아서 내준다', () => {
      const day = openDay();
      day.update(500);
      const seat = occupiedSeat(day);
      bakeOntoPlate(day);
      const second = bakeOntoPlate(day);
      day.addCream('fresh', second);
      day.addTopping('cherry', second);

      expect(day.serve(seat, null)).toBe('served');
      expect(day.plates[second]).toBeNull();
      expect(day.plates[0]).not.toBeNull();
      expect(day.drainEvents()).toContainEqual(
        expect.objectContaining({ type: 'served', plate: second }),
      );
    });

    describe('고른 접시 없이 재료 하나만 정한 손님을 누르면', () => {
      const ORDERED_SEAT = 0;
      const EASYGOING_SEAT = 1;

      /** 생크림 케이크를 시킨 손님이 먼저 앉고, 시트만 정한 손님이 옆에 앉은 가게 */
      function openWithBoth(): Day {
        const day = new Day(
          {
            ...config,
            menu: { ...config.menu, creams: ['fresh', 'choco'] },
            patienceHearts: 100,
            rushHours: [
              {
                startMs: config.firstArrivalMs + 1,
                durationMs: 99_999,
                arrivalIntervalMs: [99_999, 99_999],
                customerMix: { easygoing: 1 },
                restMs: 0,
              },
            ],
          },
          ALWAYS_FIRST,
        );
        day.update(config.firstArrivalMs);
        day.update(1);
        expect(day.seats[ORDERED_SEAT]?.orders).toEqual([
          { sheet: 'vanilla', cream: 'fresh', topping: 'cherry' },
        ]);
        expect(day.seats[EASYGOING_SEAT]?.orders).toEqual([
          { sheet: 'vanilla', cream: ANYTHING, topping: ANYTHING },
        ]);
        return day;
      }

      function makeCake(day: Day, cream: CreamId, topping: ToppingId = 'cherry'): number {
        const plate = bakeOntoPlate(day);
        day.addCream(cream, plate);
        day.addTopping(topping, plate);
        return plate;
      }

      it('다른 손님이 시킨 케이크는 두고 남는 케이크를 내준다', () => {
        const day = openWithBoth();
        const ordered = makeCake(day, 'fresh');
        const spare = makeCake(day, 'choco');

        expect(day.serve(EASYGOING_SEAT, null)).toBe('served');
        expect(day.plates[spare]).toBeNull();
        expect(day.plates[ordered]).not.toBeNull();
      });

      it('다른 털털한 손님이 정한 재료가 든 케이크도 남겨 둔다', () => {
        const day = new Day(
          {
            ...config,
            menu: { ...config.menu, toppings: ['cherry', 'strawberry'] },
            patienceHearts: 100,
            customerMix: { easygoing: 1 },
          },
          keepingLayers(['sheet', 'topping']),
        );
        day.update(config.firstArrivalMs);
        day.update(config.arrivalIntervalMs[0]);
        expect(day.seats.map((customer) => customer?.orders[0])).toEqual([
          { sheet: 'vanilla', cream: ANYTHING, topping: ANYTHING },
          { sheet: ANYTHING, cream: ANYTHING, topping: 'cherry' },
        ]);

        const withCherry = makeCake(day, 'fresh', 'cherry');
        const withStrawberry = makeCake(day, 'fresh', 'strawberry');
        expect(day.serve(0, null)).toBe('served');
        expect(day.plates[withStrawberry]).toBeNull();
        expect(day.serve(1, null)).toBe('served');
        expect(day.plates[withCherry]).toBeNull();
      });

      it('다른 손님이 시킨 케이크뿐이면 그것이라도 내준다', () => {
        const day = openWithBoth();
        const ordered = makeCake(day, 'fresh');

        expect(day.serve(EASYGOING_SEAT, null)).toBe('served');
        expect(day.plates[ordered]).toBeNull();
      });

      it('토핑까지 다 올리지 않은 케이크는 내주지 않는다', () => {
        const day = openWithBoth();
        day.addCream('choco', bakeOntoPlate(day));
        expect(day.serve(EASYGOING_SEAT, null)).toBe('nothing');
      });
    });

    it('맞는 케이크가 없고 고른 접시도 없으면 아무 일도 없다', () => {
      const day = openDay();
      day.update(500);
      bakeOntoPlate(day);
      expect(day.serve(occupiedSeat(day), null)).toBe('nothing');
      expect(day.drainEvents()).not.toContainEqual(expect.objectContaining({ type: 'rejected' }));
    });

    it('빈 자리에는 내줄 수 없다', () => {
      const day = openDay();
      const plate = bakeOntoPlate(day);
      expect(day.serve(0, plate)).toBe('nothing');
    });
  });

  describe('하루 시간', () => {
    it('시간이 다 되면 새 손님을 받지 않고 남은 손님만 받는다', () => {
      const day = openDay({ durationMs: 1000, seatCount: 1, patienceHearts: 100 });
      day.update(500);
      day.update(500);
      expect(day.phase).toBe('closing');
      expect(day.remainingMs).toBe(0);
      expect(day.drainEvents()).toContainEqual({ type: 'closing' });

      serveFirstCustomer(day);
      day.update(5000);

      expect(day.phase).toBe('closed');
      expect(day.servedCount).toBe(1);
      expect(day.seats[0]).toBeNull();
      expect(day.drainEvents()).toContainEqual({ type: 'closed' });
    });

    it('마감 때 손님이 없으면 바로 문을 닫는다', () => {
      const day = openDay({ durationMs: 400 });
      day.update(400);
      expect(day.phase).toBe('closed');
    });

    it('남은 손님이 화나서 떠나도 마지막 손님이 끝나면 문을 닫는다', () => {
      const day = openDay({ durationMs: 1000, arrivalIntervalMs: [99999, 99999] });
      day.update(500);
      day.update(500);
      expect(day.phase).toBe('closing');
      day.update(3000);
      expect(day.phase).toBe('closed');
      expect(day.lostCount).toBe(1);
    });

    it('문을 닫은 뒤에는 시간이 흘러도 아무것도 바뀌지 않는다', () => {
      const day = openDay({ durationMs: 400 });
      day.bake('vanilla');
      day.update(400);
      day.drainEvents();
      day.update(99999);
      expect(day.ovens[0]?.status).toBe('baking');
      expect(day.drainEvents()).toEqual([]);
    });

    it('마감까지 빨리 감아도 손님과 오븐은 그대로 두고 마감만 시작한다', () => {
      const day = openDay({ patienceHearts: 100 });
      day.update(500);
      day.bake('vanilla');
      const seat = occupiedSeat(day);

      day.fastForwardToClosing();
      day.update(1);
      expect(day.phase).toBe('closing');
      expect(day.seats[seat]).not.toBeNull();
      expect(day.ovens[0]?.status).toBe('baking');
    });

    it('정산 결과는 모양을 확인한 뒤에만 받아들인다', () => {
      const day = openDay();
      expect(parseDayResult(day.result())).toEqual(day.result());
      expect(parseDayResult({})).toBeNull();
      expect(parseDayResult(null)).toBeNull();
      expect(parseDayResult({ ...day.result(), stars: 5 })).toBeNull();
      expect(parseDayResult({ ...day.result(), goals: [1, 2] })).toBeNull();
      expect(parseDayResult({ ...day.result(), favor: { isDone: true } })).toBeNull();
    });

    it('목표 금액에 따라 별을 매긴다', () => {
      const day = openDay({ durationMs: 999_999 });
      day.update(500);
      expect(day.result()).toMatchObject({ money: 0, stars: 0 });

      serveFirstCustomer(day);
      expect(day.result()).toEqual({
        money: 30,
        servedCount: 1,
        lostCount: 0,
        goals: [30, 60, 90],
        stars: 1,
        favor: null,
      });
    });
  });

  describe('오늘의 부탁', () => {
    it('해내는 순간 번 돈에 보상이 더해지고, 한 번만 받는다', () => {
      const favor = { goal: { kind: 'combo', count: 1 }, reward: 50 } as const;
      const day = openDay({ favor, patienceHearts: 100 });
      day.update(500);
      serveFirstCustomer(day);
      expect(day.money).toBe(30 + 50);
      expect(day.drainEvents()).toContainEqual({ type: 'favor-done', reward: 50 });

      day.update(config.arrivalIntervalMs[1]);
      serveFirstCustomer(day);
      expect(day.money).toBe(60 + 50);
      expect(day.drainEvents()).not.toContainEqual({ type: 'favor-done', reward: 50 });
      expect(day.result().favor).toEqual({ isDone: true, reward: 50 });
    });

    it('끝까지 지키는 부탁은 문을 닫을 때 받고, 정산하기 전에 더해진다', () => {
      const favor = { goal: { kind: 'no-loss' }, reward: 50 } as const;
      const day = openDay({ favor, durationMs: 400 });
      day.update(400);
      expect(day.drainEvents().slice(-2)).toEqual([
        { type: 'favor-done', reward: 50 },
        { type: 'closed' },
      ]);
      expect(day.result()).toMatchObject({ money: 50, stars: 1 });
    });

    it('손님을 놓치면 그 자리에서 실패를 알리고 돈은 그대로다', () => {
      const favor = { goal: { kind: 'no-loss' }, reward: 50 } as const;
      const day = openDay({ favor });
      day.update(500);
      day.update(3000);
      expect(day.lostCount).toBe(1);
      expect(day.favorProgress.status).toBe('failed');
      expect(day.drainEvents()).toContainEqual({ type: 'favor-failed' });
      expect(day.result()).toMatchObject({ money: 0, favor: { isDone: false, reward: 50 } });
    });

    it('시트를 태우면 태우지 말라는 부탁은 바로 실패한다', () => {
      const day = openDay({ favor: { goal: { kind: 'no-burn' }, reward: 50 }, burnMs: 500 });
      day.bake('vanilla');
      day.update(config.bakeMs + 500);
      expect(day.favorProgress.status).toBe('failed');
    });

    it('거절당하거나 손님을 놓치면 콤보 부탁도 바로 0으로 돌아간다', () => {
      const favor = { goal: { kind: 'combo', count: 9 }, reward: 50 } as const;
      const openWithCombo = () => {
        const day = openDay({ favor, seatCount: 1 });
        day.update(500);
        serveFirstCustomer(day);
        day.update(config.arrivalIntervalMs[1]);
        expect(day.favorProgress.count).toBe(1);
        return day;
      };

      const rejected = openWithCombo();
      expect(rejected.serve(0, bakeOntoPlate(rejected))).toBe('rejected');
      expect(rejected.favorProgress.count).toBe(0);

      const lost = openWithCombo();
      lost.update(3000);
      expect(lost.lostCount).toBe(1);
      expect(lost.favorProgress.count).toBe(0);
    });

    it('러시아워에 내준 것과 주문을 다 받은 손님을 가려서 알린다', () => {
      const rush = {
        startMs: 0,
        durationMs: 99_999,
        arrivalIntervalMs: [2000, 2000],
        customerMix: { group: 1 },
        restMs: 0,
      } as const;
      const served = (goal: FavorGoal) => {
        const day = openDay({ favor: { goal, reward: 0 }, rushHours: [rush], patienceHearts: 100 });
        day.update(500);
        serveFirstCustomer(day);
        return day.favorProgress.count;
      };
      expect(served({ kind: 'rush', count: 9 })).toBe(1);
      expect(served({ kind: 'guest', guest: 'group', count: 9 })).toBe(0);
    });
  });

  describe('좋은 재료', () => {
    const bonus = 7;

    it('그 재료가 든 케이크를 내줄 때마다 더 받는다', () => {
      const cherry = { kind: 'topping', id: 'cherry' } as const;
      const day = openDay({ freshIngredients: [{ ingredient: cherry, bonus }] });
      day.update(500);
      serveFirstCustomer(day);
      expect(day.money).toBe(30 + bonus);
      expect(day.drainEvents()).toContainEqual(expect.objectContaining({ earned: 30 + bonus }));
    });

    it('든 재료가 여럿이면 모두 더한다', () => {
      const cherry = { kind: 'topping', id: 'cherry' } as const;
      const vanilla = { kind: 'sheet', id: 'vanilla' } as const;
      const freshIngredients = [
        { ingredient: cherry, bonus },
        { ingredient: cherry, bonus: 2 },
        { ingredient: vanilla, bonus: 1 },
      ];
      const day = openDay({ freshIngredients });
      day.update(500);
      serveFirstCustomer(day);
      expect(day.money).toBe(30 + bonus + 2 + 1);
    });

    it('들어 있지 않으면 평소 값만 받는다', () => {
      const choco = { kind: 'cream', id: 'choco' } as const;
      const day = openDay({ freshIngredients: [{ ingredient: choco, bonus }] });
      day.update(500);
      serveFirstCustomer(day);
      expect(day.money).toBe(30);
    });
  });

  describe('타는 시트', () => {
    it('다 구운 시트를 너무 오래 두면 타고, 탄 시트는 접시로 옮길 수 없다', () => {
      const day = openDay({ burnMs: 500 });
      day.bake('vanilla');
      day.update(config.bakeMs + 500);
      expect(day.ovens[0]?.status).toBe('burnt');
      expect(day.drainEvents()).toContainEqual({ type: 'burnt', oven: 0 });
      expect(day.takeFromOven(0)).toBeNull();
    });

    it('탄 시트를 버리면 오븐이 빈다', () => {
      const day = openDay({ burnMs: 500 });
      day.bake('vanilla');
      day.update(config.bakeMs + 500);
      expect(day.canBake()).toBe(false);

      expect(day.clearBurnt(0)).toBe(true);
      expect(day.canBake()).toBe(true);
      expect(day.clearBurnt(0)).toBe(false);
    });

    it('타이머 경고를 샀으면 타기 직전에만 알려 준다', () => {
      const day = openDay({ burnMs: 500, burnWarningMs: 200 });
      day.bake('vanilla');
      day.update(config.bakeMs + 299);
      expect(day.isAboutToBurn(0)).toBe(false);
      day.update(1);
      expect(day.isAboutToBurn(0)).toBe(true);
      day.update(200);
      expect(day.isAboutToBurn(0)).toBe(false);
      expect(day.isAboutToBurn(99)).toBe(false);
    });
  });

  describe('팁과 콤보', () => {
    const scoring = { tipPerHeart: 2, comboStep: 0.5, maxComboMultiplier: 2 };

    it('남은 하트만큼 팁을 받고, 연속으로 내줄수록 팁이 커진다', () => {
      // 자리가 하나라 다음 손님은 앞 손님이 받아 간 뒤에 앉는다
      const day = openDay({
        ...scoring,
        seatCount: 1,
        patienceHearts: 100,
        arrivalIntervalMs: [10, 10],
      });
      day.update(500);
      serveFirstCustomer(day);
      // 굽는 1초 동안 하트 1개가 줄어 99개 남음 → 팁 198, 기본 30
      expect(day.money).toBe(228);
      expect(day.comboStreak).toBe(1);
      expect(day.comboMultiplier).toBe(1.5);

      day.update(10);
      day.drainEvents();
      serveFirstCustomer(day);
      const served = day.drainEvents().find((event) => event.type === 'served');
      // 하트 99개 남음 → 팁 198 × 1.5 = 297, 기본 30
      expect(served).toMatchObject({ earned: 327 });
    });

    it('손님이 거절하면 콤보가 끊긴다', () => {
      const day = openDay({ ...scoring, patienceHearts: 100, arrivalIntervalMs: [10, 10] });
      day.update(500);
      serveFirstCustomer(day);
      day.update(10);

      const plate = bakeOntoPlate(day);
      day.serve(occupiedSeat(day), plate);
      expect(day.comboStreak).toBe(0);
    });

    it('손님이 화나서 떠나면 콤보가 끊긴다', () => {
      const day = openDay({ ...scoring, arrivalIntervalMs: [10, 10], seatCount: 1 });
      day.update(500);
      serveFirstCustomer(day);
      expect(day.comboStreak).toBe(1);

      day.update(10);
      day.update(3000);
      expect(day.lostCount).toBe(1);
      expect(day.comboStreak).toBe(0);
    });
  });

  describe('이웃', () => {
    const neighbor = {
      name: '덕배',
      words: { seated: '저 왔어요', served: '맛있어요', left: '다음에 올게요' },
    };
    const visit: NeighborVisit = {
      atMs: 0,
      neighbor,
      look: 'relaxed',
      order: null,
      patienceScale: 1,
      tipMultiplier: 1,
    };
    /** 첫 손님을 보내고, 두 번째로 이웃이 막 앉았다 */
    const openWithNeighbor = (overrides: Partial<DayConfig> = {}) => {
      const day = openDay({ seatCount: 1, neighbors: [visit], ...overrides });
      day.update(500);
      serveFirstCustomer(day);
      day.drainEvents();
      day.update(2000);
      return day;
    };
    const spoke = (moment: string) => ({ type: 'neighbor-spoke', seat: 0, moment, neighbor });

    it('앉을 때와 다 받았을 때 한마디씩 한다', () => {
      const day = openWithNeighbor();
      expect(day.drainEvents()).toEqual([{ type: 'customer-arrived', seat: 0 }, spoke('seated')]);
      serveFirstCustomer(day);
      expect(day.drainEvents().slice(-2)).toEqual([
        expect.objectContaining({ type: 'served', seat: 0 }),
        spoke('served'),
      ]);
    });

    it('못 받고 떠날 때는 떠나는 말을 한다', () => {
      const day = openWithNeighbor({ arrivalIntervalMs: [2000, 2000] });
      day.drainEvents();
      day.update(3000);
      expect(day.drainEvents().slice(0, 2)).toEqual([
        { type: 'customer-left', seat: 0 },
        spoke('left'),
      ]);
    });

    it('모르는 손님은 아무 말도 안 한다', () => {
      const day = openWithNeighbor({ neighbors: [] });
      serveFirstCustomer(day);
      expect(day.drainEvents().some(({ type }) => type === 'neighbor-spoke')).toBe(false);
    });
  });

  describe('냉차', () => {
    const tea: TeaService = {
      price: 12,
      pourMs: 1000,
      readyLevel: 0.7,
      thirstyShare: 1,
      teaOnlyShare: 0,
    };
    /** 첫 손님을 보내고, 냉차를 찾는 두 번째 손님이 앉았다 */
    const openWithThirsty = (overrides: Partial<DayConfig> = {}) => {
      const day = openDay({ seatCount: 1, patienceHearts: 100, tea, ...overrides });
      day.update(500);
      serveFirstCustomer(day);
      day.update(2000);
      day.drainEvents();
      return day;
    };
    const pour = (day: Day, ms: number) => {
      day.pressGlass();
      day.update(ms);
      day.pressGlass();
    };

    it('알맞게 따라서 내주면 케이크와 따로 값을 받고 콤보도 이어진다', () => {
      const day = openWithThirsty();
      const before = day.money;
      expect(day.seats[0]).toMatchObject({ wantsTea: true });
      pour(day, 800);
      expect(day.drainEvents()).toContainEqual({ type: 'tea-enough' });
      expect(day.serve(0, null)).toBe('tea-served');
      expect(day.money).toBe(before + tea.price);
      expect(day.drainEvents()).toEqual([
        { type: 'tea-served', seat: 0, earned: tea.price, streak: 2 },
      ]);
      expect(day.glass.status).toBe('empty');
      // 케이크가 남아서 아직 앉아 있다
      expect(day.seats[0]).toMatchObject({ wantsTea: false });
      expect(day.servedCount).toBe(1);
      expect(day.serve(0, makeCake(day))).toBe('served');
      expect(day.seats[0]).toBeNull();
      expect(day.servedCount).toBe(2);
    });

    it('콤보를 잇는 부탁은 냉차를 내줘도 이어진다', () => {
      const favor = { goal: { kind: 'combo', count: 3 }, reward: 20 } as const;
      const day = openWithThirsty({ favor });
      pour(day, 800);
      day.serve(0, null);
      expect(day.favorProgress).toEqual({ count: 2, status: 'ongoing' });
      day.serve(0, makeCake(day));
      expect(day.favorProgress).toEqual({ count: 3, status: 'done' });
    });

    it('냉차만 시킨 손님은 냉차를 받으면 바로 일어난다', () => {
      const day = openWithThirsty({ tea: { ...tea, teaOnlyShare: 1 } });
      pour(day, 800);
      expect(day.serve(0, null)).toBe('tea-served');
      expect(day.seats[0]).toBeNull();
      expect(day.servedCount).toBe(2);
    });

    it('안 맞는 케이크를 고른 채로 눌러도 냉차가 다 됐으면 냉차를 준다', () => {
      const day = openWithThirsty();
      const plate = bakeOntoPlate(day);
      pour(day, 800);
      expect(day.serve(0, plate)).toBe('tea-served');
      expect(day.plates[plate]).not.toBeNull();
    });

    it('냉차만 시킨 손님에게 케이크를 내밀어도 콤보가 끊기지 않는다', () => {
      const day = openWithThirsty({ tea: { ...tea, teaOnlyShare: 1 } });
      expect(day.serve(0, bakeOntoPlate(day))).toBe('nothing');
      expect(day.comboStreak).toBe(1);
    });

    it('덜 찬 냉차는 내줄 수 없다', () => {
      const day = openWithThirsty({ tea: { ...tea, teaOnlyShare: 1 } });
      pour(day, 300);
      expect(day.glass.status).toBe('short');
      expect(day.serve(0, null)).toBe('nothing');
    });

    it('넘치면 한 번 알리고, 콤보는 그대로다', () => {
      const day = openWithThirsty();
      day.pressGlass();
      day.update(1000);
      day.update(1000);
      const spills = day.drainEvents().filter(({ type }) => type === 'tea-spilled');
      expect(spills).toHaveLength(1);
      expect(day.comboStreak).toBe(1);
      expect(day.pressGlass()).toBe(true);
      expect(day.glass.status).toBe('empty');
    });

    it('냉차를 안 파는 날에는 잔을 눌러도 아무 일이 없다', () => {
      const day = openDay();
      expect(day.pressGlass()).toBe(false);
      day.update(100);
      expect(day.glass.status).toBe('empty');
    });
  });

  describe('무서운 손님', () => {
    const MS_PER_HEART = 10_000;
    /** 첫 손님이 앉고 500ms 뒤에 무서운 손님이 온다 */
    const openWithScary = () => {
      const day = openDay({
        arrivalIntervalMs: [99999, 99999],
        msPerHeart: MS_PER_HEART,
        visits: [{ kind: 'scary', look: 'duchil', atMs: 1000 }],
      });
      day.update(500);
      const guest = occupiedSeat(day);
      day.drainEvents();
      day.update(500);
      return { day, guest, scary: 1 - guest };
    };
    const patienceAt = (day: Day, seat: number) => day.seats[seat]?.patienceMs ?? 0;

    it('정해진 때에 와서 아무것도 시키지 않고 앉는다', () => {
      const { day, scary } = openWithScary();
      expect(day.drainEvents()).toEqual([{ type: 'scary-arrived', seat: scary }]);
      expect(day.seats[scary]).toMatchObject({ kind: 'scary', looks: ['duchil'], orders: [] });
      expect(day.isScared).toBe(true);
    });

    it('앉아 있는 동안 다른 손님의 인내심이 더 빨리 준다', () => {
      const { day, guest } = openWithScary();
      const before = patienceAt(day, guest);
      day.update(1000);
      expect(before - patienceAt(day, guest)).toBe(1000 * TROUBLE.scaredDrainScale);
    });

    it('째려봐서 기세를 다 꺾으면 달아나고, 다른 손님은 하트를 하나 되찾는다', () => {
      const { day, guest, scary } = openWithScary();
      day.update(MS_PER_HEART);
      const before = patienceAt(day, guest);
      const hearts = heartsLeft(day.seats[scary] ?? raise());
      day.drainEvents();
      for (let i = 1; i < hearts; i++) {
        expect(day.glare(scary)).toBe(true);
        expect(day.drainEvents()).toEqual([{ type: 'glared', seat: scary }]);
      }
      expect(day.glare(scary)).toBe(true);
      expect(day.drainEvents()).toEqual([{ type: 'shooed', seat: scary }]);
      expect(day.seats[scary]).toBeNull();
      expect(day.isScared).toBe(false);
      expect(patienceAt(day, guest)).toBe(before + MS_PER_HEART);
      expect(day.glare(scary)).toBe(false);
    });

    it('쫓아낸 자리에는 밖에서 기다리던 손님이 있어도 바로 앉지 않는다', () => {
      const day = openDay({
        seatCount: 1,
        firstArrivalMs: 200,
        visits: [{ kind: 'scary', look: 'duchil', atMs: 100 }],
      });
      day.update(100);
      day.update(100);
      while (day.glare(0));
      day.update(TROUBLE.reliefMs - 1);
      expect(day.seats[0]).toBeNull();
      day.update(1);
      expect(day.seats[0]?.kind).toBe('normal');
    });

    it('쫓아내자마자 다음 말썽꾼이 그 자리에 앉지도 않는다', () => {
      const day = openDay({
        seatCount: 1,
        firstArrivalMs: 99_999,
        visits: [
          { kind: 'scary', look: 'duchil', atMs: 100 },
          { kind: 'runner', look: 'chan', atMs: 200 },
        ],
      });
      day.update(100);
      day.update(100);
      while (day.glare(0));
      day.update(TROUBLE.reliefMs - 1);
      expect(day.seats[0]).toBeNull();
      day.update(1);
      expect(day.seats[0]?.kind).toBe('runner');
    });

    it('쫓아낸 때 러시아워가 시작돼도 잠깐은 아무도 안 앉는다', () => {
      const day = openDay({
        seatCount: 1,
        firstArrivalMs: 99_999,
        visits: [{ kind: 'scary', look: 'duchil', atMs: 100 }],
        rushHours: [
          {
            startMs: 200,
            durationMs: 5000,
            arrivalIntervalMs: [99_999, 99_999],
            customerMix: { normal: 1 },
            restMs: 0,
          },
        ],
      });
      day.update(100);
      while (day.glare(0));
      day.update(TROUBLE.reliefMs - 1);
      expect(day.isRushHour).toBe(true);
      expect(day.seats[0]).toBeNull();
      day.update(1);
      expect(day.seats[0]?.kind).toBe('normal');
    });

    it('쫓아내도 다 먹고 나가려는 먹튀 손님은 시간을 벌지 못한다', () => {
      const day = openDay({
        firstArrivalMs: 99_999,
        visits: [
          { kind: 'runner', look: 'chan', atMs: 100 },
          { kind: 'scary', look: 'duchil', atMs: 200 },
        ],
      });
      day.update(100);
      const runner = occupiedSeat(day);
      makeCake(day);
      expect(day.serve(runner, null)).toBe('served');
      day.update(100);
      const before = patienceAt(day, runner);
      while (day.glare(1 - runner));
      expect(patienceAt(day, runner)).toBe(before);
    });

    it('되찾은 하트는 처음 왔을 때보다 많아지지 않는다', () => {
      const { day, guest, scary } = openWithScary();
      while (day.glare(scary));
      expect(patienceAt(day, guest)).toBe(config.patienceHearts * MS_PER_HEART);
    });

    it('내버려 두면 제풀에 나가고, 놓친 손님으로 세거나 콤보를 끊지 않는다', () => {
      const { day, guest } = openWithScary();
      day.drainEvents();
      makeCake(day);
      expect(day.serve(guest, null)).toBe('served');
      day.update(config.patienceHearts * TROUBLE.scaryMsPerHeart);
      const types = day.drainEvents().map(({ type }) => type);
      expect(types).toContain('scary-left');
      expect(day.lostCount).toBe(0);
      expect(day.comboStreak).toBe(1);
    });

    it('케이크를 내밀어도 받지 않고 거절도 하지 않는다', () => {
      const { day, scary } = openWithScary();
      const plate = bakeOntoPlate(day);
      expect(day.serve(scary, plate)).toBe('nothing');
      expect(day.plates[plate]).not.toBeNull();
    });

    it('보통 손님은 째려볼 수 없다', () => {
      const { day, guest } = openWithScary();
      expect(day.glare(guest)).toBe(false);
    });

    it('자리가 다 찼으면 날 때까지 기다렸다가 앉고, 문을 닫을 때가 되면 안 온다', () => {
      const visits = [{ kind: 'scary', look: 'duchil', atMs: 600 }] as const;
      const full = openDay({ seatCount: 1, arrivalIntervalMs: [99999, 99999], visits });
      full.update(500);
      full.update(200);
      expect(full.isScared).toBe(false);
      serveFirstCustomer(full);
      full.update(10);
      expect(full.isScared).toBe(true);

      const closing = openDay({ durationMs: 550, visits });
      closing.update(549);
      closing.update(100);
      expect(closing.isScared).toBe(false);
    });
  });

  describe('먹튀 손님', () => {
    /** 하나뿐인 자리에 먹튀 손님이 앉아 케이크를 받았다 */
    const openWithRunner = (overrides: Partial<DayConfig> = {}) => {
      const day = openDay({
        seatCount: 1,
        firstArrivalMs: 99_999,
        patienceHearts: 100,
        visits: [{ kind: 'runner', look: 'chan', atMs: 100 }],
        ...overrides,
      });
      day.update(100);
      expect(day.drainEvents()).toEqual([{ type: 'customer-arrived', seat: 0 }]);
      serveFirstCustomer(day);
      return day;
    };

    it('케이크를 받고 돈을 안 낸다. 콤보는 이어진다', () => {
      const day = openWithRunner();
      const served = day.drainEvents().find(({ type }) => type === 'served');
      expect(served).toMatchObject({ earned: null, streak: 1 });
      expect(day.money).toBe(0);
      expect(day.comboStreak).toBe(1);
    });

    it('다 먹고 나갈 때 잡으면 두 배를 받는다', () => {
      const day = openWithRunner();
      expect(day.catchRunner(0)).toBe(false);
      day.drainEvents();
      day.update(TROUBLE.gulpMs);
      expect(day.drainEvents()).toEqual([{ type: 'sneaking', seat: 0 }]);

      expect(day.catchRunner(0)).toBe(true);
      // 기본 가격 30의 두 배
      expect(day.money).toBe(30 * TROUBLE.caughtPayScale);
      expect(day.drainEvents()).toEqual([{ type: 'caught', seat: 0, earned: day.money }]);
      expect(day.seats[0]).toBeNull();
      expect(day.catchRunner(0)).toBe(false);
    });

    it('잡은 자리에도 새 손님이 바로 앉지 않는다', () => {
      const day = openWithRunner({ firstArrivalMs: 200 });
      day.update(TROUBLE.gulpMs);
      expect(day.catchRunner(0)).toBe(true);
      day.update(TROUBLE.reliefMs - 1);
      expect(day.seats[0]).toBeNull();
      day.update(1);
      expect(day.seats[0]?.kind).toBe('normal');
    });

    it('못 잡으면 한 푼도 못 받지만, 콤보가 끊기거나 놓친 손님으로 세지는 않는다', () => {
      const day = openWithRunner();
      day.update(TROUBLE.gulpMs);
      day.drainEvents();
      day.update(TROUBLE.sneakMs);
      expect(day.drainEvents()).toEqual([{ type: 'escaped', seat: 0 }]);
      expect(day.money).toBe(0);
      expect(day.lostCount).toBe(0);
      expect(day.comboStreak).toBe(1);
    });

    it('먹는 동안 다른 케이크를 내밀어도 콤보가 끊기지 않는다', () => {
      const day = openWithRunner();
      const plate = bakeOntoPlate(day);
      expect(day.serve(0, plate)).toBe('nothing');
      expect(day.comboStreak).toBe(1);
    });

    it('나가는 동안에는 문을 닫지 않고 기다린다', () => {
      const day = openWithRunner();
      day.fastForwardToClosing();
      day.update(10);
      expect(day.phase).toBe('closing');
      day.update(TROUBLE.gulpMs + TROUBLE.sneakMs);
      expect(day.phase).toBe('closed');
    });
  });
});

function raise(): never {
  throw new Error('손님이 없다');
}
