import type { AbilityId } from '../../data/abilities';
import { BREW_GAMES } from '../../data/alley/brewing';
import { ERRANDS } from '../../data/alley/errands';
import {
  PUSH_GAMES,
  RUN_GAME,
  TIMING_GAMES,
  type AlleyGameId,
  type PushGameId,
  type TimingGameId,
} from '../../data/alley/games';
import type { GangId, StoryPersonId } from '../../data/alley/cast';
import { FAVORS, type FavorId } from '../../data/alley/favors';
import { FIGHTS, type DodgeMove } from '../../data/alley/fights';
import { MAIN_STORIES, type MainStory } from '../../data/alley/mainStories';
import { FRIEND_IDS, type FriendId } from '../../data/alley/neighbors';
import { GREETER_IDS, GREETING, type GreeterId } from '../../data/alley/praises';
import { PREP_IDS, type PrepId } from '../../data/alley/prep';
import { ROOMS, type Room, type RoomId, type RoomPlace } from '../../data/alley/rooms';
import { RUMORS, type RumorId } from '../../data/alley/rumors';
import {
  say,
  type AlleyEvent,
  type AlleyLine,
  type AlleyOutcome,
  type GiftId,
} from '../../data/alley/script';
import { RESIDENT_IDS, RESIDENT_XS } from '../../data/alley/smallTalk';
import {
  ALLEY_PLACES,
  BORI,
  FEAR_DISTANCES,
  KITTEN_REST_X,
  PASSERBY,
  PASSERSBY,
  REACH,
  SKIPPED_MS,
  STANDOFF_FEAR,
  WALK_RANGE,
  WALK_SPEED,
} from '../../data/alley/street';
import { boriRestX, followMingu, rushToHelp } from './boriWalk';
import { BrewGame, type BrewVerdict } from './brewGame';
import { asideX, besideX } from './elbowRoom';
import { EventRun, type AlleyMoment } from './eventRun';
import { FightGame, type FightEvent } from './fightGame';
import { Greetings, asGreeter, hearGreeting, isBoriProud, type StreetSpeech } from './greetings';
import { eventFor, isBoriFriend, nthOrLast, waitingStory, type TalkTarget } from './happenings';
import {
  brewTea,
  finishErrand,
  finishMainStory,
  finishPrep,
  helpableCount,
  isFirstTeaDay,
  preparedIngredient,
  teaPrice,
  todaysPrep,
  type Journey,
} from './journey';
import {
  acceptFavor,
  callerToday,
  finishHeartTalk,
  hasUnheardFavor,
  hearFavor,
  heartsOf,
} from './neighbors';
import { passAllBy, passFor, type Passerby, type Threat } from './passerby';
import { startPrep, type PrepEvent, type PrepRun } from './prepGame';
import { PushGame } from './pushGame';
import { hearRumor } from './rumors';
import { RunGame } from './runGame';
import { guestsIn, roomSpots, streetSpots, talksWith, type Spot, type StrollTarget } from './spots';
import { StreetCast, type CastId } from './streetCast';
import { TimingGame } from './timingGame';
import { Walker, type Heading } from './walker';

/** 민구가 지금 하고 있는 것 */
export type Activity =
  | { readonly kind: 'free' }
  /** 입간판을 내놓기 전에 오늘의 준비를 살펴본다 */
  | { readonly kind: 'prepare' }
  | Exclude<AlleyMoment, { readonly kind: 'play' | 'fight' | 'leave' | 'bundle' }>
  | { readonly kind: 'fight'; readonly foe: GangId; readonly game: FightGame }
  | { readonly kind: 'push'; readonly id: PushGameId; readonly game: PushGame }
  | { readonly kind: 'timing'; readonly id: TimingGameId; readonly game: TimingGame }
  | { readonly kind: 'run'; readonly game: RunGame }
  | { readonly kind: 'brew'; readonly game: BrewGame }
  /** 재료를 손질한다 */
  | { readonly kind: 'cook'; readonly run: PrepRun };

const HANDS_ON_KINDS = ['fight', 'push', 'timing', 'run', 'brew', 'cook'] as const;
/** 손으로 하는 것. 건너뛰면 여기서 한 번 멈춘다 */
type HandsOn = Extract<Activity, { readonly kind: (typeof HANDS_ON_KINDS)[number] }>;

