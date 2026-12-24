import { ABILITY_NAMES, type AbilityId, type AbilityLevels } from '../../data/abilities';
import { ERRANDS, type Errand, type ErrandId } from '../../data/alley/errands';
import {
  PUSH_GAMES,
  RUN_GAME,
  TIMING_GAMES,
  type ErrandGameId,
  type PushGameId,
  type TimingGameId,
} from '../../data/alley/games';
import { MAIN_STORIES, type MainStory, type StoryPersonId } from '../../data/alley/mainStories';
import {
  narrate,
  say,
  type AlleyEvent,
  type AlleyLine,
  type GiftId,
} from '../../data/alley/script';
import {
  BORI_FRIEND_TALK,
  RESIDENT_IDS,
  RESIDENT_XS,
  SMALL_TALK,
  type ResidentId,
} from '../../data/alley/smallTalk';
import {
  ALLEY_PLACES,
  ALLEY_WIDTH,
  BORI,
  ELBOW_ROOM,
  FEAR_DISTANCES,
  KITTEN_REST_X,
  OFFSTAGE,
  PASSERSBY,
  REACH,
  TALK_DISTANCE,
  WALK_RANGE,
  WALK_SPEED,
  type AlleyPlaceId,
} from '../../data/alley/street';
import { EventRun, type AlleyMoment } from './eventRun';
import {
  finishErrand,
  finishMainStory,
  helpableCount,
  todaysErrands,
  type Journey,
} from './journey';
import { passAllBy, type Passerby } from './passerby';
import { PushGame } from './pushGame';
import { RunGame } from './runGame';
import { TimingGame } from './timingGame';
import { Walker, type Heading } from './walker';

/** 자리를 지키거나 이야기를 하러 나온 사람과 동물 */
export type CastId = ResidentId | StoryPersonId;

export type StrollTarget =
  | { readonly kind: 'main' }
  | { readonly kind: 'errand'; readonly id: ErrandId }
  | { readonly kind: 'chat'; readonly id: ResidentId }
  | { readonly kind: 'door' };

/** 골목에서 말을 걸거나 만질 수 있는 것 */
export interface Spot {
  readonly target: StrollTarget;
  readonly x: number;
  /** 머리 위에 띄울 표시. 없으면 null */
  readonly mark: 'main' | 'errand' | 'locked' | null;
}

/** 민구가 지금 하고 있는 것 */
export type Activity =
  | { readonly kind: 'free' }
  /** 가게 문 앞에서 오늘 장사를 준비한다 */
  | { readonly kind: 'prepare' }
  | Exclude<AlleyMoment, { readonly kind: 'play' }>
  | { readonly kind: 'push'; readonly id: PushGameId; readonly game: PushGame }
  | { readonly kind: 'timing'; readonly id: TimingGameId; readonly game: TimingGame }
  | { readonly kind: 'run'; readonly game: RunGame };

/** 화면이 소리를 내거나 잠깐 보여 줄 일 */
export type StrollEvent =
  | { readonly type: 'rewarded'; readonly gain: AbilityId | null; readonly gift: GiftId | null }
  | { readonly type: 'pushed' | 'hit' | 'missed' | 'jumped' | 'splashed' | 'barked' };

interface Happening {
  readonly run: EventRun;
  /** 메인 이야기인지, 어떤 동네 일인지, 그냥 나누는 말인지 */
  readonly target: Exclude<StrollTarget, { readonly kind: 'door' }>;
}

const FREE: Activity = { kind: 'free' };
const CAST_RANGE = { min: -OFFSTAGE, max: ALLEY_WIDTH + OFFSTAGE } as const;

/**
 * 아침 골목 산책 한 번. 민구와 이웃이 어디 있고 무슨 일이 벌어지는지 모두 여기서 정한다.
 * 화면은 이걸 보고 그리기만 해서, 돌려서 새로 만들어도 하던 일이 그대로 이어진다
 */
export class Stroll {
  readonly mingu: Walker;
  private current: Journey;
  private readonly cast = new Map<CastId, Walker>();
  private people: readonly Passerby[];
  private happening: Happening | null = null;
  private doing: Activity = FREE;
  /** 걸어가서 할 것. 다른 데로 걸으면 잊는다 */
  private pending: StrollTarget | null = null;
  private wasBarking = false;
  private events: StrollEvent[] = [];

