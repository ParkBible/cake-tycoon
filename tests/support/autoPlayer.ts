import { Day, type DayConfig, type DayResult } from '../../src/core/day';
import type { Customer } from '../../src/core/customer';
import { isSameCake, type Cake } from '../../src/core/order';
import { createRng } from '../../src/core/rng';

/**
 * 하루를 혼자 끝까지 하는 자동 플레이어. 목표 금액이 실제로 닿을 수 있는지 볼 때 쓴다.
 * 사람처럼 한 번에 하나만 누르고, 누를 때마다 actionMs만큼 쉰다. 실수는 하지 않는다.
 */
const TICK_MS = 50;

/** 내줘야 하는 케이크 하나. 단체 손님은 일감이 둘이다 */
interface Task {
  readonly customer: Customer;
  readonly order: Cake;
  readonly seat: number;
  /** 이 케이크 몫으로 정한 접시. 아직 없으면 null */
  readonly plate: number | null;
}

/** 만드는 중인 케이크를 이어서 만들면 주문이 되는지 */
function canBecome(cake: Cake, order: Cake): boolean {
  return (
    cake.sheet === order.sheet &&
    (cake.cream === null || cake.cream === order.cream) &&
    (cake.topping === null || cake.topping === order.topping)
  );
}

/** 급한 손님부터 접시를 하나씩 맡긴다. 많이 만들어진 케이크를 먼저 쓴다 */
function assignPlates(day: Day): Task[] {
  const taken = new Set<number>();
  return day.seats
    .flatMap((customer, seat) => (customer ? [{ customer, seat }] : []))
    .sort((a, b) => a.customer.patienceMs - b.customer.patienceMs)
    .flatMap(({ customer, seat }) => customer.orders.map((order) => ({ customer, order, seat })))
    .map(({ customer, order, seat }) => {
      const candidates = day.plates.flatMap((plate, index) =>
        plate && !taken.has(index) && canBecome(plate, order) ? [{ plate, index }] : [],
      );
      const best =
        candidates.find(({ plate }) => isSameCake(plate, order)) ??
        candidates.find(({ plate }) => plate.cream !== null) ??
        candidates[0];
      if (best) taken.add(best.index);
      return { customer, order, seat, plate: best?.index ?? null };
    });
}

/** 지금 할 수 있는 가장 급한 일을 하나 한다. 할 일이 없으면 false */
function act(day: Day): boolean {
  const tasks = assignPlates(day);

  for (const { order, seat, plate } of tasks) {
    if (plate === null) continue;
    const cake = day.plates[plate];
    if (!cake) continue;
    if (isSameCake(cake, order)) return day.serve(seat, plate) === 'served';
    if (cake.cream === null && order.cream !== null) {
      return day.addCream(order.cream, plate) !== null;
    }
    if (order.topping !== null) {
      return day.addTopping(order.topping, plate) !== null;
    }
  }

  for (const index of day.ovens.keys()) {
    if (day.clearBurnt(index)) return true;
    if (day.takeFromOven(index) !== null) return true;
  }

  // 손님이 떠나서 쓸 곳이 없어진 케이크가 접시를 다 차지하면 하나 버린다
  const isStuck =
    day.plates.every((plate) => plate !== null) && day.ovens.some((oven) => oven.status === 'done');
  if (isStuck) {
    const usedPlates = new Set(tasks.map(({ plate }) => plate));
    const unused = day.plates.findIndex((_, index) => !usedPlates.has(index));
    if (unused !== -1) return day.trash(unused);
  }

  // 굽고 있는 시트로 채워질 손님을 빼고, 남은 손님 중 가장 급한 주문의 시트를 굽는다
  const inOven = day.ovens.flatMap((oven) => ('sheet' in oven ? [oven.sheet] : []));
  for (const { order, plate } of tasks) {
    if (plate !== null) continue;
    const reserved = inOven.indexOf(order.sheet);
    if (reserved !== -1) {
      inOven.splice(reserved, 1);
      continue;
    }
    if (day.canBake()) return day.bake(order.sheet);
  }
  return false;
}

export function autoPlayDay(config: DayConfig, seed: number, actionMs: number): DayResult {
  const day = new Day(config, createRng(seed));
  let restMs = 0;
  while (day.phase !== 'closed') {
    day.update(TICK_MS);
    restMs -= TICK_MS;
    if (restMs <= 0 && act(day)) restMs = actionMs;
  }
  return day.result();
}
