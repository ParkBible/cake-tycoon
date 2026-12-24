import { Day, type DayConfig, type DayResult } from '../../src/core/day';
import type { Customer } from '../../src/core/customer';
import { canBecome, fitsOrder, isWholeCake, type Cake, type Order } from '../../src/core/order';
import { createRng } from '../../src/core/rng';
import { ANYTHING, type Menu } from '../../src/data/recipes';

/**
 * 하루를 혼자 끝까지 하는 자동 플레이어. 목표 금액이 실제로 닿을 수 있는지 볼 때 쓴다.
 * 사람처럼 한 번에 하나만 누르고, 누를 때마다 actionMs만큼 쉰다. 실수는 하지 않는다.
 */
const TICK_MS = 50;

/** 내줘야 하는 케이크 하나. 단체 손님은 일감이 둘이다 */
interface Task {
  readonly customer: Customer;
  readonly order: Order;
  readonly seat: number;
  /** 이 케이크 몫으로 정한 접시. 아직 없으면 null */
  readonly plate: number | null;
  /** 접시에 있거나 굽는 중이라 시트를 새로 안 구워도 되는지 */
  readonly isBaked: boolean;
}

const byUrgency = (a: Task, b: Task): number => a.customer.patienceMs - b.customer.patienceMs;

/** 무엇이든 좋다는 주문을 뒤로 보낸다. 정해진 케이크를 시킨 손님이 쓸 것을 먼저 가져가지 않게 하려는 것 */
const pickyFirst = (a: Task, b: Task): number =>
  Number(isWholeCake(b.order)) - Number(isWholeCake(a.order));

/** 접시나 굽는 시트를 하나씩 맡기고 급한 순서로 늘어놓는다. 많이 만들어진 케이크를 먼저 쓴다 */
function planTasks(day: Day): Task[] {
  const taken = new Set<number>();
  const inOven = day.ovens.flatMap((oven) => ('sheet' in oven ? [oven.sheet] : []));
  return day.seats
    .flatMap((customer, seat) =>
      customer
        ? customer.orders.map((order) => ({ customer, order, seat, plate: null, isBaked: false }))
        : [],
    )
    .sort(byUrgency)
    .sort(pickyFirst)
    .map((task) => {
      const { order } = task;
      const candidates = day.plates.flatMap((plate, index) =>
        plate && !taken.has(index) && canBecome(plate, order) ? [{ plate, index }] : [],
      );
      const best =
        candidates.find(({ plate }) => fitsOrder(plate, order)) ??
        candidates.find(({ plate }) => plate.cream !== null) ??
        candidates[0];
      if (best) {
        taken.add(best.index);
        return { ...task, plate: best.index, isBaked: true };
      }
      const baking = inOven.findIndex((sheet) => [sheet, ANYTHING].includes(order.sheet));
      if (baking !== -1) inOven.splice(baking, 1);
      return { ...task, isBaked: baking !== -1 };
    })
    .sort(byUrgency);
}

/** 무엇이든 좋다는 층은 인기 재료로 정한다. 손님이 떠나도 다른 손님에게 줄 수 있다 */
function decideCake({ sheet, cream, topping }: Order, menu: Menu): Cake {
  const { sheets, creams, toppings, popular } = menu;
  return {
    sheet: sheet === ANYTHING ? (popular?.sheet ?? sheets[0] ?? 'vanilla') : sheet,
    cream: cream === ANYTHING ? (popular?.cream ?? creams[0] ?? null) : cream,
    topping: topping === ANYTHING ? (popular?.topping ?? toppings[0] ?? null) : topping,
  };
}

/** 먹튀 손님을 잡고 무서운 손님을 쫓아낸다. 같은 자리를 연달아 누르는 것은 한 번으로 친다 */
function dealWithTrouble(day: Day): boolean {
  return day.seats.some((_, seat) => {
    if (day.catchRunner(seat)) return true;
    if (!day.glare(seat)) return false;
    while (day.glare(seat));
    return true;
  });
}

/** 잔을 이만큼 채우고 멈춘다. 넘치기까지 틈을 조금 남긴다 */
const TEA_STOP_LEVEL = 0.85;

/** 잔이 곧 차서, 다른 일을 하나 하고 오면 넘칠 때. 그때는 손을 놓고 잔만 지켜본다 */
function isWatchingGlass({ glass, config }: Day, actionMs: number): boolean {
  if (glass.status !== 'pouring' || !config.tea) return false;
  const leftMs = (TEA_STOP_LEVEL - glass.level) * config.tea.pourMs;
  return leftMs > 0 && leftMs < actionMs;
}

/** 냉차를 따르고 멈추고 내준다. 할 일이 없으면 false */
function pourTea(day: Day): boolean {
  const { glass } = day;
  if (glass.status === 'pouring') {
    if (glass.level < TEA_STOP_LEVEL) return false;
    day.pressGlass();
    return true;
  }
  const seat = day.seats.findIndex((customer) => customer?.wantsTea);
  if (seat === -1) return false;
  if (glass.status === 'ready') return day.serve(seat, null) !== 'nothing';
  day.pressGlass();
  return true;
}

/** 지금 할 수 있는 가장 급한 일을 하나 한다. 할 일이 없으면 false */
function act(day: Day): boolean {
  const tasks = planTasks(day);

  for (const { order, seat, plate } of tasks) {
    if (plate === null) continue;
    const cake = day.plates[plate];
    if (!cake) continue;
    if (fitsOrder(cake, order)) return day.serve(seat, plate) === 'served';
    const { cream, topping } = decideCake(order, day.config.menu);
    if (cake.cream === null && cream !== null) return day.addCream(cream, plate) !== null;
    if (topping !== null) return day.addTopping(topping, plate) !== null;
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

  const mostUrgent = tasks.find(({ isBaked }) => !isBaked);
  if (!mostUrgent || !day.canBake()) return false;
  return day.bake(decideCake(mostUrgent.order, day.config.menu).sheet);
}

export interface PlayStyle {
  /** 말썽꾼이 와도 못 본 척하는지 */
  readonly ignoresTrouble?: boolean;
}

export function autoPlayDay(
  config: DayConfig,
  seed: number,
  actionMs: number,
  { ignoresTrouble = false }: PlayStyle = {},
): DayResult {
  const day = new Day(config, createRng(seed));
  let restMs = 0;
  while (day.phase !== 'closed') {
    day.update(TICK_MS);
    restMs -= TICK_MS;
    if (restMs > 0 || isWatchingGlass(day, actionMs)) continue;
    if ((!ignoresTrouble && dealWithTrouble(day)) || pourTea(day) || act(day)) restMs = actionMs;
  }
  return day.result();
}
