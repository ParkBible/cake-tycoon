import { describe, expect, it } from 'vitest';
import { Day, type DayConfig } from '../../src/core/day';
import { createRng } from '../../src/core/rng';
import type { Menu } from '../../src/data/recipes';

// 메뉴가 하나뿐이라 주문은 항상 바닐라 + 생크림 + 체리
const config: DayConfig = {
  menu: { sheets: ['vanilla'], creams: ['fresh'], toppings: ['cherry'], steps: 3 },
  ovenCount: 1,
  plateCount: 2,
  seatCount: 2,
  bakeMs: 1000,
  patienceHearts: 3,
  msPerHeart: 1000,
  firstArrivalMs: 500,
  arrivalIntervalMs: [2000, 2000],
  pricePerStep: 10,
};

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
        return customer ? day.heartsLeft(customer) : 0;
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
      expect(day.drainEvents()).toEqual([{ type: 'served', seat, earned: 30 }]);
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
});
