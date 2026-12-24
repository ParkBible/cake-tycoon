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
import {
  GANG_IDS,
  STAGE_IDS,
  type GangId,
  type StageId,
  type StoryPersonId,
} from '../../data/alley/cast';
import { FIGHTS, type DodgeMove } from '../../data/alley/fights';
import { MAIN_STORIES, type MainStory } from '../../data/alley/mainStories';
import {
  narrate,
  say,
  type AlleyEvent,
  type AlleyLine,
  type GiftId,
  type StageDirection,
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
  BRAWL_FEAR,
  ELBOW_ROOM,
  ENTER_DISTANCE,
  FEAR_DISTANCES,
  KITTEN_REST_X,
  OFFSTAGE,
  PASSERBY,
  PASSERSBY,
  REACH,
  TALK_DISTANCE,
  WALK_RANGE,
  WALK_SPEED,
  type AlleyPlaceId,
} from '../../data/alley/street';
import { EventRun, type AlleyMoment } from './eventRun';
import { FightGame, type FightEvent } from './fightGame';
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
export type CastId = ResidentId | StageId;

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
  | Exclude<AlleyMoment, { readonly kind: 'play' | 'fight' | 'leave' | 'bundle' }>
  | { readonly kind: 'fight'; readonly foe: GangId; readonly game: FightGame }
  | { readonly kind: 'push'; readonly id: PushGameId; readonly game: PushGame }
  | { readonly kind: 'timing'; readonly id: TimingGameId; readonly game: TimingGame }
  | { readonly kind: 'run'; readonly game: RunGame };

/** 화면이 소리를 내거나 잠깐 보여 줄 일 */
export type StrollEvent =
  | { readonly type: 'rewarded'; readonly gain: AbilityId | null; readonly gift: GiftId | null }
  /** 싸움에서 한 대도 안 맞았다. 이미 끝까지 올라서 더 오를 것이 없으면 gain은 null이다 */
  | { readonly type: 'flawless'; readonly gain: AbilityId | null }
  | { readonly type: 'pushed' | 'hit' | 'missed' | 'jumped' | 'splashed' | 'barked' }
  | { readonly type: 'ducked' | FightEvent };

interface Happening {
  readonly run: EventRun;
  /** 메인 이야기인지, 어떤 동네 일인지, 그냥 나누는 말인지 */
  readonly target: Exclude<StrollTarget, { readonly kind: 'door' }>;
}