/** 화면이 소리를 내거나 잠깐 보여 줄 일 */
export type StrollEvent =
  | { readonly type: 'rewarded'; readonly gain: AbilityId | null; readonly gift: GiftId | null }
  /** 이웃의 부탁을 맡았다 */
  | { readonly type: 'promised'; readonly favor: FavorId }
  /** 오늘의 소문을 들었다 */
  | { readonly type: 'rumored'; readonly rumor: RumorId }
  /** 이웃의 하트가 하나 찼다. count는 이제 몇 개인지 */
  | { readonly type: 'befriended'; readonly friend: FriendId; readonly count: number }
  /** 싸움에서 한 대도 안 맞았다. 이미 끝까지 올라서 더 오를 것이 없으면 gain은 null이다 */
  | { readonly type: 'flawless'; readonly gain: AbilityId | null }
  | { readonly type: 'pushed' | 'hit' | 'missed' | 'jumped' | 'splashed' | 'barked' }
  | { readonly type: 'ducked' | FightEvent }
  /** 건물에 들어가거나 나왔다 */
  | { readonly type: 'moved' }
  /** 건너뛰어서 자리와 하는 일이 한꺼번에 바뀌었다 */
  | { readonly type: 'skipped' }
  /** 찻물이 한 단계 짙어졌다. shade는 몇 번째 빛깔인지 */
  | { readonly type: 'steeped'; readonly shade: number }
  | { readonly type: 'poured'; readonly verdict: BrewVerdict }
  /** 다 우려서 통에 담았다. price는 오늘 냉차 한 잔 값 */
  | { readonly type: 'brewed'; readonly isFirst: boolean; readonly price: number }
  | { readonly type: PrepEvent }
  /** 재료를 다 손질했다. bonus는 그 재료가 든 케이크에 더 받는 돈 */
  | {
      readonly type: 'prepped';
      readonly id: PrepId;
      readonly stars: number;
      readonly bonus: number;
    };

interface Happening {
  readonly run: EventRun;
  /** 메인 이야기인지, 어떤 동네 일인지, 그냥 나누는 말인지 */
  readonly target: TalkTarget;
  /** 이 이야기에서 어제 장사 이야기를 먼저 꺼내는 이웃. 없으면 null */
  readonly greeter: GreeterId | null;
}

/** 건물 안에 들어가 있는 동안. 골목은 그대로 멈춰서 기다린다 */
interface Visit {
  readonly room: RoomId;
  readonly mingu: Walker;
}

const FREE: Activity = { kind: 'free' };

/**
 * 아침 골목 산책 한 번. 민구와 이웃이 어디 있고 무슨 일이 벌어지는지 모두 여기서 정한다.
 * 화면은 이걸 보고 그리기만 해서, 돌려서 새로 만들어도 하던 일이 그대로 이어진다
 */
export class Stroll {
  private readonly outdoorMingu: Walker;
  private visit: Visit | null = null;
  private current: Journey;
  private readonly cast: StreetCast;
  private people: readonly Passerby[];
  private happening: Happening | null = null;
  private isMinguHoldingBundle = false;
  /** 이번 이야기의 싸움을 한 대도 안 맞고 이겼는지 */
  private isFlawless = false;
  /** 방금 우린 차에서 한 번에 맞춘 잔 수 */
  private perfectCups = 0;
  /** 방금 손질하고 받은 별 */
  private prepStars = 0;
  private doing: Activity = FREE;
  /** 걸어가서 할 것. 다른 데로 걸으면 잊는다 */
  private pending: StrollTarget | null = null;
  private wasBarking = false;
  /** 민구가 코앞에 있는 동안 서먹한 보리가 꼬리를 흔든 시간. 민구가 안 보일 만큼 멀어지면 0이다 */
  private boriWaggedMs = 0;
  /** 이웃이 어제 장사를 두고 걸어가는 민구에게 하는 말 */
  private readonly greetings = new Greetings();
  private events: StrollEvent[] = [];

  constructor(journey: Journey) {
    this.current = journey;
    this.outdoorMingu = new Walker(ALLEY_PLACES.shop, WALK_RANGE);
    const { waitingStory: story } = this;
    this.cast = new StreetCast(this.outdoorMingu, this.story, story !== null, callerToday(journey));
    this.people = PASSERSBY.map(({ x, heading }) => {
      return { x, heading, isScared: false, isWalking: true };
    });

    this.seatBori();
    // 첫날에는 새미가 가게 앞에서 먼저 말을 건다
    if (story && Math.abs(story.x - this.mingu.x) <= REACH) this.begin({ kind: 'main' });
  }

  get journey(): Journey {
    return this.current;
  }

  /** 건물 안에 있으면 그 안의 좌표로 센다 */
  get mingu(): Walker {
    return this.visit?.mingu ?? this.outdoorMingu;
  }

  /** 지금 들어가 있는 건물. 골목이면 null */
  get room(): RoomId | null {
    return this.visit?.room ?? null;
  }

  get activity(): Activity {
    return this.doing;
  }

  /** 지금 골목에 나와 있는 이웃. 볼일을 마치고 떠난 사람은 없다 */
  get castNow(): ReadonlyMap<CastId, Walker> {
    return this.cast.now;
  }

  /** 차례와 수는 data/alley/street.ts의 PASSERSBY와 같다 */
  get passersby(): readonly Passerby[] {
    return this.people;
  }

