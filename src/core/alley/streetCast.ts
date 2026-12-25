import { INTRUDER_IDS, STAGE_IDS, VILLAIN_ID, type StageId } from '../../data/alley/cast';
import type { Caller } from '../../data/alley/favors';
import type { MainStory } from '../../data/alley/mainStories';
import type { StageDirection } from '../../data/alley/script';
import { RESIDENT_IDS, RESIDENT_XS, type ResidentId } from '../../data/alley/smallTalk';
import {
  ALLEY_PLACES,
  ALLEY_WIDTH,
  ENTER_DISTANCE,
  OFFSTAGE,
  TALK_DISTANCE,
  WALK_SPEED,
} from '../../data/alley/street';
import { Walker } from './walker';

/** 자리를 지키거나 이야기를 하러 나온 사람과 동물 */
export type CastId = ResidentId | StageId;

/** 이야기 도중에 옮겨 다니는 사람이 지금 하고 있는 것 */
type StageRole = 'entering' | 'staying' | 'leaving';

const CAST_RANGE = { min: -OFFSTAGE, max: ALLEY_WIDTH + OFFSTAGE } as const;

/** 민구 말고 골목에 나와 있는 이웃과 동물. 누가 어디 서 있고, 대본대로 어디로 옮겨 가는지 맡는다 */
export class StreetCast {
  private readonly walkers = new Map<CastId, Walker>();
  /** 이야기 도중에 나타난 사람들. 함께 걷던 사람도 자리를 옮기면 여기 들어온다 */
  private readonly staged = new Map<StageId, { readonly role: StageRole; readonly x: number }>();
  /** 볼일이 있어 걸어 나오는 중인 이웃. 다 왔으면 null */
  private comingOut: Caller | null = null;

  constructor(
    private readonly mingu: Walker,
    /** 오늘의 메인 이야기. 이미 들었어도 떠나는 사람을 알아보려고 받는다 */
    private readonly story: MainStory | null,
    isStoryWaiting: boolean,
    /** 이미 볼일이 있어 나와 있는 이웃 */
    caller: Caller | null,
  ) {
    for (const id of RESIDENT_IDS) {
      this.walkers.set(id, new Walker(RESIDENT_XS[id], CAST_RANGE, -1));
    }
    if (story && isStoryWaiting) {
      this.walkers.set(story.person, new Walker(story.x, CAST_RANGE, -1));
    }
    if (caller) {
      const walker = new Walker(caller.x, CAST_RANGE);
      walker.face(caller.looksAtX);
      this.walkers.set(caller.person, walker);
    }
  }

  /** 볼일을 마치고 떠난 사람은 없다 */
  get now(): ReadonlyMap<CastId, Walker> {
    return this.walkers;
  }

  /** 메인 이야기를 함께 하는 사람 */
  get partner(): Walker | null {
    return (this.story && this.walkers.get(this.story.person)) ?? null;
  }

  /** 이야기에 불려 나온 사람들이 선 자리. 아직 걸어오는 사람은 설 자리로 치고, 떠나는 사람은 뺀다 */
  get stagedXs(): readonly number[] {
    return [...this.staged.values()].filter(({ role }) => role !== 'leaving').map(({ x }) => x);
  }

  /** 볼일이 있어 걸어 나오는 이웃이 설 자리 */
  get comingOutXs(): readonly number[] {
    return this.comingOut ? [this.comingOut.x] : [];
  }

  get isEntering(): boolean {
    return [...this.staged.values()].some(({ role }) => role === 'entering');
  }

  /** 이야기 도중에 끼어든 사람이 있는지. 떠나는 뒷모습이 사라질 때까지 친다 */
  get hasIntruder(): boolean {
    return INTRUDER_IDS.some((id) => this.staged.has(id));
  }

  /** 끼어든 사람이 웃는 얼굴의 악당인지 */
  get hasVillain(): boolean {
    return this.staged.has(VILLAIN_ID);
  }

  xOf(id: CastId): number {
    return this.walkers.get(id)?.x ?? ALLEY_PLACES.shop;
  }

  /** 볼일을 마치거나 싸움에 져서 화면 밖으로 떠나는 중인지 */
  isLeaving(id: CastId): boolean {
    return [...this.staged].some(([staged, { role }]) => staged === id && role === 'leaving');
  }

  /** 대본에 적힌 대로 사람을 부르거나 보낸다 */
  direct(direction: Exclude<StageDirection, { readonly kind: 'bundle' }>): void {
    if (direction.kind === 'gather') {
      for (const [id, x] of stagePlaces(direction.xs)) {
        this.walkerOnStage(id, x).walkTo(x);
        this.staged.set(id, { role: 'entering', x });
      }
      return;
    }
    for (const id of direction.who) {
      const { x } = this.walkerOnStage(id, this.mingu.x);
      const awayX = x < this.mingu.x ? CAST_RANGE.min : CAST_RANGE.max;
      this.walkers.get(id)?.walkTo(awayX);
      this.staged.set(id, { role: 'leaving', x: awayX });
    }
    this.faceScene();
  }