/** 이야기 도중에 옮겨 다니는 사람이 지금 하고 있는 것 */
type StageRole = 'entering' | 'staying' | 'leaving';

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
  /** 이야기 도중에 나타난 사람들. 함께 걷던 사람도 자리를 옮기면 여기 들어온다 */
  private readonly staged = new Map<StageId, { readonly role: StageRole; readonly x: number }>();
  private isMinguHoldingBundle = false;
  /** 이번 이야기의 싸움을 한 대도 안 맞고 이겼는지 */
  private isFlawless = false;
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
    if (!bori) return false;
    if (this.rescueX !== null) return !bori.isWalking;
    return !this.isBoriFriend && Math.abs(bori.x - this.mingu.x) < BORI.barkDistance;
  }

  /** 메인 이야기에 나오는 짐을 지금 누가 들었는지. 짐이 없는 날이면 null */
  get bundleHolder(): 'mingu' | StoryPersonId | null {
    const { story } = this;
    if (!story?.hasBundle || !this.cast.has(story.person)) return null;
    return this.isMinguHoldingBundle ? 'mingu' : story.person;
  }

  /** 지금 이야기를 나누는 사람들이 선 자리. 아직 걸어오는 사람은 설 자리로 친다. 화면이 이들을 함께 담는다 */
  get sceneXs(): readonly number[] {
    if (!this.happening) return [this.mingu.x];
    const person = this.personOf(this.happening.target);
    const lines = 'lines' in this.doing ? this.doing.lines : [];
    const speakerXs = [...this.cast]
      .filter(([id]) => id === person || lines.some(({ speaker }) => speaker === id))
      .map(([, { x }]) => x);
    const stagedXs = [...this.staged.values()]
      .filter(({ role }) => role !== 'leaving')
      .map(({ x }) => x);
    return [this.mingu.x, ...speakerXs, ...stagedXs];
  }

  /** 볼일을 마치거나 싸움에 져서 화면 밖으로 떠나는 중인지 */
  isLeaving(id: CastId): boolean {
    return [...this.staged].some(([staged, { role }]) => staged === id && role === 'leaving');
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

  /** 하던 말을 다 들었다. 걸으면서 하는 말이었으면 마저 걷는다 */
  finishTalk(): void {
    const { doing } = this;
    if (doing.kind === 'talk') this.nextMoment();
    if (doing.kind === 'walk') this.doing = { ...doing, lines: [] };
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
        return;
      case 'fight':
        if (this.doing.game.tryFlick()) this.events.push({ type: 'flicked' });
    }
  }

  /** 싸우다가 숙이거나 뛰는 버튼을 눌렀다. 빈틈이 보일 때는 무엇을 눌러도 딱밤이다 */
  dodge(move: DodgeMove): void {
    if (this.doing.kind !== 'fight') return;
    if (this.doing.game.phase.kind === 'opening') this.press();
    else if (this.doing.game.tryDodge(move)) {
      this.events.push({ type: move === 'duck' ? 'ducked' : 'jumped' });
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
    this.people = passAllBy(this.people, dtMs, { minguX: this.mingu.x, ...this.fear });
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

  /** 행인이 얼마나 가까워지면 놀라고 얼마나 멀어지면 마음을 놓는지 */
  private get fear(): { readonly fearDistance: number; readonly calmDistance: number } {
    const isBrawl = GANG_IDS.some((id) => this.staged.has(id));
    if (isBrawl) return BRAWL_FEAR;
    return {
      fearDistance: FEAR_DISTANCES[this.current.day - 1] ?? 0,
      calmDistance: PASSERBY.calmDistance,
    };
  }

  private get bori(): Walker | null {
    return this.cast.get('bori') ?? null;
  }

  /** 싸우다 지친 민구를 도우러 온 보리가 설 자리. 두 사람 사이다. 도울 일이 없으면 null */
  private get rescueX(): number | null {
    const { doing, mingu } = this;
    if (doing.kind !== 'fight' || !doing.game.isRescued) return null;
    return (mingu.x + this.xOf(doing.foe)) / 2;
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
    switch (now.kind) {
      case 'leave':
      case 'bundle':
        this.direct(now);
        this.nextMoment();
        return;
      case 'play':
        this.doing = this.startGame(now.game);
        return;
      case 'fight':
        this.doing = { kind: 'fight', foe: now.foe, game: new FightGame(FIGHTS[now.foe]) };
        return;
      case 'gather':
        this.direct(now);
        break;
      case 'walk':
        this.walkTogether(now.to);
        break;
      case 'talk':
      case 'choose':
    }
    this.doing = now;
  }

  /** 이야기에 나오는 사람과 짐을 옮긴다 */
  private direct(direction: StageDirection): void {
    switch (direction.kind) {
      case 'bundle':
        this.isMinguHoldingBundle = direction.isMinguHolding;
        return;
      case 'gather':
        for (const [id, x] of stagePlaces(direction.xs)) {
          this.walkerOnStage(id, x).walkTo(x);
          this.staged.set(id, { role: 'entering', x });
        }
        return;
      case 'leave':
        for (const id of direction.who) {
          const { x } = this.walkerOnStage(id, this.mingu.x);
          const awayX = x < this.mingu.x ? CAST_RANGE.min : CAST_RANGE.max;
          this.cast.get(id)?.walkTo(awayX);
          this.staged.set(id, { role: 'leaving', x: awayX });
        }
        this.faceScene();
    }
  }

  /** 이야기에 나올 사람. 골목에 없었으면 설 자리에서 민구 반대쪽으로 떨어진 데서 걸어온다 */
  private walkerOnStage(id: StageId, x: number): Walker {
    const found = this.cast.get(id);
    if (found) return found;
    const side = x < this.mingu.x ? -1 : 1;
    const walker = new Walker(x + side * ENTER_DISTANCE, CAST_RANGE);
    this.cast.set(id, walker);
    return walker;
  }

  /** 다 모이거나 누가 떠나면 민구와 서로 마주 본다. 막아선 사람이 있으면 민구는 그쪽을 본다 */
  private faceScene(): void {
    const { partner, story } = this;
    const others = [...this.staged].filter(([id, { role }]) => {
      return role !== 'leaving' && id !== story?.person;
    });
    const [foe] = others;
    const facedX = foe?.[1].x ?? partner?.x;
    if (facedX !== undefined) this.mingu.face(facedX);
    for (const [id] of others) this.cast.get(id)?.face(this.mingu.x);
    partner?.face(foe?.[1].x ?? this.mingu.x);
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
      if (story) {
        this.cast.get(story.person)?.walkTo(story.leavesTo);
        this.staged.delete(story.person);
      }
      const before = this.current;
      this.current = finishMainStory(before, this.isFlawless);
      if (this.isFlawless) {
        this.events.push({ type: 'flawless', gain: raisedFrom(before, this.current, 'stamina') });
      }
      return;
    }
    // 능력치가 모자라 돌아선 일과 그냥 나눈 말에는 결과가 없다
    if (target.kind !== 'errand' || !run.outcome) return;
    const { gain, gift } = run.outcome;
    const before = this.current;
    this.current = finishErrand(before, target.id, { gain, gift });
    this.events.push({
      type: 'rewarded',
      gain: gain && raisedFrom(before, this.current, gain),
      gift,
    });
  }

  private updateActivity(dtMs: number): void {
    const { doing } = this;
    switch (doing.kind) {
      case 'free':
        if (this.mingu.isWalking) return;
        if (this.pending) this.begin(this.pending);
        else this.stepAside();
        return;
      case 'walk': {
        const isArrived = !this.mingu.isWalking && !this.partner?.isWalking;
        if (isArrived && doing.lines.length === 0) this.nextMoment();
        return;
      }
      case 'gather':
        if ([...this.staged.values()].some(({ role }) => role === 'entering')) return;
        this.faceScene();
        this.nextMoment();
        return;
      case 'fight': {
        for (const type of doing.game.update(dtMs)) {
          this.events.push({ type });
          if (type === 'rescued') this.callBori();
        }
        if (!doing.game.isDone) return;
        this.isFlawless = doing.game.isFlawless;
        if (doing.game.isRescued && !this.isBoriFriend) this.bori?.walkTo(RESIDENT_XS.bori);
        this.nextMoment();
        return;
      }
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
    this.updateBori();
    const { story } = this;
    this.updateStaged();
    for (const [id, walker] of this.cast) {
      walker.update(dtMs, this.speedOf(id));
      const hasLeft =
        id === story?.person &&
        !story.staysAround &&
        walker.x === story.leavesTo &&
        this.current.morning.isMainDone;
      if (hasLeft) this.cast.delete(id);
    }
  }

  /** 다 온 사람은 자리를 지키고, 다 떠난 사람은 골목에서 사라진다 */
  private updateStaged(): void {
    for (const [id, { role, x }] of this.staged) {
      if (this.cast.get(id)?.isWalking) continue;
      if (role === 'entering') this.staged.set(id, { role: 'staying', x });
      if (role !== 'leaving') continue;
      this.staged.delete(id);
      this.cast.delete(id);
    }
  }

  private speedOf(id: CastId): number {
    if (id === 'bori') {
      return this.rescueX === null
        ? Math.max(WALK_SPEED.follow, this.minguSpeed)
        : WALK_SPEED.rescue;
    }
    if (id !== this.story?.person) {
      return this.isLeaving(id) ? WALK_SPEED.leave : WALK_SPEED.enter;
    }
    return this.happening?.target.kind === 'main' ? WALK_SPEED.together : WALK_SPEED.leave;
  }

  /** 멀리 있으면 달려오다 싸움이 끝나 버리니, 민구 등 뒤 화면 바로 밖에서부터 달려온다 */
  private callBori(): void {
    const { bori, mingu, rescueX } = this;
    if (!bori || rescueX === null) return;
    const behindX = mingu.x - mingu.heading * ENTER_DISTANCE;
    if (Math.abs(bori.x - mingu.x) > ENTER_DISTANCE) bori.moveTo(behindX);
    bori.walkTo(rescueX);
  }

  /** 짖을 때는 민구를 보고, 도와주러 왔을 때는 상대를 본다 */
  private updateBori(): void {
    const { bori, doing, mingu } = this;
    if (this.rescueX === null && this.isBoriFriend) this.followMingu();
    if (!bori || bori.isWalking || !this.isBoriBarking) return;
    bori.face(this.rescueX !== null && doing.kind === 'fight' ? this.xOf(doing.foe) : mingu.x);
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

/** 그 능력치가 정말 올랐으면 그대로, 이미 끝까지 올라 있었으면 null */
function raisedFrom(before: Journey, after: Journey, id: AbilityId): AbilityId | null {
  return after.abilities[id] > before.abilities[id] ? id : null;
}

/** 대본에 적은 자리를 하나씩 꺼낸다 */
function stagePlaces(xs: Extract<StageDirection, { readonly kind: 'gather' }>['xs']) {
  return STAGE_IDS.flatMap((id): [StageId, number][] => {
    const x = xs[id];
    return x === undefined ? [] : [[id, x]];
  });
}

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
