import type { CustomerKind, CustomerLook, CustomerMix, CustomerTraits } from '../data/customers';
import { CLOSING_SOON_MS } from '../data/days';
import type { CreamId, Ingredient, Menu, SheetId, ToppingId } from '../data/recipes';
import { TROUBLE, type Visit } from '../data/troublemakers';
import { Arrivals } from './arrivals';
import {
  heartsLeft,
  isWaiting,
  receiveCake,
  regainHeart,
  tickCustomer,
  type Customer,
  type Neighbor,
  type NeighborMoment,
} from './customer';
import {
  NEW_FAVOR,
  advanceFavor,
  isFavorResult,
  type Favor,
  type FavorNews,
  type FavorProgress,
  type FavorResult,
} from './favor';
import { EMPTY_OVEN, isAboutToBurn, startBaking, tickOven, type Oven } from './oven';
import { countSteps, hasIngredient, type Cake } from './order';
import { canAddCream, canAddTopping, type Plate } from './plate';
import type { Rng } from './rng';
import { isCount, isRecord } from './validate';
import {
  comboMultiplier,
  earningFor,
  isStarGoals,
  isStars,
  starsFor,
  type ScoringRules,
  type StarGoals,
  type Stars,
} from './scoring';
import {
  EMPTY_GLASS,
  glassNews,
  pressGlass,
  tickGlass,
  type Glass,
  type GlassNews,
  type TeaService,
} from './tea';
import { glareAt, isScary, isSneaking, startGulping } from './troublemaker';

type ArrivalInterval = readonly [min: number, max: number];

/**
 * 하루 중 손님이 몰려오는 때.
 * 자리는 그대로라 간격만 줄이면 바쁜 가게는 달라지는 게 없다. 그래서 오는 손님 종류도 바꿀 수 있다
 */
export interface RushHour {
  /** 문을 열고 이만큼 지나면 시작한다 */
  readonly startMs: number;
  readonly durationMs: number;
  readonly arrivalIntervalMs: ArrivalInterval;
  readonly customerMix: CustomerMix;
  /** 끝난 뒤 적어도 이만큼은 새 손님이 안 온다. 숨을 돌리고 시트를 구워 둘 시간 */
  readonly restMs: number;
}

/** 아침에 얻어 왔거나 잘 손질한 재료. 이 재료가 든 케이크는 bonus만큼 더 비싸게 팔린다 */
export interface FreshIngredient {
  readonly ingredient: Ingredient;
  readonly bonus: number;
}

/** 정해 둔 때가 지나면 보통 손님 한 명을 대신해 찾아오는 이웃. 손님 수는 늘지 않는다 */
export interface NeighborVisit {
  readonly atMs: number;
  readonly neighbor: Neighbor;
  readonly look: CustomerLook;
  /** 늘 시키는 케이크. null이면 그날의 보통 손님처럼 시킨다 */
  readonly order: Cake | null;
  /** 보통 손님보다 이만큼 오래 기다린다 */
  readonly patienceScale: number;
  readonly tipMultiplier: number;
}

