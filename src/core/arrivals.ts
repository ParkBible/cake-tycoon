import type { CustomerKind, CustomerLook, CustomerTraits } from '../data/customers';
import { TROUBLE } from '../data/troublemakers';
import { createCustomer, pickCustomerKind, type Customer } from './customer';
import type { DayConfig, NeighborVisit, RushHour } from './day';
import { createOrder } from './order';
import type { Rng } from './rng';
import { pickTeaWish, type TeaWish } from './tea';
import { createScary } from './troublemaker';

/** 누가 언제 가게에 들어오는지. 어느 자리에 앉힐지는 Day가 정한다 */
export class Arrivals {
  /** 다음 보통 손님이 오기까지 */
  private guestInMs: number;
  private nextId = 1;
  private visitCount = 0;
  private neighborCount = 0;
  /** 말썽꾼을 막은 뒤 아무도 안 들어오는 남은 시간 */
  private reliefLeftMs = 0;
  private elapsedMs = 0;

  constructor(
    private readonly config: DayConfig,
    private readonly rng: Rng,
  ) {
    this.guestInMs = config.firstArrivalMs;
  }

  /** 문밖에 누가 와 있는지. 자리가 날 때까지 기다린다 */
  get isSomeoneWaiting(): boolean {
    return this.reliefLeftMs === 0 && (this.isVisitorDue || this.guestInMs === 0);
  }

  update(dtMs: number): void {
    this.elapsedMs += dtMs;
    this.guestInMs = Math.max(0, this.guestInMs - dtMs);
    this.reliefLeftMs = Math.max(0, this.reliefLeftMs - dtMs);
  }

  /** 말썽꾼을 막았다. 연달아 누르던 손이 새로 온 손님을 누르지 않게 잠깐 비워 둔다 */
  relieve(): void {
    this.reliefLeftMs = TROUBLE.reliefMs;
  }

  /** 러시아워가 시작됐다. 그 전에 정해 둔 긴 간격을 다 기다리면 몰려온다는 느낌이 안 난다 */
  hurry(): void {
    this.guestInMs = 0;
  }

  /** 러시아워가 끝나서 적어도 이만큼은 새 손님이 안 온다 */
  rest(restMs: number): void {
    this.guestInMs = Math.max(this.guestInMs, restMs);
  }

  /** 기다리던 사람이 들어온다. 말썽꾼이 보통 손님보다 먼저다. seatedLooks는 지금 앉아 있는 얼굴들 */
  enter(rush: RushHour | null, seatedLooks: readonly CustomerLook[] = []): Customer {
    if (this.isVisitorDue) return this.enterVisitor();
    const { config, rng } = this;
    const { customerMix, arrivalIntervalMs } = rush ?? config;
    const kind = pickCustomerKind(customerMix, rng);
    const neighbor = this.neighborInPlaceOf(kind);
    const guest = neighbor
      ? this.enterNeighbor(neighbor)
      : this.createGuest(kind, this.pickTeaWishOf(kind), { seatedLooks });
    this.guestInMs = rng.int(...arrivalIntervalMs);
    return guest;
  }

  /** 새미가 케이크 만드는 법을 짚어 주는 날이 있어서, 첫 손님은 늘 케이크만 시키는 모르는 손님이다 */
  private get isFirstGuest(): boolean {
    return this.nextId === 1;
  }

  private get isVisitorDue(): boolean {
    const visit = this.config.visits[this.visitCount];
    return visit !== undefined && this.elapsedMs >= visit.atMs;
  }

  private enterVisitor(): Customer {
    const { visits, patienceHearts: hearts } = this.config;
    const visit = visits[this.visitCount];
    if (!visit) throw new Error('찾아올 말썽꾼이 없다');
    this.visitCount += 1;
    const { kind } = visit;
    const looks = [visit.look];
    if (kind === 'scary') return createScary({ id: this.nextId++, looks, hearts });
    // 케이크를 받을 때까지는 보통 손님과 똑같다
    return { ...this.createGuest('normal', 'cake-only'), kind, looks };
  }

  /** 올 때가 된 이웃은 보통 손님 한 명을 대신한다. 올 이웃이 없으면 null */
  private neighborInPlaceOf(kind: CustomerKind): NeighborVisit | null {
    const visit = this.config.neighbors[this.neighborCount];
    if (!visit || this.isFirstGuest || kind !== 'normal') return null;
    return this.elapsedMs >= visit.atMs ? visit : null;
  }

  private enterNeighbor(visit: NeighborVisit): Customer {
    this.neighborCount += 1;
    const { look, order, neighbor, patienceScale, tipMultiplier } = visit;
    const { normal } = this.config.customerTraits;
    const guest = this.createGuest('normal', 'cake-only', {
      traits: {
        ...normal,
        patienceScale: normal.patienceScale * patienceScale,
        tipMultiplier: normal.tipMultiplier * tipMultiplier,
      },
    });
    return { ...guest, looks: [look], orders: order ? [order] : guest.orders, neighbor };
  }

  private pickTeaWishOf(kind: CustomerKind): TeaWish {
    const { tea, customerTraits } = this.config;
    if (!tea || this.isFirstGuest || customerTraits[kind].cakeCount > 1) return 'cake-only';
    return pickTeaWish(tea, this.rng);
  }

  private createGuest(
    kind: CustomerKind,
    teaWish: TeaWish,
    {
      traits = this.config.customerTraits[kind],
      seatedLooks = [],
    }: { traits?: CustomerTraits; seatedLooks?: readonly CustomerLook[] } = {},
  ): Customer {
    const { config, rng } = this;
    const { awayLooks } = config;
    return createCustomer({
      id: this.nextId++,
      kind,
      orders: Array.from({ length: teaWish === 'tea-only' ? 0 : traits.cakeCount }, () =>
        createOrder(config.menu, traits.orderStyle, rng),
      ),
      wantsTea: teaWish !== 'cake-only',
      hearts: config.patienceHearts,
      baseMsPerHeart: config.msPerHeart,
      traits,
      awayLooks,
      // 빠진 얼굴이 없으면 번호대로 돌아가기만 해도 겹치지 않는다. 몇이 빠진 날에는 금방 같은 얼굴 차례가 온다
      seatedLooks: awayLooks.length > 0 ? seatedLooks : [],
    });
  }
}
