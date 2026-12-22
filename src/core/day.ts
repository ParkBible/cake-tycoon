import type { CreamId, Menu, SheetId, ToppingId } from '../data/recipes';
import { createCustomer, heartsLeft, tickCustomer, type Customer } from './customer';
import { EMPTY_OVEN, startBaking, tickOven, type Oven } from './oven';
import { countSteps, createOrder, isSameCake, type Cake } from './order';
import { canAddCream, canAddTopping, type Plate } from './plate';
import type { Rng } from './rng';

export interface DayConfig {
  readonly menu: Menu;
  readonly ovenCount: number;
  readonly plateCount: number;
  readonly seatCount: number;
  readonly bakeMs: number;
  readonly patienceHearts: number;
  readonly msPerHeart: number;
  /** 장사를 시작하고 첫 손님이 오기까지 */
  readonly firstArrivalMs: number;
  /** 손님이 앉은 뒤 다음 손님이 오기까지 (최소, 최대) */
  readonly arrivalIntervalMs: readonly [number, number];
  /** 케이크 한 단계(시트·크림·토핑)마다 받는 돈 */
  readonly pricePerStep: number;
}

export type DayEvent =
  | { readonly type: 'baked'; readonly oven: number }
  | { readonly type: 'customer-arrived'; readonly seat: number }
  | { readonly type: 'customer-left'; readonly seat: number }
  | { readonly type: 'served'; readonly seat: number; readonly earned: number }
  | { readonly type: 'rejected'; readonly seat: number };

/**
 * - served: 손님이 받아 갔다
 * - rejected: 주문과 다른 케이크라 손님이 거절했다
 * - nothing: 손님이나 내줄 케이크가 없어서 아무 일도 없었다
 */
export type ServeResult = 'served' | 'rejected' | 'nothing';

/**
 * 하루 장사. 게임 규칙은 모두 여기서 판단하고, 화면은 상태를 읽어서 그리기만 한다.
 * 시간은 update(dtMs)로만 흐른다.
 */
export class Day {
  private ovenSlots: Oven[];
  private plateSlots: Plate[];
  private seatSlots: (Customer | null)[];
  private earnedMoney = 0;
  private servedTotal = 0;
  private lostTotal = 0;
  private arrivalInMs: number;
  private nextCustomerId = 1;
  private pendingEvents: DayEvent[] = [];

  constructor(
    readonly config: DayConfig,
    private readonly rng: Rng,
  ) {
    this.ovenSlots = Array.from({ length: config.ovenCount }, () => EMPTY_OVEN);
    this.plateSlots = Array.from({ length: config.plateCount }, () => null);
    this.seatSlots = Array.from({ length: config.seatCount }, () => null);
    this.arrivalInMs = config.firstArrivalMs;
  }

  get ovens(): readonly Oven[] {
    return this.ovenSlots;
  }

  get plates(): readonly Plate[] {
    return this.plateSlots;
  }

  get seats(): readonly (Customer | null)[] {
    return this.seatSlots;
  }

  get money(): number {
    return this.earnedMoney;
  }

  get servedCount(): number {
    return this.servedTotal;
  }

  /** 기다리다 화나서 떠난 손님 수 */
  get lostCount(): number {
    return this.lostTotal;
  }

  /** 손님의 남은 인내심을 하트 수로 */
  heartsLeft(customer: Customer): number {
    return heartsLeft(customer, this.config.msPerHeart);
  }

  canBake(): boolean {
    return this.ovenSlots.some((oven) => oven.status === 'empty');
  }

  /** 빈 오븐에 시트를 넣는다 */
  bake(sheet: SheetId): boolean {
    const index = this.ovenSlots.findIndex((oven) => oven.status === 'empty');
    if (index === -1) return false;
    this.ovenSlots[index] = startBaking(sheet, this.config.bakeMs);
    return true;
  }

  /** 다 구운 시트를 빈 접시로 옮기고, 옮긴 접시 번호를 돌려준다 */
  takeFromOven(ovenIndex: number): number | null {
    const oven = this.ovenSlots[ovenIndex];
    if (oven?.status !== 'done') return null;
    const plateIndex = this.plateSlots.indexOf(null);
    if (plateIndex === -1) return null;
    this.plateSlots[plateIndex] = { sheet: oven.sheet, cream: null, topping: null };
    this.ovenSlots[ovenIndex] = EMPTY_OVEN;
    return plateIndex;
  }

  canAddCream(plateIndex: number | null): boolean {
    return this.findPlate(canAddCream, plateIndex) !== null;
  }