export interface DayConfig extends ScoringRules {
  readonly menu: Menu;
  /** 손님을 받는 시간. 지나면 새 손님은 안 오고, 남은 손님만 받고 문을 닫는다 */
  readonly durationMs: number;
  readonly ovenCount: number;
  readonly plateCount: number;
  readonly seatCount: number;
  readonly bakeMs: number;
  /** 다 구운 시트를 이만큼 더 두면 탄다. null이면 타지 않는다 */
  readonly burnMs: number | null;
  /** 타기 전 이만큼 남았을 때부터 오븐이 깜빡인다. null이면 알려 주지 않는다 (상점에서 산다) */
  readonly burnWarningMs: number | null;
  readonly patienceHearts: number;
  /** 보통 손님의 하트 하나가 버티는 시간. 종류마다 여기에 patienceScale을 곱한다 */
  readonly msPerHeart: number;
  readonly customerMix: CustomerMix;
  readonly customerTraits: Readonly<Record<CustomerKind, CustomerTraits>>;
  /** 장사를 시작하고 첫 손님이 오기까지 */
  readonly firstArrivalMs: number;
  /** 손님이 앉은 뒤 다음 손님이 오기까지 */
  readonly arrivalIntervalMs: ArrivalInterval;
  /** 이른 것부터. 서로 겹치지 않는다 */
  readonly rushHours: readonly RushHour[];
  readonly goals: StarGoals;
  /** 오늘의 부탁. 배우는 날에는 없다 */
  readonly favor: Favor | null;
  /** 아침에 얻어 왔거나 손질한 재료들. 같은 재료가 둘이면 둘 다 더한다 */
  readonly freshIngredients: readonly FreshIngredient[];
  /** 말썽꾼이 찾아오는 때. 이른 것부터 */
  readonly visits: readonly Visit[];
  /** 찾아오는 이웃. 이른 것부터 */
  readonly neighbors: readonly NeighborVisit[];
  /** 오늘 모르는 손님으로는 오지 않는 겉모습. 그날 오기로 한 이웃과 똑같이 생긴 사람이 섞여 오지 않게 한다 */
  readonly awayLooks: readonly CustomerLook[];
  /** 냉차를 안 파는 날이면 null */
  readonly tea: TeaService | null;
}

/**
 * - open: 손님을 받는 중
 * - closing: 시간이 다 돼서 새 손님은 안 오고, 남은 손님만 받는 중
 * - closed: 남은 손님까지 다 끝나서 정산할 때
 */
export type DayPhase = 'open' | 'closing' | 'closed';

export interface DayResult {
  readonly money: number;
  readonly servedCount: number;
  readonly lostCount: number;
  readonly goals: StarGoals;
  readonly stars: Stars;
  /** 부탁이 없던 날이면 null */
  readonly favor: FavorResult | null;
}

/** 화면 사이에 넘어온 값이 정산 결과 모양인지 확인한다. 아니면 null */
export function parseDayResult(data: unknown): DayResult | null {
  if (!isRecord(data)) return null;
  const { money, servedCount, lostCount, goals, stars, favor } = data;
  if (!isCount(money) || !isCount(servedCount) || !isCount(lostCount)) return null;
  if (!isStarGoals(goals) || !isStars(stars)) return null;
  if (favor !== null && !isFavorResult(favor)) return null;
  return { money, servedCount, lostCount, goals, stars, favor };
}

export type DayEvent =
  | { readonly type: 'baked'; readonly oven: number }
  | { readonly type: 'burnt'; readonly oven: number }
  | { readonly type: 'customer-arrived'; readonly seat: number }
  | { readonly type: 'customer-left'; readonly seat: number }
  /** 이웃이 한마디 했다. 앉았거나, 다 받았거나, 떠났다는 소식 바로 다음에 온다 */
  | {
      readonly type: 'neighbor-spoke';
      readonly seat: number;
      readonly moment: NeighborMoment;
      readonly neighbor: Neighbor;
    }
  | {
      readonly type: 'served';
      readonly seat: number;
      /** 케이크가 놓여 있던 접시 */
      readonly plate: number;
      readonly cake: Cake;
      /** 먹튀 손님은 케이크만 받고 돈을 안 낸다. 그때는 null */
      readonly earned: number | null;
      /** 이번까지 실수 없이 연속으로 내준 수 */
      readonly streak: number;
    }
  | {
      readonly type: 'tea-served';
      readonly seat: number;
      readonly earned: number;
      readonly streak: number;
    }
  | GlassNews
  | { readonly type: 'rejected'; readonly seat: number }
  /** 무서운 손님이 앉았다, 째려봤다, 째려봐서 쫓아냈다, 제풀에 나갔다 */
  | {
      readonly type: 'scary-arrived' | 'glared' | 'shooed' | 'scary-left';
      readonly seat: number;
    }
  /** 먹튀 손님이 몰래 나가기 시작했다, 놓쳤다 */
  | { readonly type: 'sneaking' | 'escaped'; readonly seat: number }
  | { readonly type: 'caught'; readonly seat: number; readonly earned: number }
  | { readonly type: 'rush-started' }
  /** 손님이 뜸해질 때. 러시아워인 채로 문을 닫으면 closing만 온다 */
  | { readonly type: 'rush-ended' }
  | { readonly type: 'favor-done'; readonly reward: number }
  | { readonly type: 'favor-failed' }
  | { readonly type: 'closing' }
  | { readonly type: 'closed' };