  constructor(journey: Journey) {
    this.current = journey;
    this.mingu = new Walker(ALLEY_PLACES.shop, WALK_RANGE);
    for (const id of RESIDENT_IDS) this.cast.set(id, new Walker(RESIDENT_XS[id], CAST_RANGE, -1));
    this.people = PASSERSBY.map(({ x, heading }) => {
      return { x, heading, isScared: false, isWalking: true };
    });

    const story = this.waitingStory;
    if (story) this.cast.set(story.person, new Walker(story.x, CAST_RANGE, -1));
    if (this.isBoriFriend) this.bori?.moveTo(this.boriRestX);
    // 첫날에는 새미가 가게 앞에서 먼저 말을 건다
    if (story && Math.abs(story.x - this.mingu.x) <= REACH) this.begin({ kind: 'main' });
  }

  get journey(): Journey {
    return this.current;
  }

  get activity(): Activity {
    return this.doing;
  }

  /** 지금 골목에 나와 있는 이웃. 볼일을 마치고 떠난 사람은 없다 */
  get castNow(): ReadonlyMap<CastId, Walker> {
    return this.cast;
  }

  /** 차례와 수는 data/alley/street.ts의 PASSERSBY와 같다 */
  get passersby(): readonly Passerby[] {
    return this.people;
  }

  get isBoriFriend(): boolean {
    return this.current.doneErrands.includes('bori');
  }

  get isBoriBarking(): boolean {
    const { bori } = this;
    if (!bori || this.isBoriFriend) return false;
    return Math.abs(bori.x - this.mingu.x) < BORI.barkDistance;
  }

  /** 메인 이야기에 나오는 짐을 지금 누가 들었는지. 짐이 없는 날이면 null */
  get bundleHolder(): 'mingu' | StoryPersonId | null {
    const { story, happening } = this;
    if (!story?.isCarrying || !this.cast.has(story.person)) return null;
    if (happening?.target.kind !== 'main') return story.person;
    const { momentIndex } = happening.run;
    const walks = story.steps.flatMap(({ kind }, index) => (kind === 'walk' ? [index] : []));
    const isBetweenWalks = momentIndex >= Math.min(...walks) && momentIndex <= Math.max(...walks);
    return isBetweenWalks ? 'mingu' : story.person;
  }

  /** 아침마다 있는 물웅덩이 자리 */
  get puddles(): readonly number[] {
    return new RunGame(RUN_GAME, this.current.day).puddles;
  }

  /** 지금 누를 수 있는 것들. 표시가 있는 것이 앞에 온다 */
  get spots(): readonly Spot[] {
    const main = this.waitingStory;
    const errands = todaysErrands(this.current);
    const busy = new Set<CastId | null>([
      main?.person ?? null,
      ...errands.map(({ errand }) => errand.from),
    ]);
    return [
      ...(main
        ? [{ target: { kind: 'main' }, x: this.xOf(main.person), mark: 'main' } as const]
        : []),
      ...errands
        // 메인 이야기를 하러 나온 사람은 그 이야기부터 한다
        .filter(({ errand }) => errand.from === null || errand.from !== main?.person)
        .map(({ id, errand, isOpen }): Spot => ({
          target: { kind: 'errand', id },
          x: errand.x,
          mark: isOpen ? 'errand' : 'locked',
        })),
      ...RESIDENT_IDS.filter((id) => !busy.has(id)).map((id): Spot => ({
        target: { kind: 'chat', id },
        x: this.xOf(id),
        mark: null,
      })),
      { target: { kind: 'door' }, x: ALLEY_PLACES.shop, mark: null },
    ];
  }

  /** 가까이 가서 말을 걸거나 만진다. 메인 이야기를 안 듣고 문을 열려고 하면 먼저 들으러 간다 */
  approach(target: StrollTarget): void {
    if (this.doing !== FREE) return;
    const goal: StrollTarget =
      target.kind === 'door' && this.waitingStory ? { kind: 'main' } : target;
    this.mingu.walkTo(this.standXFor(goal));
    this.pending = goal;
  }