  get isBoriFriend(): boolean {
    return isBoriFriend(this.current);
  }

  /** 친해진 보리는 말풍선으로 짖을 때만 짖는다. 서먹한 보리는 반가운 아침이면 꼬리를 들킨 뒤에야 짖는다 */
  get isBoriBarking(): boolean {
    const { bori, speech } = this;
    if (!bori) return false;
    if (this.rescueX !== null) return !bori.isWalking;
    if (this.isBoriFriend) return speech?.line.speaker === 'bori';
    // 민구가 지나쳐 가도 하던 시치미는 끝까지 뗀다
    if (speech?.from === 'bori') return true;
    return this.isNearBori(BORI.barkDistance) && (!this.isBoriGlad || this.isBoriCaught);
  }

  /** 앉아서 꼬리를 흔드는지. 반가운 아침이거나, 친해진 보리를 쓰다듬는 중이다 */
  get isBoriWagging(): boolean {
    if (this.bori?.isWalking !== false || this.isBoriBarking) return false;
    const { target } = this.happening ?? {};
    if (this.isBoriFriend && target?.kind === 'chat' && target.id === 'bori') return true;
    if (!this.isBoriGlad || !this.isNearBori(BORI.wagDistance)) return false;
    return this.isBoriFriend || !this.isBoriCaught;
  }

  /** 걸어가는 동안 누군가의 머리 위에 떠 있는 말. 없으면 null */
  get speech(): StreetSpeech | null {
    return this.greetings.speech;
  }

  /** 메인 이야기에 나오는 짐을 지금 누가 들었는지. 짐이 없는 날이면 null */
  get bundleHolder(): 'mingu' | StoryPersonId | null {
    const { story } = this;
    if (!story?.hasBundle || !this.cast.now.has(story.person)) return null;
    return this.isMinguHoldingBundle ? 'mingu' : story.person;
  }

  /** 지금 이야기를 나누는 사람들이 선 자리. 아직 걸어오는 사람은 설 자리로 친다. 화면이 이들을 함께 담는다 */
  get sceneXs(): readonly number[] {
    if (!this.happening) return [this.mingu.x];
    const person = this.personOf(this.happening.target);
    const lines = 'lines' in this.doing ? this.doing.lines : [];
    const speakerXs = [...this.cast.now]
      .filter(([id]) => id === person || lines.some(({ speaker }) => speaker === id))
      .map(([, { x }]) => x);
    return [this.mingu.x, ...speakerXs, ...this.cast.stagedXs];
  }

  /** 웃는 얼굴의 악당이 골목에 나와 있는지. 그동안은 음악이 바뀐다 */
  get isVillainHere(): boolean {
    return this.cast.hasVillain;
  }

  /** 볼일을 마치거나 싸움에 져서 화면 밖으로 떠나는 중인지 */
  isLeaving(id: CastId): boolean {
    return this.cast.isLeaving(id);
  }

  /** 아침마다 있는 물웅덩이 자리 */
  get puddles(): readonly number[] {
    return new RunGame(RUN_GAME, this.current.day).puddles;
  }

  /** 지금 누를 수 있는 것들. 표시가 있는 것이 앞에 온다 */
  get spots(): readonly Spot[] {
    if (this.visit) return roomSpots(this.current, this.visit.room);
    const caller = callerToday(this.current)?.person ?? null;
    return streetSpots(this.current, {
      storyPerson: this.waitingStory?.person ?? null,
      caller: caller && !this.cast.now.get(caller)?.isWalking ? caller : null,
      xOf: (id) => this.cast.xOf(id),
    });
  }

  /** 가까이 가서 말을 걸거나 만진다. 메인 이야기를 안 듣고 가게로 들어가려고 하면 먼저 들으러 간다 */
  approach(target: StrollTarget): void {
    if (this.doing !== FREE) return;
    const goal: StrollTarget = isShopDoor(target) && this.waitingStory ? { kind: 'main' } : target;
    this.mingu.walkTo(this.standXFor(goal));
    this.pending = goal;
  }