  /**
   * 크림을 바르고, 바른 접시 번호를 돌려준다.
   * 고른 접시가 없으면 크림을 바를 수 있는 첫 접시에 바른다.
   */
  addCream(cream: CreamId, plateIndex: number | null): number | null {
    const target = this.findPlate(canAddCream, plateIndex);
    if (target === null) return null;
    this.plateSlots[target.index] = { ...target.cake, cream };
    return target.index;
  }

  canAddTopping(plateIndex: number | null): boolean {
    return this.findPlate(canAddTopping, plateIndex) !== null;
  }

  /**
   * 토핑을 올리고, 올린 접시 번호를 돌려준다.
   * 고른 접시가 없으면 토핑을 올릴 수 있는 첫 접시에 올린다.
   */
  addTopping(topping: ToppingId, plateIndex: number | null): number | null {
    const target = this.findPlate(canAddTopping, plateIndex);
    if (target === null) return null;
    this.plateSlots[target.index] = { ...target.cake, topping };
    return target.index;
  }

  /**
   * 손님에게 케이크를 내준다.
   * 고른 접시가 없으면 그 손님 주문과 똑같은 케이크가 있는 접시를 찾아서 내준다.
   */
  serve(seatIndex: number, plateIndex: number | null): ServeResult {
    const customer = this.seatSlots[seatIndex];
    if (!customer) return 'nothing';

    const index =
      plateIndex ??
      this.plateSlots.findIndex((plate) => plate !== null && isSameCake(plate, customer.order));
    const plate = this.plateSlots[index];
    if (!plate) return 'nothing';

    if (!isSameCake(plate, customer.order)) {
      this.pendingEvents.push({ type: 'rejected', seat: seatIndex });
      return 'rejected';
    }

    const earned = countSteps(customer.order) * this.config.pricePerStep;
    this.earnedMoney += earned;
    this.servedTotal += 1;
    this.plateSlots[index] = null;
    this.seatSlots[seatIndex] = null;
    this.pendingEvents.push({ type: 'served', seat: seatIndex, earned });
    return 'served';
  }

  /** 접시를 비운다. 잘못 만든 케이크를 버릴 때 쓴다 */
  trash(plateIndex: number): boolean {
    if (!this.plateSlots[plateIndex]) return false;
    this.plateSlots[plateIndex] = null;
    return true;
  }

  update(dtMs: number): void {
    this.ovenSlots = this.ovenSlots.map((oven, index) => {
      const next = tickOven(oven, dtMs);
      if (oven.status === 'baking' && next.status === 'done') {
        this.pendingEvents.push({ type: 'baked', oven: index });
      }
      return next;
    });

    this.seatSlots = this.seatSlots.map((customer, seat) => {
      if (!customer) return null;
      const next = tickCustomer(customer, dtMs);
      if (next.patienceMs > 0) return next;
      this.lostTotal += 1;
      this.pendingEvents.push({ type: 'customer-left', seat });
      return null;
    });

    this.arrivalInMs = Math.max(0, this.arrivalInMs - dtMs);
    if (this.arrivalInMs === 0) this.seatNextCustomer();
  }

  /** 지난번에 꺼낸 뒤로 생긴 일들. 화면이 효과음·연출을 붙이는 데 쓴다 */
  drainEvents(): DayEvent[] {
    const events = this.pendingEvents;
    this.pendingEvents = [];
    return events;
  }

  private seatNextCustomer(): void {
    const freeSeats = this.seatSlots.flatMap((customer, seat) => (customer ? [] : [seat]));
    // 자리가 없으면 다음 손님은 밖에서 기다렸다가 자리가 나자마자 앉는다
    if (freeSeats.length === 0) return;

    const seat = this.rng.pick(freeSeats);
    const order = createOrder(this.config.menu, this.rng);
    const patienceMs = this.config.patienceHearts * this.config.msPerHeart;
    this.seatSlots[seat] = createCustomer(this.nextCustomerId++, order, patienceMs);
    this.pendingEvents.push({ type: 'customer-arrived', seat });

    const [minMs, maxMs] = this.config.arrivalIntervalMs;
    this.arrivalInMs = this.rng.int(minMs, maxMs);
  }

  private findPlate(
    accepts: (plate: Plate) => plate is Cake,
    preferredIndex: number | null,
  ): { index: number; cake: Cake } | null {
    if (preferredIndex !== null) {
      const plate = this.plateSlots[preferredIndex] ?? null;
      return accepts(plate) ? { index: preferredIndex, cake: plate } : null;
    }
    for (const [index, plate] of this.plateSlots.entries()) {
      if (accepts(plate)) return { index, cake: plate };
    }
    return null;
  }
}