  /** 가장 가까운 것에 말을 건다. 손 닿는 곳에 아무것도 없으면 그대로 있는다 */
  interact(): void {
    const distance = ({ x }: Spot): number => Math.abs(x - this.mingu.x);
    const nearest = this.spots
      .filter((spot) => distance(spot) <= REACH)
      .reduce<Spot | null>(
        (best, spot) => (best && distance(best) <= distance(spot) ? best : spot),
        null,
      );
    if (nearest) this.approach(nearest.target);
  }

  walkTo(x: number): void {
    if (this.doing !== FREE) return;
    this.pending = null;
    this.mingu.walkTo(x);
  }

  /** 방향키를 누르고 있는 쪽. 떼면 null */
  steer(heading: Heading | null): void {
    if (this.doing !== FREE) return;
    if (heading !== null) this.pending = null;
    this.mingu.steer(heading);
  }

  /** 하던 말을 다 들었다 */
  finishTalk(): void {
    if (this.doing.kind === 'talk') this.nextMoment();
  }

  choose(choice: number): void {
    if (this.doing.kind !== 'choose') return;
    this.happening?.run.choose(choice);
    this.enterMoment();
  }

  /** 놀이를 하는 동안 화면이나 스페이스를 눌렀다 */
  press(): void {
    switch (this.doing.kind) {
      case 'push':
        this.doing.game.push();
        this.events.push({ type: 'pushed' });
        return;
      case 'timing':
        this.events.push({ type: this.doing.game.press() ? 'hit' : 'missed' });
        return;
      case 'run':
        if (this.doing.game.jump()) this.events.push({ type: 'jumped' });
    }
  }

  /** 문 앞에서 돌아선다 */
  stopPreparing(): void {
    if (this.doing.kind === 'prepare') this.doing = FREE;
  }

  update(dtMs: number): void {
    this.mingu.update(dtMs, this.minguSpeed);
    this.updateCast(dtMs);
    this.updateActivity(dtMs);
    const fearDistance = FEAR_DISTANCES[this.current.day - 1] ?? 0;
    this.people = passAllBy(this.people, dtMs, { minguX: this.mingu.x, fearDistance });
    if (this.isBoriBarking && !this.wasBarking) this.events.push({ type: 'barked' });
    this.wasBarking = this.isBoriBarking;
  }

  /** 지난번에 부른 뒤로 일어난 일을 꺼낸다 */
  drainEvents(): readonly StrollEvent[] {
    const { events } = this;
    this.events = [];
    return events;
  }

  private get minguSpeed(): number {
    if (this.happening) return WALK_SPEED.together;
    return this.pending?.kind === 'door' ? WALK_SPEED.home : WALK_SPEED.mingu;
  }

  private get bori(): Walker | null {
    return this.cast.get('bori') ?? null;
  }

  private get story(): MainStory | null {
    return MAIN_STORIES[this.current.day - 1] ?? null;
  }

  /** 아직 안 들은 오늘의 메인 이야기 */
  private get waitingStory(): MainStory | null {
    return this.current.morning.isMainDone ? null : this.story;
  }

  /** 누구와 하는 일인지. 물건만 있는 일이거나 가게 문이면 null */
  private personOf(target: StrollTarget): CastId | null {
    switch (target.kind) {
      case 'main':
        return this.waitingStory?.person ?? null;
      case 'errand':
        return ERRANDS[target.id].from;
      case 'chat':
        return target.id;
      case 'door':
        return null;
    }
  }

  private xOf(person: CastId): number {
    return this.cast.get(person)?.x ?? ALLEY_PLACES.shop;
  }

  private standXFor(target: StrollTarget): number {
    if (target.kind === 'door') return ALLEY_PLACES.shop;
    if (target.kind === 'errand') {
      const { x, standX } = ERRANDS[target.id];
      return standX ?? this.besideX(x);
    }
    const person = this.personOf(target);
    return person ? this.besideX(this.xOf(person)) : this.mingu.x;
  }

  /** 오던 쪽 옆에 선다. 거기 다른 사람이 있으면 반대쪽으로 돌아가 선다 */
  private besideX(x: number): number {
    const near = x + (this.mingu.x > x ? TALK_DISTANCE : -TALK_DISTANCE);
    const far = 2 * x - near;
    return !this.isRoomy(near) && this.isRoomy(far) ? far : near;
  }