/**
 * - served: 손님이 케이크를 하나 받았다. 시킨 것이 남았으면 더 기다린다
 * - tea-served: 케이크가 아니라 냉차를 받았다
 * - rejected: 주문과 다른 케이크라 손님이 거절했다
 * - nothing: 손님이나 내줄 것이 없어서 아무 일도 없었다
 */
export type ServeResult = 'served' | 'tea-served' | 'rejected' | 'nothing';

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
  /** 실수 없이 연속으로 내준 케이크와 냉차 수. 거절당하거나 손님이 떠나면 0으로 돌아간다 */
  private streak = 0;
  private currentGlass = EMPTY_GLASS;
  private currentFavor = NEW_FAVOR;
  private elapsedMs = 0;
  private currentPhase: DayPhase = 'open';
  private readonly arrivals: Arrivals;
  private pendingEvents: DayEvent[] = [];

  constructor(
    readonly config: DayConfig,
    private readonly rng: Rng,
  ) {
    this.ovenSlots = Array.from({ length: config.ovenCount }, () => EMPTY_OVEN);
    this.plateSlots = Array.from({ length: config.plateCount }, () => null);
    this.seatSlots = Array.from({ length: config.seatCount }, () => null);
    this.arrivals = new Arrivals(config, rng);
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

  /** 냉차를 따르는 잔. 냉차를 안 파는 날에는 늘 비어 있다 */
  get glass(): Glass {
    return this.currentGlass;
  }

  get money(): number {
    return this.earnedMoney;
  }

  /** 주문한 것을 다 받아 간 손님 수 */
  get servedCount(): number {
    return this.servedTotal;
  }

  /** 기다리다 화나서 떠난 손님 수 */
  get lostCount(): number {
    return this.lostTotal;
  }

  get phase(): DayPhase {
    return this.currentPhase;
  }

  /** 손님을 받을 수 있는 남은 시간. 마감 뒤에는 0 */
  get remainingMs(): number {
    return Math.max(0, this.config.durationMs - this.elapsedMs);
  }

  get isRushHour(): boolean {
    return this.rushHour !== null;
  }

  /** 문 닫기 직전. 마감 뒤에 남은 손님을 받는 동안에도 이어진다 */
  get isClosingSoon(): boolean {
    return this.currentPhase !== 'closed' && this.remainingMs <= CLOSING_SOON_MS;
  }

  get comboStreak(): number {
    return this.streak;
  }

  /** 다음 손님에게 내줄 때 팁에 붙는 배수 */
  get comboMultiplier(): number {
    return comboMultiplier(this.streak, this.config);
  }

  /** 오늘의 부탁을 어디까지 했는지. 부탁이 없는 날에는 처음 그대로다 */
  get favorProgress(): FavorProgress {
    return this.currentFavor;
  }

  result(): DayResult {
    const { favor } = this.config;
    return {
      money: this.earnedMoney,
      servedCount: this.servedTotal,
      lostCount: this.lostTotal,
      goals: this.config.goals,
      stars: starsFor(this.earnedMoney, this.config.goals),
      favor: favor && {
        isDone: this.currentFavor.status === 'done',
        reward: favor.reward,
      },
    };
  }

  /** 무서운 손님이 앉아 있어서 다른 손님들이 겁먹었는지 */
  get isScared(): boolean {
    return this.seatSlots.some((customer) => customer !== null && isScary(customer));
  }

  /** 오븐이 깜빡여야 하는지. 타이머 경고를 샀을 때만 true가 된다 */
  isAboutToBurn(ovenIndex: number): boolean {
    const oven = this.ovenSlots[ovenIndex];
    if (!oven) return false;
    return isAboutToBurn(oven, this.config.burnMs, this.config.burnWarningMs);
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

  /**
   * 개발용: 손님과 오븐은 그대로 둔 채 시계만 마감 시각으로 옮긴다.
   * 다음 update에서 마감이 시작되고, 남은 손님은 평소처럼 받는다.
   */
  fastForwardToClosing(): void {
    if (this.currentPhase !== 'open') return;
    this.elapsedMs = Math.max(this.elapsedMs, this.config.durationMs);
  }

  /** 탄 시트를 버려서 오븐을 비운다 */
  clearBurnt(ovenIndex: number): boolean {
    if (this.ovenSlots[ovenIndex]?.status !== 'burnt') return false;
    this.ovenSlots[ovenIndex] = EMPTY_OVEN;
    return true;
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

  /** 냉차 잔을 누른다. 따르기 시작하거나 멈추고, 넘친 잔은 치운다. 달라진 게 없으면 false (core/tea.ts) */
  pressGlass(): boolean {
    const { tea } = this.config;
    if (!tea) return false;
    const before = this.currentGlass;
    this.currentGlass = pressGlass(before, tea);
    return this.currentGlass !== before;
  }

  /**
   * 손님에게 케이크나 냉차를 내준다.
   * 고른 접시가 없으면 그 손님이 받아 줄 케이크를 찾는다. 줄 케이크가 없고 냉차가 있으면 냉차를 준다
   */
  serve(seatIndex: number, plateIndex: number | null): ServeResult {
    const customer = this.seatSlots[seatIndex];
    if (!customer || !isWaiting(customer)) return 'nothing';

    const index = plateIndex ?? this.findPlateFor(customer);
    const cake = index === null ? null : (this.plateSlots[index] ?? null);
    const waiting = cake && receiveCake(customer, cake);
    if (index !== null && waiting) {
      this.serveCake(seatIndex, { customer, waiting, cake, plate: index });
      return 'served';
    }
    const { tea } = this.config;
    if (tea && customer.wantsTea && this.currentGlass.status === 'ready') {
      this.serveTea(seatIndex, customer, tea);
      return 'tea-served';
    }
    // 케이크를 안 시킨 손님에게는 잘못 낼 케이크도 없다
    if (!cake || customer.orders.length === 0) return 'nothing';
    this.streak = 0;
    this.pendingEvents.push({ type: 'rejected', seat: seatIndex });
    this.reportToFavor({ type: 'rejected' });
    return 'rejected';
  }

  /** 무서운 손님을 째려본다. 기세가 다 꺾이면 달아나고, 겁먹었던 손님들은 마음을 놓는다 */
  glare(seatIndex: number): boolean {
    const customer = this.seatSlots[seatIndex];
    if (!customer || !isScary(customer)) return false;
    const glared = glareAt(customer);
    if (glared.patienceMs > 0) {
      this.seatSlots[seatIndex] = glared;
      this.pendingEvents.push({ type: 'glared', seat: seatIndex });
      return true;
    }
    this.seatSlots[seatIndex] = null;
    this.seatSlots = this.seatSlots.map((other) =>
      other && isWaiting(other) ? regainHeart(other, this.config.patienceHearts) : other,
    );
    this.arrivals.relieve();
    this.pendingEvents.push({ type: 'shooed', seat: seatIndex });
    return true;
  }

  /** 몰래 나가는 먹튀 손님을 잡아 돈을 더 받는다 */
  catchRunner(seatIndex: number): boolean {
    const customer = this.seatSlots[seatIndex];
    if (!customer || customer.owed === null || !isSneaking(customer)) return false;
    const earned = customer.owed * TROUBLE.caughtPayScale;
    this.earnedMoney += earned;
    this.seatSlots[seatIndex] = null;
    this.arrivals.relieve();
    this.pendingEvents.push({ type: 'caught', seat: seatIndex, earned });
    return true;
  }

  /** 접시를 비운다. 잘못 만든 케이크를 버릴 때 쓴다 */
  trash(plateIndex: number): boolean {
    if (!this.plateSlots[plateIndex]) return false;
    this.plateSlots[plateIndex] = null;
    return true;
  }

  update(dtMs: number): void {
    if (this.currentPhase === 'closed') return;
    const previousRush = this.rushHour;
    this.elapsedMs += dtMs;

    this.ovenSlots = this.ovenSlots.map((oven, index) => {
      const next = tickOven(oven, dtMs, this.config.burnMs);
      if (oven.status === 'baking' && next.status !== 'baking') {
        this.pendingEvents.push({ type: 'baked', oven: index });
      }
      if (oven.status !== 'burnt' && next.status === 'burnt') {
        this.pendingEvents.push({ type: 'burnt', oven: index });
        this.reportToFavor({ type: 'burnt' });
      }
      return next;
    });

    if (this.config.tea) {
      const glass = tickGlass(this.currentGlass, dtMs, this.config.tea);
      this.pendingEvents.push(...glassNews(this.currentGlass, glass, this.config.tea));
      this.currentGlass = glass;
    }

    const { isScared } = this;
    this.seatSlots = this.seatSlots.map((customer, seat) => {
      if (!customer) return null;
      const drainScale = isScared && isWaiting(customer) ? TROUBLE.scaredDrainScale : 1;
      const next = tickCustomer(customer, dtMs * drainScale);
      if (isSneaking(next) && !isSneaking(customer)) {
        this.pendingEvents.push({ type: 'sneaking', seat });
      }
      if (next.patienceMs > 0) return next;
      this.leave(customer, seat);
      return null;
    });

    if (this.currentPhase === 'open') {
      if (this.elapsedMs >= this.config.durationMs) {
        this.currentPhase = 'closing';
        this.pendingEvents.push({ type: 'closing' });
      } else {
        this.arrivals.update(dtMs);
        const rush = this.rushHour;
        if (rush && !previousRush) {
          this.arrivals.hurry();
          this.pendingEvents.push({ type: 'rush-started' });
        }
        if (previousRush && !rush) {
          this.arrivals.rest(previousRush.restMs);
          this.pendingEvents.push({ type: 'rush-ended' });
        }
        this.seatArrivals();
      }
    }

    if (this.currentPhase === 'closing' && this.seatSlots.every((customer) => !customer)) {
      this.currentPhase = 'closed';
      // 끝까지 지키는 부탁의 보상까지 받은 뒤에 정산해야 해서 closed보다 먼저 알린다
      this.reportToFavor({ type: 'closed' });
      this.pendingEvents.push({ type: 'closed' });
    }
  }

  /** 지난번에 꺼낸 뒤로 생긴 일들. 화면이 효과음·연출을 붙이는 데 쓴다 */
  drainEvents(): DayEvent[] {
    const events = this.pendingEvents;
    this.pendingEvents = [];
    return events;
  }

  private serveCake(
    seat: number,
    {
      customer,
      waiting,
      cake,
      plate,
    }: {
      readonly customer: Customer;
      /** 이 케이크를 받은 뒤의 손님 */
      readonly waiting: Customer;
      readonly cake: Cake;
      readonly plate: number;
    },
  ): void {
    const { pricePerStep, freshIngredients } = this.config;
    const price =
      this.priceFor(customer, countSteps(cake) * pricePerStep) + freshBonus(cake, freshIngredients);
    this.plateSlots[plate] = null;
    const earned = this.handOver(seat, waiting, price);
    const { streak } = this;
    this.pendingEvents.push({ type: 'served', seat, plate, cake, earned, streak });
    if (!isWaiting(waiting)) this.letSpeak(customer, seat, 'served');
    this.reportToFavor({
      type: 'served',
      cake,
      isRushHour: this.isRushHour,
      finished: isWaiting(waiting) ? null : customer.kind,
    });
  }

  private serveTea(seat: number, customer: Customer, { price }: TeaService): void {
    const total = this.priceFor(customer, price);
    this.currentGlass = EMPTY_GLASS;
    const earned = this.handOver(seat, { ...customer, wantsTea: false }, total) ?? 0;
    this.pendingEvents.push({ type: 'tea-served', seat, earned, streak: this.streak });
    this.reportToFavor({ type: 'tea-served' });
  }

  /** 팁까지 더한 값 */
  private priceFor(customer: Customer, base: number): number {
    const { tipMultiplier } = customer;
    const { streak, config } = this;
    return earningFor({ base, heartsLeft: heartsLeft(customer), streak, tipMultiplier }, config)
      .total;
  }

  /** 하나를 받은 손님에게 돈을 받는다. 시킨 것을 다 받은 손님은 일어난다. 먹튀 손님은 돈을 안 내서 null이다 */
  private handOver(seat: number, customer: Customer, price: number): number | null {
    this.streak += 1;
    this.seatSlots[seat] = customer;
    const isDone = !isWaiting(customer);
    if (isDone) this.servedTotal += 1;
    if (customer.kind === 'runner') {
      if (isDone) this.seatSlots[seat] = startGulping(customer, price);
      return null;
    }
    if (isDone) this.seatSlots[seat] = null;
    this.earnedMoney += price;
    return price;
  }

  private reportToFavor(news: FavorNews): void {
    const { favor } = this.config;
    if (!favor) return;
    const { status } = this.currentFavor;
    this.currentFavor = advanceFavor(favor.goal, this.currentFavor, news, this.streak);
    if (this.currentFavor.status === status) return;
    if (this.currentFavor.status === 'failed') {
      this.pendingEvents.push({ type: 'favor-failed' });
      return;
    }
    this.earnedMoney += favor.reward;
    this.pendingEvents.push({ type: 'favor-done', reward: favor.reward });
  }

  /** 지금 지나고 있는 러시아워. 아니면 null */
  private get rushHour(): RushHour | null {
    if (this.currentPhase !== 'open') return null;
    const isNow = ({ startMs, durationMs }: RushHour) =>
      this.elapsedMs >= startMs && this.elapsedMs < startMs + durationMs;
    return this.config.rushHours.find(isNow) ?? null;
  }

  /** 기다리거나 버티다가 스스로 자리를 뜬다 */
  private leave(customer: Customer, seat: number): void {
    // 말썽꾼이 나간 것은 손님을 놓친 것이 아니라서 콤보가 끊기지 않는다
    if (isScary(customer)) {
      this.pendingEvents.push({ type: 'scary-left', seat });
      return;
    }
    if (customer.owed !== null) {
      this.pendingEvents.push({ type: 'escaped', seat });
      return;
    }
    this.lostTotal += 1;
    this.streak = 0;
    this.pendingEvents.push({ type: 'customer-left', seat });
    this.letSpeak(customer, seat, 'left');
    this.reportToFavor({ type: 'lost' });
  }

  private letSpeak({ neighbor }: Customer, seat: number, moment: NeighborMoment): void {
    if (neighbor) this.pendingEvents.push({ type: 'neighbor-spoke', seat, moment, neighbor });
  }

  /** 자리가 없으면 밖에서 기다렸다가 자리가 나자마자 앉는다 */
  private seatArrivals(): void {
    while (this.arrivals.isSomeoneWaiting) {
      const freeSeats = this.seatSlots.flatMap((customer, seat) => (customer ? [] : [seat]));
      if (freeSeats.length === 0) return;
      const seat = this.rng.pick(freeSeats);
      const seatedLooks = this.seatSlots.flatMap((seated) => seated?.looks ?? []);
      const customer = this.arrivals.enter(this.rushHour, seatedLooks);
      this.seatSlots[seat] = customer;
      this.pendingEvents.push({
        type: isScary(customer) ? 'scary-arrived' : 'customer-arrived',
        seat,
      });
      this.letSpeak(customer, seat, 'seated');
    }
  }

  /**
   * 그 손님이 받아 줄 케이크가 있는 접시.
   * 털털한 손님에게는 여러 가지를 줄 수 있어서, 다른 손님에게 가장 쓸모없는 것부터 고른다
   */
  private findPlateFor(customer: Customer): number | null {
    const others = this.seatSlots.filter((other) => other !== null && other !== customer);
    const [best] = this.plateSlots
      .flatMap((cake, index) => {
        if (!cake || !receiveCake(customer, cake)) return [];
        const takerCount = others.filter((other) => other && receiveCake(other, cake)).length;
        return [{ index, takerCount }];
      })
      .sort((a, b) => a.takerCount - b.takerCount);
    return best?.index ?? null;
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

function freshBonus(cake: Cake, fresh: readonly FreshIngredient[]): number {
  return fresh
    .filter(({ ingredient }) => hasIngredient(cake, ingredient))
    .reduce((sum, { bonus }) => sum + bonus, 0);
}