  /**
   * 보고 있는 쪽에서 가장 가까운 것에 말을 건다. 앞에 없으면 뒤에서 찾고, 손 닿는 곳에 없으면 그대로 있는다.
   * 가깝기만 따지면 방금 말하던 사람 대신 등 뒤의 문을 열고 나가 버린다
   */
  interact(): void {
    const { x: minguX, heading } = this.mingu;
    const isBehind = ({ x }: Spot): boolean => (x - minguX) * heading < 0;
    const distance = ({ x }: Spot): number => Math.abs(x - minguX);
    // 조리대 너머처럼 멀찍이 서서 말하는 사람은, 그 말하는 자리에서 손이 닿는 것으로 친다
    const reach = ({ target, x }: Spot): number =>
      Math.max(REACH, Math.abs(this.standXFor(target) - x));
    const [nearest] = this.spots
      .filter((spot) => distance(spot) <= reach(spot))
      .sort((a, b) => Number(isBehind(a)) - Number(isBehind(b)) || distance(a) - distance(b));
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
      case 'brew': {
        const verdict = this.doing.game.press();
        if (verdict) this.events.push({ type: 'poured', verdict });
        return;
      }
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

  /** 이야기나 놀이를 하는 중이라 건너뛸 것이 있는지. 받는 것이 달라지는 고르기만은 직접 골라야 한다 */
  get canSkip(): boolean {
    return this.happening !== null && !this.happening.run.isChoosingReward;
  }

  /**
   * 말과 걷기는 다음 놀이나 싸움이나 결과 고르기까지, 없으면 이야기 끝까지 한꺼번에 넘긴다.
   * 놀이와 싸움은 그것 하나만 넘기고, 거기까지 잘한 것만 친다
   */
  skip(): void {
    if (!this.canSkip) return;
    if (isHandsOn(this.doing)) {
      this.finishHandsOn(this.doing);
    } else {
      while (this.canSkip && !isHandsOn(this.doing)) this.skipMoment();
      this.cast.settle();
    }
    if (!this.visit) {
      this.seatBori();
      this.people = passFor(this.people, SKIPPED_MS, this.threat);
    }
    this.events.push({ type: 'skipped' });
  }

  /** 문을 아직 안 열고 더 둘러본다 */
  stopPreparing(): void {
    if (this.doing.kind === 'prepare') this.doing = FREE;
  }

  update(dtMs: number): void {
    this.mingu.update(dtMs, this.minguSpeed);
    if (this.visit) {
      this.updateActivity(dtMs);
      return;
    }
    this.updateCast(dtMs);
    this.updateActivity(dtMs);
    // 방금 건물에 들어갔으면 민구의 자리는 이제 방 안의 좌표다
    if (this.visit) return;
    this.watchBoriTail(dtMs);
    const spoken = this.updateGreetings(dtMs);
    this.people = passAllBy(this.people, dtMs, this.threat);
    const isBarkStarting = this.isBoriBarking && !this.wasBarking;
    if (isBarkStarting || spoken?.sound === 'bark') this.events.push({ type: 'barked' });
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
    return this.pending && isShopDoor(this.pending) ? WALK_SPEED.home : WALK_SPEED.mingu;
  }

  /** 행인이 민구와 얼마나 가까워지면 놀라고 얼마나 멀어지면 마음을 놓는지 */
  private get threat(): Threat {
    const { x: minguX } = this.mingu;
    if (this.cast.hasIntruder) return { minguX, ...STANDOFF_FEAR };
    return {
      minguX,
      fearDistance: FEAR_DISTANCES[this.current.day - 1] ?? 0,
      calmDistance: PASSERBY.calmDistance,
    };
  }

  private get bori(): Walker | null {
    return this.cast.now.get('bori') ?? null;
  }

  private isNearBori(distance: number): boolean {
    return this.bori !== null && Math.abs(this.bori.x - this.mingu.x) < distance;
  }

  /** 어제 별 셋을 다 따서 보리가 반가운지. 양아치나 한결이 와 있는 동안에는 꼬리를 흔들 틈이 없다 */
  private get isBoriGlad(): boolean {
    return isBoriProud(this.current) && !this.cast.hasIntruder;
  }

  /** 서먹한 보리가 꼬리를 흔들다가 민구에게 들켰는지 */
  private get isBoriCaught(): boolean {
    return this.boriWaggedMs >= BORI.pretendAfterMs;
  }

  /** 지금 어제 장사 이야기를 꺼낼 만큼 가까이 서 있는 이웃 */
  private get greetersNearby(): readonly GreeterId[] {
    return GREETER_IDS.filter((id) => {
      const walker = this.cast.now.get(id);
      if (!walker || walker.isWalking) return false;
      // 서먹한 보리는 꼬리를 들킨 다음에 시치미를 뗀다
      if (id === 'bori' && !this.isBoriFriend && !this.isBoriCaught) return false;
      return Math.abs(walker.x - this.mingu.x) <= GREETING.hearDistance;
    });
  }

  /** 걸어가서 할 일이 있으면 그걸 시작할 때까지 남은 시간. 말을 걸러 오는 이웃이 먼저 부르지 않는 것도 이 덕분이다 */
  private get freeMs(): number {
    if (!this.pending) return Infinity;
    return (this.mingu.distanceLeft / this.minguSpeed) * 1000;
  }

  /** 싸우다 지친 민구를 도우러 온 보리가 설 자리. 두 사람 사이다. 도울 일이 없으면 null */
  private get rescueX(): number | null {
    const { doing, mingu } = this;
    if (doing.kind !== 'fight' || !doing.game.isRescued) return null;
    return (mingu.x + this.cast.xOf(doing.foe)) / 2;
  }

  private get story(): MainStory | null {
    return MAIN_STORIES[this.current.day - 1] ?? null;
  }

  /** 아직 안 들은 오늘의 메인 이야기 */
  private get waitingStory(): MainStory | null {
    return waitingStory(this.current);
  }

  /** 골목에 선 누구와 하는 일인지. 물건만 있는 일이거나 문이거나 건물 안이면 null */
  private personOf(target: StrollTarget): CastId | null {
    switch (target.kind) {
      case 'main':
        return this.waitingStory?.person ?? null;
      case 'errand':
        return this.visit ? null : ERRANDS[target.id].from;
      case 'favor':
        return FAVORS[target.id].from;
      case 'rumor': {
        const { from } = RUMORS[target.id];
        return this.visit ? null : (RESIDENT_IDS.find((id) => id === from) ?? null);
      }
      case 'heart':
      case 'chat':
        return target.id;
      default:
        return null;
    }
  }

  private standXFor(target: StrollTarget): number {
    switch (target.kind) {
      case 'enter':
        return ROOMS[target.id].doorX;
      case 'exit':
        return this.roomInside?.exit.standX ?? this.mingu.x;
      case 'open':
        return this.roomInside?.sign?.standX ?? this.mingu.x;
      case 'errand': {
        const { x, standX } = ERRANDS[target.id];
        return standX ?? besideX(x, this.mingu.x, this.takenXs);
      }
    }
    const guest = this.guestFor(target);
    if (guest) return guest.standX;
    const person = this.personOf(target);
    return person ? besideX(this.cast.xOf(person), this.mingu.x, this.takenXs) : this.mingu.x;
  }

  /** 들어가 있는 건물. 골목이면 null */
  private get roomInside(): Room | null {
    return this.visit && ROOMS[this.visit.room];
  }

  /** 건물 안에서 말을 걸거나 함께 일할 사람이 있는 자리. 건물 안의 사람을 누른 것이 아니면 null */
  private guestFor(target: StrollTarget): RoomPlace | null {
    if (!this.visit) return null;
    const wanted = partnerOf(target);
    return guestsIn(this.visit.room).find(({ id }) => id === wanted) ?? null;
  }

  /**
   * 서 있으면 겹쳐 보이는 것들의 자리. 걷는 사람은 곧 지나가고, 친해진 보리는 알아서 비켜 앉는다.
   * 다만 볼일이 있어 걸어 나오는 이웃은 거기에 계속 서 있을 사람이라 설 자리를 비워 둔다
   */
  private get takenXs(): readonly number[] {
    if (this.visit) return guestsIn(this.visit.room).map(({ x }) => x);
    const standing = [...this.cast.now]
      .filter(([id, walker]) => !walker.isWalking && !(id === 'bori' && this.isBoriFriend))
      .map(([, { x }]) => x);
    const kittenXs = this.current.doneErrands.includes('kitten') ? [KITTEN_REST_X] : [];
    return [...standing, ...this.cast.comingOutXs, ...kittenXs];
  }

  private begin(target: StrollTarget): void {
    this.pending = null;
    this.mingu.stop();
    switch (target.kind) {
      case 'open':
        this.doing = { kind: 'prepare' };
        return;
      case 'enter':
        this.enter(target.id);
        return;
      case 'exit':
        this.visit = null;
        this.events.push({ type: 'moved' });
        return;
    }
    const event = eventFor(target, this.current);
    if (!event) return;
    const talker = greeterOf(target, event);
    const isMidway = this.speech?.from === talker;
    const greeting = this.greetings.takeOver(this.current, talker);
    const opened = openedWith(greeting, event, isMidway);
    this.happening = {
      run: new EventRun(opened),
      target,
      greeter: greeting.length > 0 ? talker : null,
    };
    if (this.personOf(target) === 'bori') {
      // 말을 걸면 바로 들킨다. 첫마디로 짖는 대화면 그 소리로 충분해서 한 번 더 짖지 않는다
      this.boriWaggedMs = BORI.pretendAfterMs;
      this.wasBarking ||= firstLinesOf(opened)[0]?.sound === 'bark';
    }
    this.faceEachOther(target);
    this.enterMoment();
  }

  private enter(room: RoomId): void {
    const { enterX, exit, walkRange } = ROOMS[room];
    // 문을 등지고 들어온다
    const heading = enterX > exit.x ? 1 : -1;
    this.visit = { room, mingu: new Walker(enterX, walkRange, heading) };
    this.greetings.interrupt();
    this.events.push({ type: 'moved' });
  }

  private faceEachOther(target: Happening['target']): void {
    const person = this.personOf(target);
    const guest = this.guestFor(target);
    if (person) {
      this.mingu.face(this.cast.xOf(person));
      this.cast.now.get(person)?.face(this.mingu.x);
    } else if (target.kind === 'errand') {
      this.mingu.face(ERRANDS[target.id].x);
    } else if (guest) {
      this.mingu.face(guest.x);
    }
  }

  private nextMoment(): void {
    this.happening?.run.next();
    this.enterMoment();
  }

  /** 말 한 자리나 걷기 하나를 넘긴다 */
  private skipMoment(): void {
    if (this.doing.kind === 'choose') {
      // 받는 것은 어느 쪽이든 같아서 첫 번째로 답한 것으로 한다
      this.choose(0);
      return;
    }
    if (this.doing.kind === 'walk' || this.doing.kind === 'gather') {
      this.mingu.arrive();
      this.cast.arrive();
    }
    this.nextMoment();
  }

  /** 놀이나 싸움을 마치고 얼마나 잘했는지 적어 둔다. 도중에 건너뛴 싸움은 잘 싸운 것으로 치지 않는다 */
  private finishHandsOn(doing: HandsOn): void {
    switch (doing.kind) {
      case 'fight':
        this.isFlawless = doing.game.isDone && doing.game.isFlawless;
        if (doing.game.isRescued && !this.isBoriFriend) this.bori?.walkTo(RESIDENT_XS.bori);
        break;
      case 'brew':
        this.perfectCups = doing.game.perfectCount;
        break;
      case 'cook':
        this.prepStars = doing.run.game.stars;
        break;
      case 'run':
        this.mingu.moveTo(RUN_GAME.toX);
        break;
      case 'push':
      case 'timing':
    }
    this.nextMoment();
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
        this.cast.direct(now);
        this.nextMoment();
        return;
      case 'bundle':
        this.isMinguHoldingBundle = now.isMinguHolding;
        this.nextMoment();
        return;
      case 'play':
        this.doing = this.startGame(now.game);
        return;
      case 'fight':
        this.doing = { kind: 'fight', foe: now.foe, game: new FightGame(FIGHTS[now.foe]) };
        return;
      case 'gather':
        this.cast.direct(now);
        break;
      case 'walk':
        this.cast.walkTogether(ALLEY_PLACES[now.to]);
        break;
      case 'talk':
      case 'choose':
    }
    this.doing = now;
  }