  /** 서 있으면 겹쳐 보이는 것들의 자리. 걷는 사람은 곧 지나가고, 친해진 보리는 알아서 비켜 앉는다 */
  private get takenXs(): readonly number[] {
    const standing = [...this.cast]
      .filter(([id, walker]) => !walker.isWalking && !(id === 'bori' && this.isBoriFriend))
      .map(([, { x }]) => x);
    return this.current.doneErrands.includes('kitten') ? [...standing, KITTEN_REST_X] : standing;
  }

  private isRoomy(x: number): boolean {
    return this.takenXs.every((taken) => Math.abs(taken - x) >= ELBOW_ROOM);
  }

  /** 아무 데나 멈춰 섰는데 누구와 겹치면, 가장 가까운 빈자리로 한 걸음 비킨다 */
  private stepAside(): void {
    const { x } = this.mingu;
    if (this.isRoomy(x)) return;
    const [nearest] = this.takenXs
      .flatMap((taken) => [taken - ELBOW_ROOM, taken + ELBOW_ROOM])
      .filter((free) => free >= WALK_RANGE.min && free <= WALK_RANGE.max && this.isRoomy(free))
      .sort((a, b) => Math.abs(a - x) - Math.abs(b - x));
    if (nearest !== undefined) this.mingu.walkTo(nearest);
  }

  private begin(target: StrollTarget): void {
    this.pending = null;
    this.mingu.stop();
    if (target.kind === 'door') {
      this.doing = { kind: 'prepare' };
      return;
    }
    const event = this.eventFor(target);
    if (!event) return;
    this.happening = { run: new EventRun(event), target };
    this.faceEachOther(target);
    this.enterMoment();
  }

  private eventFor(target: Happening['target']): AlleyEvent | null {
    const { day, abilities } = this.current;
    switch (target.kind) {
      case 'main':
        return this.waitingStory && { opening: this.waitingStory.steps, outcomes: [] };
      case 'errand': {
        const found = todaysErrands(this.current).find(({ id }) => id === target.id);
        if (!found) return null;
        return found.isOpen ? found.errand : chat(lockedLines(found.errand, abilities));
      }
      case 'chat': {
        if (target.id === 'bori' && this.isBoriFriend) return chat(BORI_FRIEND_TALK);
        const lines = SMALL_TALK[target.id][day - 1];
        return lines ? chat(lines) : null;
      }
    }
  }

  private faceEachOther(target: Happening['target']): void {
    const person = this.personOf(target);
    if (person) {
      this.mingu.face(this.xOf(person));
      this.cast.get(person)?.face(this.mingu.x);
    } else if (target.kind === 'errand') {
      this.mingu.face(ERRANDS[target.id].x);
    }
  }

  private nextMoment(): void {
    this.happening?.run.next();
    this.enterMoment();
  }

  /** 다음 차례를 시작한다. 다 끝났으면 받은 것을 챙기고 다시 걷는다 */
  private enterMoment(): void {
    if (!this.happening) return;
    const { now } = this.happening.run;
    if (now === null) {
      this.finish(this.happening);
      return;
    }
    this.doing = now.kind === 'play' ? this.startGame(now.game) : now;
    if (now.kind === 'walk') this.walkTogether(now.to);
  }

  private startGame(id: ErrandGameId): Activity {
    if (id === 'run') return { kind: 'run', game: new RunGame(RUN_GAME, this.current.day) };
    if (isPushGame(id)) return { kind: 'push', id, game: new PushGame(PUSH_GAMES[id]) };
    return { kind: 'timing', id, game: new TimingGame(TIMING_GAMES[id]) };
  }

  /** 함께 가는 사람이 한 걸음 앞선다 */
  private walkTogether(to: AlleyPlaceId): void {
    const goalX = ALLEY_PLACES[to];
    const ahead = goalX >= this.mingu.x ? TALK_DISTANCE : -TALK_DISTANCE;
    this.mingu.walkTo(goalX);
    this.partner?.walkTo(goalX + ahead);
  }

  private get partner(): Walker | null {
    return (this.story && this.cast.get(this.story.person)) ?? null;
  }