  /** 다 모이거나 누가 떠나면 민구와 서로 마주 본다. 막아선 사람이 있으면 민구는 그쪽을 본다 */
  faceScene(): void {
    const { partner, story } = this;
    const others = [...this.staged].filter(([id, { role }]) => {
      return role !== 'leaving' && id !== story?.person;
    });
    const [foe] = others;
    const facedX = foe?.[1].x ?? partner?.x;
    if (facedX !== undefined) this.mingu.face(facedX);
    for (const [id] of others) this.walkers.get(id)?.face(this.mingu.x);
    partner?.face(foe?.[1].x ?? this.mingu.x);
  }

  /** 함께 가는 사람이 한 걸음 앞선다 */
  walkTogether(goalX: number): void {
    const ahead = goalX >= this.mingu.x ? TALK_DISTANCE : -TALK_DISTANCE;
    this.mingu.walkTo(goalX);
    this.partner?.walkTo(goalX + ahead);
  }

  /** 걸어오던 사람과 함께 걷던 사람을 설 자리에 바로 세우고 마주 보게 한다 */
  arrive(): void {
    this.partner?.arrive();
    this.settle();
    this.faceScene();
  }

  /** 걸어오던 사람은 설 자리에 서고, 떠나던 사람은 이미 떠난 것으로 한다 */
  settle(): void {
    for (const id of this.staged.keys()) this.walkers.get(id)?.arrive();
    this.updateStaged();
    if (this.comingOut) this.walkers.get(this.comingOut.person)?.arrive();
    this.welcomeCaller();
  }

  /** 메인 이야기가 끝나서 함께 있던 사람이 갈 데로 간다 */
  sendOff({ person, leavesTo }: MainStory): void {
    this.walkers.get(person)?.walkTo(leavesTo);
    this.staged.delete(person);
  }

  /** 볼일이 있는 이웃이 골목 끝에서 걸어 나온다 */
  bringOut(caller: Caller): void {
    const walker = new Walker(caller.x + ENTER_DISTANCE, CAST_RANGE, -1);
    walker.walkTo(caller.x);
    this.walkers.set(caller.person, walker);
    this.comingOut = caller;
  }

  /** boriSpeed는 민구를 따라다니는 보리의 빠르기. 이야기를 하는 중이면 함께 있는 사람은 민구와 나란히 걷는다 */
  update(
    dtMs: number,
    { boriSpeed, isInStory }: { readonly boriSpeed: number; readonly isInStory: boolean },
  ): void {
    this.updateStaged();
    for (const [id, walker] of this.walkers) {
      walker.update(dtMs, id === 'bori' ? boriSpeed : this.speedOf(id, isInStory));
    }
    this.welcomeCaller();
  }

  /** 메인 이야기를 마치고 갈 데까지 간 사람은 골목에서 사라진다 */
  dismiss({ person, staysAround, leavesTo }: MainStory): void {
    if (!staysAround && this.walkers.get(person)?.x === leavesTo) this.walkers.delete(person);
  }

  /** 골목에 없던 사람은 설 자리에서 민구 반대쪽으로 떨어진 데서 걸어온다 */
  private walkerOnStage(id: StageId, x: number): Walker {
    const found = this.walkers.get(id);
    if (found) return found;
    const side = x < this.mingu.x ? -1 : 1;
    const walker = new Walker(x + side * ENTER_DISTANCE, CAST_RANGE);
    this.walkers.set(id, walker);
    return walker;
  }

  /** 볼일이 있어 나온 이웃이 다 왔으면 볼일이 있는 데를 바라본다 */
  private welcomeCaller(): void {
    const { comingOut } = this;
    const walker = comingOut && this.walkers.get(comingOut.person);
    if (!walker || walker.isWalking) return;
    walker.face(comingOut.looksAtX);
    this.comingOut = null;
  }

  /** 다 온 사람은 자리를 지키고, 다 떠난 사람은 골목에서 사라진다 */
  private updateStaged(): void {
    for (const [id, { role, x }] of this.staged) {
      if (this.walkers.get(id)?.isWalking) continue;
      if (role === 'entering') this.staged.set(id, { role: 'staying', x });
      if (role !== 'leaving') continue;
      this.staged.delete(id);
      this.walkers.delete(id);
    }
  }

  private speedOf(id: CastId, isInStory: boolean): number {
    if (id !== this.story?.person) {
      if (!this.isLeaving(id)) return WALK_SPEED.enter;
      return id === VILLAIN_ID ? WALK_SPEED.saunter : WALK_SPEED.leave;
    }
    return isInStory ? WALK_SPEED.together : WALK_SPEED.leave;
  }
}

/** 대본에 적은 자리를 하나씩 꺼낸다 */
function stagePlaces(xs: Extract<StageDirection, { readonly kind: 'gather' }>['xs']) {
  return STAGE_IDS.flatMap((id): [StageId, number][] => {
    const x = xs[id];
    return x === undefined ? [] : [[id, x]];
  });
}