  private startGame(id: AlleyGameId): Activity {
    if (id === 'run') return { kind: 'run', game: new RunGame(RUN_GAME, this.current.day) };
    if (id === 'brew') {
      return { kind: 'brew', game: new BrewGame(nthOrLast(BREW_GAMES, this.current.brewCount)) };
    }
    if (isPrep(id)) return { kind: 'cook', run: startPrep(id) };
    if (isPushGame(id)) return { kind: 'push', id, game: new PushGame(PUSH_GAMES[id]) };
    return { kind: 'timing', id, game: new TimingGame(TIMING_GAMES[id]) };
  }

  private finish(happening: Happening): void {
    const before = this.current;
    const { greeter } = happening;
    this.happening = null;
    this.doing = FREE;
    if (greeter) this.current = hearGreeting(before, greeter);
    this.record(happening);
    for (const friend of FRIEND_IDS) {
      const count = heartsOf(this.current, friend);
      if (count > heartsOf(before, friend)) this.events.push({ type: 'befriended', friend, count });
    }
  }

  /** 방금 마친 일을 기록에 적고, 화면에 알릴 것을 남긴다 */
  private record({ run, target }: Happening): void {
    const { story } = this;
    if (target.kind === 'main') {
      if (story) this.cast.sendOff(story);
      const before = this.current;
      this.current = finishMainStory(before, this.isFlawless);
      if (this.isFlawless) {
        this.events.push({ type: 'flawless', gain: raisedFrom(before, this.current, 'stamina') });
      }
      const caller = callerToday(this.current);
      if (caller) this.cast.bringOut(caller);
      return;
    }
    if (target.kind === 'favor') {
      this.answerFavor(target.id, run.outcome);
      return;
    }
    if (target.kind === 'heart') {
      this.current = finishHeartTalk(this.current, target.id);
      return;
    }
    if (target.kind === 'rumor') {
      this.current = hearRumor(this.current, target.id);
      this.events.push({ type: 'rumored', rumor: target.id });
      return;
    }
    if (target.kind === 'prep') {
      this.current = finishPrep(this.current, this.prepStars);
      const id = todaysPrep(this.current);
      const bonus = preparedIngredient(this.current)?.bonus ?? 0;
      if (id) this.events.push({ type: 'prepped', id, stars: this.prepStars, bonus });
      return;
    }
    // 능력치가 모자라 돌아선 일과 그냥 나눈 말에는 결과가 없다
    if (target.kind !== 'errand' || !run.outcome) return;
    const { gain, gift } = run.outcome;
    const before = this.current;
    this.current = finishErrand(before, target.id, { gain, gift });
    if (target.id === 'brew') {
      this.current = brewTea(this.current, this.perfectCups);
      const isFirst = isFirstTeaDay(this.current);
      this.events.push({ type: 'brewed', isFirst, price: teaPrice(this.current) ?? 0 });
      return;
    }
    this.events.push({
      type: 'rewarded',
      gain: gain && raisedFrom(before, this.current, gain),
      gift,
    });
  }