  private finish({ run, target }: Happening): void {
    const { story } = this;
    this.happening = null;
    this.doing = FREE;
    if (target.kind === 'main') {
      if (story) this.cast.get(story.person)?.walkTo(story.leavesTo);
      this.current = finishMainStory(this.current);
      return;
    }
    // 능력치가 모자라 돌아선 일과 그냥 나눈 말에는 결과가 없다
    if (target.kind !== 'errand' || !run.outcome) return;
    const { gain, gift } = run.outcome;
    this.current = finishErrand(this.current, target.id, { gain, gift });
    this.events.push({ type: 'rewarded', gain, gift });
  }

  private updateActivity(dtMs: number): void {
    const { doing } = this;
    switch (doing.kind) {
      case 'free':
        if (this.mingu.isWalking) return;
        if (this.pending) this.begin(this.pending);
        else this.stepAside();
        return;
      case 'walk':
        if (!this.mingu.isWalking && !this.partner?.isWalking) this.nextMoment();
        return;
      case 'push':
      case 'timing':
        doing.game.update(dtMs);
        if (doing.game.isDone) this.nextMoment();
        return;
      case 'run': {
        if (doing.game.update(dtMs)) this.events.push({ type: 'splashed' });
        this.mingu.moveTo(doing.game.x);
        this.mingu.face(doing.game.x + doing.game.heading);
        if (doing.game.isDone) this.nextMoment();
      }
    }
  }

  private updateCast(dtMs: number): void {
    if (this.isBoriFriend) this.followMingu();
    const { story, happening } = this;
    const partnerSpeed = happening?.target.kind === 'main' ? WALK_SPEED.together : WALK_SPEED.leave;
    const boriSpeed = Math.max(WALK_SPEED.follow, this.minguSpeed);
    for (const [id, walker] of this.cast) {
      walker.update(dtMs, id === 'bori' ? boriSpeed : partnerSpeed);
      const hasLeft =
        id === story?.person &&
        !story.staysAround &&
        walker.x === story.leavesTo &&
        this.current.morning.isMainDone;
      if (hasLeft) this.cast.delete(id);
    }
  }

  private followMingu(): void {
    const { bori, mingu } = this;
    if (!bori) return;
    // 민구가 제자리에서 돌아설 때마다 우왕좌왕하지 않게, 멀어졌거나 누구와 겹쳐 앉았을 때만 움직인다
    const distance = Math.abs(bori.x - mingu.x);
    const isSqueezed = distance < BORI.followDistance || !this.isRoomy(bori.x);
    if (distance > BORI.leashLength || (isSqueezed && !mingu.isWalking)) {
      bori.walkTo(this.boriRestX);
    }
    if (!bori.isWalking) bori.face(mingu.x);
  }

  /** 보리가 민구를 따라가서 앉을 자리. 바로 뒤에 누가 있으면 그 너머나 민구 앞에 앉는다 */
  private get boriRestX(): number {
    const { x, heading, isWalking } = this.mingu;
    const { followDistance, farDistance } = BORI;
    const behindX = x - heading * followDistance;
    if (isWalking) return behindX;
    const otherXs = [-farDistance, followDistance, farDistance].map((away) => x + heading * away);
    return [behindX, ...otherXs].find((restX) => this.isRoomy(restX)) ?? behindX;
  }
}

const chat = (lines: readonly AlleyLine[]): AlleyEvent => ({
  opening: [say(...lines)],
  outcomes: [],
});

function isPushGame(id: Exclude<ErrandGameId, 'run'>): id is PushGameId {
  return id in PUSH_GAMES;
}

/** 아직 못 하는 일을 누르면 하는 생각. 얼마나 더 키우면 되는지 알려 준다 */
function lockedLines({ need, lockedText }: Errand, abilities: AbilityLevels): readonly AlleyLine[] {
  if (!need || lockedText === null) return [];
  const name = ABILITY_NAMES[need.ability];
  return [
    narrate(lockedText),
    narrate(`${name} ${need.level}부터 할 수 있다. (지금 ${abilities[need.ability]})`),
  ];
}

/** 오늘 골목에서 더 할 일이 없는지. 그러면 가게 문을 열라고 알려 준다 */
export function isMorningOver(journey: Journey): boolean {
  return journey.morning.isMainDone && helpableCount(journey) === 0;
}