  /** 부탁을 맡거나 미뤘다. 이미 한 번 미뤘던 부탁이면 그 이웃과 나눌 다른 이야기를 바로 이어서 한다 */
  private answerFavor(id: FavorId, outcome: AlleyOutcome | null): void {
    const wasHeard = this.current.morning.heardFavors.includes(id);
    this.current = hearFavor(this.current, id);
    if (outcome?.favor === id) {
      this.current = acceptFavor(this.current, id);
      this.events.push({ type: 'promised', favor: id });
      return;
    }
    if (outcome?.errand) {
      this.begin({ kind: 'errand', id: outcome.errand });
      return;
    }
    const next = talksWith(this.current, FAVORS[id].from).find(({ target }) => {
      // 도울 일은 횟수를 써서 저절로 시작하지 않는다. 부탁을 듣고 고를 때 따로 고른다
      return target.kind !== 'favor' && target.kind !== 'errand';
    });
    if (wasHeard && next) this.begin(next.target);
  }

  private updateActivity(dtMs: number): void {
    const { doing } = this;
    switch (doing.kind) {
      case 'free':
        if (this.mingu.isWalking) return;
        if (this.pending) {
          this.begin(this.pending);
          return;
        }
        // 아무 데나 멈춰 섰는데 누구와 겹치면 한 걸음 비킨다
        this.mingu.walkTo(asideX(this.mingu.x, this.takenXs) ?? this.mingu.x);
        return;
      case 'walk': {
        const isArrived = !this.mingu.isWalking && !this.cast.partner?.isWalking;
        if (isArrived && doing.lines.length === 0) this.nextMoment();
        return;
      }
      case 'gather':
        if (this.cast.isEntering) return;
        this.cast.faceScene();
        this.nextMoment();
        return;
      case 'fight': {
        for (const type of doing.game.update(dtMs)) {
          this.events.push({ type });
          const { bori, rescueX } = this;
          if (type === 'rescued' && bori && rescueX !== null) rushToHelp(bori, this.mingu, rescueX);
        }
        if (doing.game.isDone) this.finishHandsOn(doing);
        return;
      }
      case 'push':
      case 'timing':
        doing.game.update(dtMs);
        if (doing.game.isDone) this.finishHandsOn(doing);
        return;
      case 'brew':
        for (const event of doing.game.update(dtMs)) {
          this.events.push(
            event === 'deeper'
              ? { type: 'steeped', shade: doing.game.shade }
              : { type: 'poured', verdict: event },
          );
        }
        if (doing.game.isDone) this.finishHandsOn(doing);
        return;
      case 'cook': {
        const { game } = doing.run;
        for (const type of game.update(dtMs)) this.events.push({ type });
        if (game.isDone) this.finishHandsOn(doing);
        return;
      }
      case 'run': {
        if (doing.game.update(dtMs)) this.events.push({ type: 'splashed' });
        this.mingu.moveTo(doing.game.x);
        this.mingu.face(doing.game.x + doing.game.heading);
        if (doing.game.isDone) this.finishHandsOn(doing);
      }
    }
  }

  /** 민구가 코앞에서 꼬리를 볼 수 있을 때만 센다. 다른 이야기를 하는 동안에는 못 본다 */
  private watchBoriTail(dtMs: number): void {
    if (!this.isNearBori(BORI.wagDistance)) this.boriWaggedMs = 0;
    const isSeen = this.doing.kind === 'free' && this.isNearBori(BORI.barkDistance);
    if (isSeen && this.isBoriWagging) this.boriWaggedMs += dtMs;
  }

  /** 새로 뜬 말풍선의 말을 돌려준다. 이야기나 놀이를 하는 동안에는 아무도 부르지 않는다 */
  private updateGreetings(dtMs: number): AlleyLine | null {
    if (this.doing.kind !== 'free') return null;
    const event = this.greetings.update(dtMs, this.current, this.greetersNearby, this.freeMs);
    if (event?.type === 'finished') this.current = hearGreeting(this.current, event.from);
    return event?.type === 'spoke' ? event.line : null;
  }

  private updateCast(dtMs: number): void {
    this.updateBori();
    this.cast.update(dtMs, {
      boriSpeed:
        this.rescueX === null ? Math.max(WALK_SPEED.follow, this.minguSpeed) : WALK_SPEED.rescue,
      isInStory: this.happening?.target.kind === 'main',
    });
    if (this.story && this.current.morning.isMainDone) this.cast.dismiss(this.story);
  }

  /** 친해진 보리를 민구 곁의 빈자리에 바로 앉힌다 */
  private seatBori(): void {
    const { bori, mingu } = this;
    if (!bori || !this.isBoriFriend) return;
    bori.moveTo(boriRestX(mingu, this.takenXs));
    bori.face(mingu.x);
  }

  /** 짖을 때는 민구를 보고, 도와주러 왔을 때는 상대를 본다 */
  private updateBori(): void {
    const { bori, doing, mingu } = this;
    if (!bori) return;
    if (this.rescueX === null && this.isBoriFriend) followMingu(bori, mingu, this.takenXs);
    if (bori.isWalking || !this.isBoriBarking) return;
    const isHelping = this.rescueX !== null && doing.kind === 'fight';
    bori.face(isHelping ? this.cast.xOf(doing.foe) : mingu.x);
  }
}

/** 그 능력치가 정말 올랐으면 그대로, 이미 끝까지 올라 있었으면 null */
function raisedFrom(before: Journey, after: Journey, id: AbilityId): AbilityId | null {
  return after.abilities[id] > before.abilities[id] ? id : null;
}

function isHandsOn(activity: Activity): activity is HandsOn {
  return HANDS_ON_KINDS.some((kind) => kind === activity.kind);
}

/** 누른 것이 누구와 하는 일인지. 메인 이야기나 문이나, 물건만 있는 일이면 null */
function partnerOf(target: StrollTarget): string | null {
  switch (target.kind) {
    case 'errand':
      return ERRANDS[target.id].from;
    case 'favor':
      return FAVORS[target.id].from;
    case 'rumor':
      return RUMORS[target.id].from;
    case 'prep':
      return 'saemi';
    case 'heart':
    case 'chat':
    case 'guest':
      return target.id;
    default:
      return null;
  }
}

/**
 * 말을 걸면 어제 장사 이야기부터 꺼낼 이웃. 간판이나 트럭처럼 물건을 눌러도 먼저 말하는 이웃이 있으면 그 이웃이다.
 * 메인 이야기와 차를 배우는 이야기는 바로 시작하고, 어제 장사 이야기는 마친 뒤에 말을 걸면 한다
 */
function greeterOf(target: TalkTarget, event: AlleyEvent): GreeterId | null {
  if (target.kind === 'main') return null;
  if (target.kind === 'errand' && ERRANDS[target.id].room !== null) return null;
  return asGreeter(partnerOf(target) ?? firstLinesOf(event)[0]?.speaker ?? null);
}

/**
 * 이야기 앞에 어제 장사 이야기를 붙인다. 지문으로 장면부터 그리는 이야기면 첫마디 바로 앞에 끼운다.
 * 듣던 중이면(isMidway) 묻고 답하던 사이가 지문으로 갈라지지 않게 듣던 말부터 마저 한다
 */
function openedWith(
  greeting: readonly AlleyLine[],
  event: AlleyEvent,
  isMidway: boolean,
): AlleyEvent {
  if (greeting.length === 0) return event;
  const lines = firstLinesOf(event);
  const speakingAt = lines.findIndex(({ speaker }) => speaker !== null);
  if (isMidway || speakingAt <= 0) {
    return { ...event, opening: [say(...greeting), ...event.opening] };
  }
  const opening = say(...lines.slice(0, speakingAt), ...greeting, ...lines.slice(speakingAt));
  return { ...event, opening: [opening, ...event.opening.slice(1)] };
}

/** 이야기를 여는 말들. 말로 시작하지 않으면 비어 있다 */
function firstLinesOf(event: AlleyEvent): readonly AlleyLine[] {
  const [step] = event.opening;
  return step?.kind === 'talk' ? step.lines : [];
}

/** 가게로 들어가는 문인지 */
function isShopDoor(target: StrollTarget): boolean {
  return target.kind === 'enter' && target.id === 'shop';
}

function isPrep(id: AlleyGameId): id is PrepId {
  return PREP_IDS.some((prep) => prep === id);
}

function isPushGame(id: Exclude<AlleyGameId, 'run' | 'brew' | PrepId>): id is PushGameId {
  return id in PUSH_GAMES;
}

/** 오늘 골목에서 더 할 일이 없는지. 그러면 가게 문을 열라고 알려 준다 */
export function isMorningOver(journey: Journey): boolean {
  return isDoneHelping(journey) && !hasUnheardFavor(journey);
}

/** 더 도울 일은 없고, 아직 안 들어 본 부탁만 남았는지 */
export function isOnlyFavorLeft(journey: Journey): boolean {
  return isDoneHelping(journey) && hasUnheardFavor(journey);
}

function isDoneHelping(journey: Journey): boolean {
  return journey.morning.isMainDone && helpableCount(journey) === 0;
}
