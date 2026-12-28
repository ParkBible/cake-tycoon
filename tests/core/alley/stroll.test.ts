import { describe, expect, it } from 'vitest';
import { SCREEN_SIZES, STORY_STAGE_SCALE } from '../../../src/config';
import {
  NEW_JOURNEY,
  finishErrand,
  finishMainStory,
  teaPrice,
  type Journey,
} from '../../../src/core/alley/journey';
import type { StrollTarget } from '../../../src/core/alley/spots';
import { Stroll, isMorningOver, isOnlyFavorLeft } from '../../../src/core/alley/stroll';
import type { Stars } from '../../../src/core/scoring';
import { MAX_ABILITY, STARTING_ABILITIES } from '../../../src/data/abilities';
import { BREW_WISHES } from '../../../src/data/alley/brewing';
import { INTRUDER_IDS } from '../../../src/data/alley/cast';
import { ERRANDS, ERRAND_IDS, type ErrandId } from '../../../src/data/alley/errands';
import {
  CALLERS,
  FAVOR_IDS,
  HELP_INSTEAD_LABEL,
  LATER_LABELS,
  type FavorId,
} from '../../../src/data/alley/favors';
import { DODGE_FOR } from '../../../src/data/alley/fights';
import { RUN_GAME } from '../../../src/data/alley/games';
import { LAST_ALLEY_DAY } from '../../../src/data/alley/mainStories';
import {
  BORI_PRAISES,
  PRAISES,
  type GreeterId,
  type PraiserId,
} from '../../../src/data/alley/praises';
import { PREP_BY_DAY } from '../../../src/data/alley/prep';
import { ROOMS, TEA_DRINKER_IDS, type RoomId } from '../../../src/data/alley/rooms';
import type { AlleyLine } from '../../../src/data/alley/script';
import { RESIDENT_IDS, RESIDENT_XS, SMALL_TALK } from '../../../src/data/alley/smallTalk';
import {
  ALLEY_PLACES,
  ALLEY_WIDTH,
  BORI,
  ELBOW_ROOM,
  FIGHT_DISTANCE,
  KITTEN_REST_X,
  TALK_DISTANCE,
  WALK_RANGE,
} from '../../../src/data/alley/street';
import { linesIn } from '../../support/alleyScript';
import { closestGap } from '../../support/crowd';

const STEP_MS = 1000 / 60;
/** 가로 화면에서 시작하자마자 보이는 골목의 폭 */
const FIRST_VIEW_WIDTH = SCREEN_SIZES.wide.width / STORY_STAGE_SCALE;
const NOTHING = { gain: null, gift: null } as const;
/** 메인 이야기까지 다 들은 뒤의 아침 */
const toldOn = (day: number, journey: Journey = NEW_JOURNEY): Journey =>
  finishMainStory({ ...journey, day });
const STREET_ERRAND_IDS = ERRAND_IDS.filter((id) => ERRANDS[id].room === null);
const errand = (id: ErrandId): StrollTarget => ({ kind: 'errand', id });
const SHOP_DOOR: StrollTarget = { kind: 'enter', id: 'shop' };

const isOnTheMove = ({ isWalking }: { readonly isWalking: boolean }): boolean => isWalking;

function run(stroll: Stroll, ms: number): void {
  for (let elapsed = 0; elapsed < ms; elapsed += STEP_MS) stroll.update(STEP_MS);
}

/** 대사를 넘기고, choice번째 것을 고르고, 놀이를 하고, 싸움에서는 보고 피한다 */
function goOn(stroll: Stroll, { choice = 0, isPressing = true } = {}): void {
  const { activity } = stroll;
  if (activity.kind === 'choose') stroll.choose(choice);
  else if (activity.kind !== 'fight') stroll.finishTalk();
  else if (activity.game.phase.kind === 'windup') {
    stroll.dodge(DODGE_FOR[activity.game.phase.height]);
  }
  if (isPressing) stroll.press();
}

const TOO_LONG_FRAMES = 60 * 180;

/** 하던 일이 끝날 때까지 한다. 한 프레임마다 무엇을 볼지 onFrame에 적는다 */
function playThrough(
  stroll: Stroll,
  {
    choice = 0,
    isPressing = true,
    onFrame,
  }: { choice?: number; isPressing?: boolean; onFrame?: () => void } = {},
): void {
  for (let frame = 0; frame < TOO_LONG_FRAMES; frame++) {
    const { activity } = stroll;
    if (activity.kind === 'free' && !stroll.mingu.isWalking && frame > 1) return;
    if (activity.kind === 'prepare') return;
    onFrame?.();
    if (frame % 10 === 0) goOn(stroll, { choice, isPressing });
    stroll.update(STEP_MS);
  }
  throw new Error('3분이 지나도 끝나지 않는다');
}

/** 그 일이 벌어질 때까지 한다. isIdle이면 아무것도 안 누르고 기다린다 */
function playUntil(stroll: Stroll, isThere: () => boolean, { isIdle = false } = {}): void {
  for (let frame = 0; frame < TOO_LONG_FRAMES; frame++) {
    if (isThere()) return;
    if (!isIdle && frame % 10 === 0) goOn(stroll);
    stroll.update(STEP_MS);
  }
  throw new Error('3분이 지나도 그런 일이 없다');
}

/** 걸어가서 무언가를 시작할 때까지 기다린다 */
function waitUntilBusy(stroll: Stroll): void {
  playUntil(stroll, () => stroll.activity.kind !== 'free', { isIdle: true });
}

/** 골목에서 걸어가 막 건물에 들어온 산책 */
function enterRoom(id: RoomId, journey: Journey): Stroll {
  const stroll = new Stroll(journey);
  stroll.approach({ kind: 'enter', id });
  playUntil(stroll, () => stroll.room !== null, { isIdle: true });
  stroll.drainEvents();
  return stroll;
}

/** ms 동안 어떤 행인도 이야기하는 사람과 겹치지 않는지 본다 */
function expectPassersbyKeepAway(stroll: Stroll, ms: number): void {
  for (let elapsed = 0; elapsed < ms; elapsed += STEP_MS) {
    stroll.update(STEP_MS);
    const gaps = stroll.passersby.flatMap(({ x }) =>
      stroll.sceneXs.map((sceneX) => Math.abs(sceneX - x)),
    );
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(ELBOW_ROOM);
  }
}

/** 그날의 메인 이야기를 막 시작한 산책 */
function storyOn(day: number, journey: Journey = NEW_JOURNEY): Stroll {
  const stroll = new Stroll({ ...journey, day });
  if (day > 1) stroll.approach({ kind: 'main' });
  waitUntilBusy(stroll);
  return stroll;
}

/** 자리를 지키고 선 것들 사이의 가장 가까운 거리. 졸졸 따라다니는 보리와 민구 사이는 뺀다 */
function standingGap(stroll: Stroll): number {
  if (stroll.room) {
    const guests = Object.values(ROOMS[stroll.room].guests);
    return closestGap([stroll.mingu.x, ...guests.map(({ x }) => x)]);
  }
  const xsWithout = (left: 'mingu' | 'bori'): number[] => [
    ...(left === 'mingu' ? [] : [stroll.mingu.x]),
    ...[...stroll.castNow].filter(([id]) => id !== left).map(([, { x }]) => x),
    ...(stroll.journey.doneErrands.includes('kitten') ? [KITTEN_REST_X] : []),
  ];
  const crowds = stroll.isBoriFriend
    ? [xsWithout('mingu'), xsWithout('bori')]
    : [xsWithout('bori').concat(stroll.castNow.get('bori')?.x ?? [])];
  return Math.min(...crowds.map(closestGap));
}

describe('아침 산책', () => {
  it('첫날에는 새미가 먼저 말을 걸고, 이야기를 듣는 동안에는 마음대로 못 걷는다', () => {
    const stroll = new Stroll(NEW_JOURNEY);
    expect(stroll.activity.kind).toBe('talk');
    const { x } = stroll.mingu;
    stroll.walkTo(500);
    run(stroll, 500);
    expect(stroll.mingu.x).toBe(x);
  });

  it('메인 이야기 속 걷기는 둘이 나란히 가고, 걸으면서 하던 말까지 다 들어야 넘어간다', () => {
    const stroll = new Stroll(NEW_JOURNEY);
    playUntil(stroll, () => stroll.activity.kind === 'walk');
    run(stroll, 5000);
    expect(stroll.mingu.x).toBe(ALLEY_PLACES.truck);
    expect(stroll.castNow.get('saemi')?.x).toBe(ALLEY_PLACES.truck + TALK_DISTANCE);
    expect(stroll.activity.kind).toBe('walk');
    stroll.finishTalk();
    run(stroll, 100);
    expect(stroll.activity.kind).toBe('talk');
  });

  it('걷는 도중에 말을 다 들어도 도착할 때까지 마저 걷는다', () => {
    const stroll = new Stroll(NEW_JOURNEY);
    playUntil(stroll, () => stroll.activity.kind === 'walk');
    stroll.finishTalk();
    expect(stroll.activity).toMatchObject({ kind: 'walk', lines: [] });
    run(stroll, 100);
    expect(stroll.mingu.isWalking).toBe(true);
    expect(stroll.activity.kind).toBe('walk');
  });

  it.each([
    [1, 0],
    [1, 1],
    [2, 0],
    [2, 1],
    [3, 0],
    [3, 1],
  ])('%i일차 메인 이야기에서 %i번째 대답을 골라도 끝까지 간다', (day, choice) => {
    const stroll = storyOn(day);
    playThrough(stroll, { choice });
    expect(stroll.journey.morning.isMainDone).toBe(true);
    expect(stroll.spots.some(({ mark }) => mark === 'main')).toBe(false);
    expect(stroll.spots.some(({ mark }) => mark === 'errand')).toBe(true);
  });

  it('볼일을 마친 사람과 양아치는 골목을 떠나고, 새미는 가게 앞에 남는다', () => {
    for (const day of [2, 3]) {
      const later = storyOn(day);
      playThrough(later);
      run(later, 10_000);
      const callers = CALLERS.filter((caller) => caller.day === day).map(({ person }) => person);
      expect([...later.castNow.keys()].sort()).toEqual([...RESIDENT_IDS, ...callers].sort());
    }

    const first = new Stroll(NEW_JOURNEY);
    playThrough(first);
    run(first, 10_000);
    expect(first.castNow.get('saemi')?.isWalking).toBe(false);
  });

  it('할머니의 짐은 민구가 받아서 싸우는 동안에도 들고 있다가, 헤어질 때 돌려준다', () => {
    const stroll = storyOn(2);
    expect(stroll.bundleHolder).toBe('sundeok');
    playUntil(stroll, () => stroll.activity.kind === 'walk');
    expect(stroll.bundleHolder).toBe('mingu');
    playUntil(stroll, () => stroll.activity.kind === 'fight');
    expect(stroll.bundleHolder).toBe('mingu');
    playUntil(stroll, () => stroll.isVillainHere);
    expect(stroll.bundleHolder).toBe('mingu');
    playUntil(stroll, () => stroll.bundleHolder === 'sundeok');
    expect(stroll.mingu.x).toBe(ALLEY_PLACES.bakery);
    expect(new Stroll(NEW_JOURNEY).bundleHolder).toBeNull();
  });

  it.each([
    [1, 'chan'],
    [2, 'duchil'],
    [3, 'sanggu'],
  ] as const)('%i일차에는 %s가 걸어와 마주 서서 싸우고, 지면 달아난다', (day, foe) => {
    const stroll = storyOn(day);
    expect(stroll.castNow.has(foe)).toBe(false);
    playUntil(stroll, () => stroll.activity.kind === 'fight');
    expect(stroll.activity).toMatchObject({ foe });
    const walker = stroll.castNow.get(foe);
    if (!walker) throw new Error('싸울 상대가 없다');
    expect(Math.abs(walker.x - stroll.mingu.x)).toBe(FIGHT_DISTANCE);
    expect(walker.heading).toBe(-stroll.mingu.heading);
    expect(walker.x + walker.heading * FIGHT_DISTANCE).toBe(stroll.mingu.x);
    playUntil(stroll, () => !stroll.castNow.has(foe));
  });

  it.each([1, 2, 3])(
    '%i일차에 양아치가 나타나면 행인은 이야기하는 사람들 뒤에서 비켜난다',
    (day) => {
      const stroll = storyOn(day);
      playUntil(stroll, () => stroll.activity.kind === 'fight');
      expectPassersbyKeepAway(stroll, 5_000);
    },
  );

  it('한결이 나타나도 행인은 이야기하는 사람들 뒤에서 비켜난다', () => {
    const stroll = storyOn(2);
    playUntil(stroll, () => stroll.isVillainHere && stroll.activity.kind === 'choose');
    // 싸움을 보고 멀리 달아났던 행인이 다시 걸어올 만큼 기다린다
    expectPassersbyKeepAway(stroll, 30_000);
  });

  it('싸움에서 한 대도 안 맞으면 체력이 오르고, 맞았으면 이야기만 이어진다', () => {
    const skilled = storyOn(1);
    playThrough(skilled);
    expect(skilled.drainEvents()).toContainEqual({ type: 'flawless', gain: 'stamina' });
    expect(skilled.journey.abilities.stamina).toBe(STARTING_ABILITIES.stamina + 1);

    const clumsy = storyOn(1);
    playUntil(clumsy, () => clumsy.activity.kind === 'fight');
    run(clumsy, 60_000);
    expect(clumsy.activity.kind).toBe('talk');
    playThrough(clumsy);
    const types = clumsy.drainEvents().map(({ type }) => type);
    expect(types).toContain('rescued');
    expect(types).not.toContain('flawless');
    expect(clumsy.journey.abilities).toEqual(STARTING_ABILITIES);
    expect(clumsy.journey.morning.isMainDone).toBe(true);
  });

  it('체력이 이미 끝까지 올랐으면 한 대도 안 맞아도 올랐다고 하지 않는다', () => {
    const abilities = { ...STARTING_ABILITIES, stamina: MAX_ABILITY };
    const strongest = new Stroll({ ...NEW_JOURNEY, abilities });
    strongest.approach({ kind: 'main' });
    playThrough(strongest);
    expect(strongest.drainEvents()).toContainEqual({ type: 'flawless', gain: null });
    expect(strongest.journey.abilities.stamina).toBe(MAX_ABILITY);
  });

  it.each([1, 2, 3])('%i일차: 자꾸 주저앉으면 보리가 두 사람 사이로 달려와 짖는다', (day) => {
    const stroll = storyOn(day);
    playUntil(stroll, () => stroll.activity.kind === 'fight');
    const { activity, mingu } = stroll;
    if (activity.kind !== 'fight') throw new Error('싸우고 있지 않다');
    while (activity.game.phase.kind !== 'flick') stroll.update(STEP_MS);
    const [bori, foe] = [stroll.castNow.get('bori'), stroll.castNow.get(activity.foe)];
    if (!bori || !foe) throw new Error('보리나 상대가 없다');
    expect(bori.x).toBe((mingu.x + foe.x) / 2);
    expect(Math.sign(foe.x - bori.x)).toBe(bori.heading);
    expect(stroll.isBoriBarking).toBe(true);

    playThrough(stroll);
    run(stroll, 10_000);
    expect(bori.x).toBe(RESIDENT_XS.bori);
  });

  it('싸우다가 빈틈이 보이면 피하는 버튼을 눌러도 딱밤이 들어간다', () => {
    const stroll = storyOn(1);
    playUntil(stroll, () => {
      return stroll.activity.kind === 'fight' && stroll.activity.game.phase.kind === 'opening';
    });
    stroll.drainEvents();
    stroll.dodge('duck');
    expect(stroll.drainEvents()).toEqual([{ type: 'flicked' }]);
  });

  it('메인 이야기를 안 듣고 가게로 들어가려고 하면 먼저 들으러 간다', () => {
    const stroll = new Stroll({ ...NEW_JOURNEY, day: 3 });
    stroll.approach(SHOP_DOOR);
    run(stroll, 3000);
    expect(stroll.room).toBeNull();
    expect(stroll.activity.kind).toBe('talk');
    expect(stroll.journey.morning.isMainDone).toBe(false);
  });

  it('이야기를 들은 뒤에는 언제든 가게에서 장사를 준비하고, 다시 골목으로 나갈 수 있다', () => {
    const stroll = new Stroll(toldOn(1));
    stroll.approach(SHOP_DOOR);
    run(stroll, 100);
    expect(stroll.room).toBe('shop');
    stroll.approach({ kind: 'open' });
    run(stroll, 1000);
    expect(stroll.activity.kind).toBe('prepare');
    stroll.stopPreparing();
    stroll.approach({ kind: 'exit' });
    run(stroll, 1000);
    expect(stroll.room).toBeNull();
    stroll.walkTo(230);
    run(stroll, 3000);
    expect(stroll.mingu.x).toBe(230);
  });

  it.each(STREET_ERRAND_IDS)('%s: 걸어가서 시작하면 끝까지 할 수 있고 받은 것이 적힌다', (id) => {
    const strong = { stamina: 9, dexterity: 9, kindness: 9 };
    const stroll = new Stroll(toldOn(LAST_ALLEY_DAY, { ...NEW_JOURNEY, abilities: strong }));
    stroll.approach(errand(id));
    playThrough(stroll);
    expect(stroll.journey.morning.errands).toEqual([id]);
    const [outcome] = ERRANDS[id].outcomes;
    const rewards = stroll.drainEvents().filter(({ type }) => type === 'rewarded');
    expect(rewards).toEqual([{ type: 'rewarded', gain: outcome?.gain, gift: outcome?.gift }]);
  });

  it('문을 열러 돌아갈 때는 골목 끝에서도 5초 안에 오고, 친해진 보리도 함께 온다', () => {
    const friend = new Stroll({ ...toldOn(3), doneErrands: ['bori'] });
    friend.walkTo(ALLEY_PLACES.bakery);
    run(friend, 12_000);
    friend.approach(SHOP_DOOR);
    run(friend, 5000);
    expect(friend.room).toBe('shop');
    const boriX = friend.castNow.get('bori')?.x ?? Infinity;
    expect(Math.abs(boriX - ALLEY_PLACES.shop)).toBeLessThan(60);
  });

  it('능력치가 모자란 일은 무엇이 모자란지만 알려 주고 횟수를 쓰지 않는다', () => {
    const stroll = new Stroll(toldOn(1));
    stroll.approach(errand('sign'));
    run(stroll, 6000);
    const { activity } = stroll;
    if (activity.kind !== 'talk') throw new Error('말이 나오지 않았다');
    expect(activity.lines.at(-1)?.text).toContain('손재주 3');
    playThrough(stroll);
    expect(stroll.journey).toEqual(toldOn(1));
  });

  it('이웃을 누르면 부탁이 있을 때는 부탁을, 없을 때는 그냥 말을 나눈다', () => {
    const spotAt = (stroll: Stroll) => stroll.spots.find(({ x }) => x === RESIDENT_XS.deokbae);
    const before = new Stroll(toldOn(1));
    expect(spotAt(before)).toMatchObject({ target: errand('boxes'), mark: 'errand' });
    const after = new Stroll(finishErrand(toldOn(1), 'boxes', NOTHING));
    const chat = spotAt(after);
    expect(chat).toMatchObject({ target: { kind: 'chat', id: 'deokbae' }, mark: null });
    if (chat) after.approach(chat.target);
    playThrough(after);
    expect(after.journey.morning.errands).toEqual(['boxes']);
  });

  it('가까이 있는 것에만 말을 걸 수 있고, 다른 데로 걸으면 걸려던 말을 잊는다', () => {
    const stroll = new Stroll(toldOn(1));
    stroll.walkTo(390);
    run(stroll, 4000);
    stroll.interact();
    run(stroll, 1000);
    expect(stroll.activity.kind).toBe('free');

    stroll.approach(errand('boxes'));
    stroll.walkTo(390);
    run(stroll, 3000);
    expect(stroll.activity.kind).toBe('free');
  });

  it('보리는 처음에는 다가가면 짖고, 친해지면 졸졸 따라온다', () => {
    const stranger = new Stroll(toldOn(1));
    stranger.walkTo(610);
    run(stranger, 8000);
    expect(stranger.isBoriBarking).toBe(true);
    expect(stranger.drainEvents().filter(({ type }) => type === 'barked')).toHaveLength(1);

    const kind = { ...NEW_JOURNEY.abilities, kindness: 2 };
    const friend = new Stroll(
      finishErrand(toldOn(1, { ...NEW_JOURNEY, abilities: kind }), 'bori', NOTHING),
    );
    friend.walkTo(700);
    run(friend, 10_000);
    const bori = friend.castNow.get('bori');
    expect(friend.isBoriBarking).toBe(false);
    expect(Math.abs((bori?.x ?? 0) - friend.mingu.x)).toBeLessThan(TALK_DISTANCE * 2);
  });

  /** 걸어가서 무언가 시작할 때까지 기다린 다음, 따라온 보리가 앉을 틈을 준다 */
  function arrive(stroll: Stroll, target: StrollTarget): void {
    stroll.approach(target);
    for (let frame = 0; stroll.activity.kind === 'free' && frame < 60 * 20; frame++) {
      stroll.update(STEP_MS);
    }
    run(stroll, 1500);
  }

  /** 날마다 메인 이야기를 듣기 전과 뒤, 보리와 고양이를 돕기 전과 뒤 */
  const everyMorning = [1, 2, 3].flatMap((day) =>
    [false, true].flatMap((isTold) =>
      [false, true].map((isFriendly) => {
        const doneErrands: ErrandId[] = isFriendly ? ['bori', 'kitten'] : [];
        const journey = { ...NEW_JOURNEY, day, doneErrands };
        const name = `${day}일차, 이야기 ${isTold ? '뒤' : '전'}, 보리와 ${isFriendly ? '친함' : '서먹함'}`;
        return { name, journey: isTold ? finishMainStory(journey) : journey };
      }),
    ),
  );

  it.each(everyMorning)(
    '$name: 어느 쪽에서 와서 무엇을 해도 서 있는 사람들이 겹치지 않는다',
    ({ journey }) => {
      expect(standingGap(new Stroll(journey))).toBeGreaterThanOrEqual(ELBOW_ROOM);
      for (const fromX of [WALK_RANGE.min, WALK_RANGE.max]) {
        for (const { target } of new Stroll(journey).spots) {
          const stroll = new Stroll(journey);
          stroll.walkTo(fromX);
          run(stroll, 10_000);
          arrive(stroll, target);
          const where = `${JSON.stringify(target)} ${fromX}에서 와서 ${stroll.mingu.x}에 섬`;
          expect(standingGap(stroll), where).toBeGreaterThanOrEqual(ELBOW_ROOM);
          playThrough(stroll);
          run(stroll, 3000);
          expect(standingGap(stroll), `${where}, 끝난 뒤`).toBeGreaterThanOrEqual(ELBOW_ROOM);
        }
      }
    },
  );

  it.each([
    [1, '서먹함'],
    [2, '서먹함'],
    [2, '친함'],
    [3, '서먹함'],
    [3, '친함'],
  ])('%i일차, 보리와 %s: 메인 이야기를 하는 동안 사람들이 겹쳐 서지 않는다', (day, bori) => {
    const doneErrands: ErrandId[] = bori === '친함' ? ['bori', 'kitten'] : [];
    const stroll = storyOn(day, { ...NEW_JOURNEY, doneErrands });
    let seen = stroll.activity;
    let settledMs = 0;
    playThrough(stroll, {
      onFrame: () => {
        const { activity } = stroll;
        settledMs = activity === seen ? settledMs + STEP_MS : 0;
        seen = activity;
        const isStanding = activity.kind === 'fight' || activity.kind === 'choose';
        // 달아나는 사람과 뒤따라온 보리가 자리를 잡을 틈은 준다
        if (!isStanding || settledMs < 100 || [...stroll.castNow.values()].some(isOnTheMove))
          return;
        expect(standingGap(stroll), `${stroll.mingu.x}에서`).toBeGreaterThanOrEqual(ELBOW_ROOM);
      },
    });
  });

  it.each([1, 2, 3])('%i일차 첫 화면에서 5초 동안은 행인이 이웃 뒤에 가리지 않는다', (day) => {
    const stroll = new Stroll({ ...NEW_JOURNEY, day });
    const neighborXs = [...stroll.castNow.values()].map(({ x }) => x);
    const isInFirstView = (x: number) => x < FIRST_VIEW_WIDTH;
    for (let elapsed = 0; elapsed < 5000; elapsed += STEP_MS) {
      stroll.update(STEP_MS);
      for (const { x } of stroll.passersby.filter((person) => isInFirstView(person.x))) {
        expect(closestGap([x, ...neighborXs.filter(isInFirstView)])).toBeGreaterThanOrEqual(
          ELBOW_ROOM,
        );
      }
    }
  });

  it('민구가 따라오던 보리 앞에 되돌아와 서면 보리가 비켜 앉는다', () => {
    const stroll = new Stroll({ ...toldOn(2), doneErrands: ['bori'] });
    stroll.walkTo(230);
    run(stroll, 3000);
    stroll.walkTo(stroll.castNow.get('bori')?.x ?? 0);
    run(stroll, 3000);
    expect(Math.abs((stroll.castNow.get('bori')?.x ?? 0) - stroll.mingu.x)).toBeGreaterThan(20);
  });

  it('이웃과 겹치는 자리에 멈춰 서면 옆으로 한 걸음 비킨다', () => {
    const tapped = new Stroll(toldOn(1));
    tapped.walkTo(RESIDENT_XS.deokbae + 4);
    run(tapped, 5000);
    expect(tapped.mingu.x).toBe(RESIDENT_XS.deokbae + ELBOW_ROOM);

    const steered = new Stroll(toldOn(1));
    steered.steer(1);
    while (steered.mingu.x < RESIDENT_XS.deokbae - 4) steered.update(STEP_MS);
    steered.steer(null);
    run(steered, 1000);
    expect(steered.mingu.x).toBe(RESIDENT_XS.deokbae - ELBOW_ROOM);
  });

  it.each([0, 500, 1000, 1500, 2000])(
    '첫날 이야기가 끝나고 %ims 걷다가 가게로 뛰어도, 먼저 가는 새미와 포개져 달리지 않는다',
    (walkMs) => {
      const stroll = new Stroll(NEW_JOURNEY);
      playUntil(stroll, () => stroll.journey.morning.isMainDone);
      stroll.walkTo(ALLEY_PLACES.shop);
      run(stroll, walkMs);
      stroll.approach(SHOP_DOOR);
      let togetherMs = 0;
      while (!stroll.room) {
        stroll.update(STEP_MS);
        const saemiX = stroll.castNow.get('saemi')?.x ?? Infinity;
        if (Math.abs(saemiX - stroll.mingu.x) < ELBOW_ROOM) togetherMs += STEP_MS;
      }
      expect(togetherMs).toBeLessThan(1000);
    },
  );

  it.each([1, 2, 3])('%i일차에 행인을 몰고 다녀도 누구와도 겹친 채로 함께 걷지 않는다', (day) => {
    const stroll = new Stroll(toldOn(day));
    const isSeen = ({ x }: { readonly x: number }) => x >= 0 && x <= ALLEY_WIDTH;
    const togetherMs = new Map<string, number>();
    let longestMs = 0;
    for (const goal of [850, 160, 850, 160]) {
      stroll.walkTo(goal);
      for (let elapsed = 0; elapsed < 11_000; elapsed += STEP_MS) {
        stroll.update(STEP_MS);
        const walkers = [stroll.mingu, ...stroll.passersby];
        walkers.forEach((a, i) =>
          walkers.slice(i + 1).forEach((b, j) => {
            const isTogether = isSeen(a) && isSeen(b) && Math.abs(a.x - b.x) < ELBOW_ROOM;
            const ms = isTogether ? (togetherMs.get(`${i}-${j}`) ?? 0) + STEP_MS : 0;
            togetherMs.set(`${i}-${j}`, ms);
            longestMs = Math.max(longestMs, ms);
          }),
        );
      }
    }
    // 마주 오다가 스쳐 지나가는 시간은 봐준다
    expect(longestMs).toBeLessThan(1200);
  });

  it('세 번 다 도왔거나 할 수 있는 일이 없으면 아침이 끝난다', () => {
    expect(isMorningOver(NEW_JOURNEY)).toBe(false);
    expect(isMorningOver(toldOn(1))).toBe(false);
    const helped = (['boxes', 'button', 'kitten'] as const).reduce(
      (journey, id) => finishErrand(journey, id, NOTHING),
      toldOn(1),
    );
    expect(isMorningOver(helped)).toBe(true);
  });
});

describe('이웃의 부탁', () => {
  const FAVOR_DAY = 3;
  const YES = 0;
  const LATER = 1;
  const askedBy = (id: FavorId): StrollTarget => ({ kind: 'favor', id });

  /** 메인 이야기를 마치고 할머니까지 다 나온 아침 */
  const favorMorning = (journey: Journey = NEW_JOURNEY): Stroll =>
    new Stroll(toldOn(FAVOR_DAY, journey));

  /** 부탁을 듣고 choice번째로 답한 다음, 이어지는 말까지 다 듣는다 */
  function answer(stroll: Stroll, id: FavorId, choice: number): void {
    stroll.approach(askedBy(id));
    playThrough(stroll, { choice });
  }

  it.each(FAVOR_IDS)('%s: 걸어가서 듣고 맡으면 오늘의 부탁이 되고, 표시가 다 사라진다', (id) => {
    const stroll = favorMorning();
    answer(stroll, id, YES);
    expect(stroll.journey.morning).toMatchObject({ favor: id, heardFavors: [id] });
    expect(stroll.drainEvents()).toContainEqual({ type: 'promised', favor: id });
    expect(stroll.spots.some(({ mark }) => mark === 'favor')).toBe(false);
  });

  it('처음 듣고 미뤄도 다시 물어볼 수 있고, 다른 이웃의 부탁도 들어 볼 수 있다', () => {
    const stroll = favorMorning();
    answer(stroll, 'ripe-strawberries', LATER);
    expect(stroll.activity.kind).toBe('free');
    expect(stroll.journey.morning).toMatchObject({
      favor: null,
      heardFavors: ['ripe-strawberries'],
    });
    const asking = stroll.spots.filter(({ target }) => target.kind === 'favor');
    expect(asking).toHaveLength(FAVOR_IDS.length);
    answer(stroll, 'empty-chairs', YES);
    expect(stroll.journey.morning.favor).toBe('empty-chairs');
  });

  /** 한 번 미룬 이웃에게 다시 걸어가서, 고르는 말이 뜰 때까지 듣는다 */
  function askAgain(stroll: Stroll, id: FavorId): readonly string[] {
    answer(stroll, id, LATER);
    stroll.approach(askedBy(id));
    playUntil(stroll, () => stroll.activity.kind === 'choose');
    const { activity } = stroll;
    return activity.kind === 'choose' ? activity.labels : [];
  }

  it('두 번째로 물을 때 다른 일을 돕겠다고 하면 그 이웃의 일을 바로 시작한다', () => {
    const stroll = favorMorning();
    const labels = askAgain(stroll, 'empty-chairs');
    expect(labels).toEqual([expect.any(String), HELP_INSTEAD_LABEL, LATER_LABELS.again]);
    stroll.choose(labels.indexOf(HELP_INSTEAD_LABEL));
    // 할아버지와는 아직 장기를 안 뒀다
    expect(stroll.activity.kind).toBe('talk');
    playThrough(stroll);
    expect(stroll.journey.morning.errands).toEqual(['janggi']);
    expect(stroll.journey.morning.favor).toBeNull();
  });

  it('두 번째로 미뤄도 도울 수 있는 횟수는 저절로 줄지 않는다', () => {
    const stroll = favorMorning();
    const labels = askAgain(stroll, 'empty-chairs');
    stroll.choose(labels.indexOf(LATER_LABELS.again));
    const { activity } = stroll;
    if (activity.kind !== 'talk') throw new Error('수다로 이어지지 않았다');
    expect(activity.lines).toEqual(SMALL_TALK['tea-grandpa'][FAVOR_DAY - 1]);
    playThrough(stroll);
    expect(stroll.journey.morning.errands).toEqual([]);
  });

  it('두 번째로 미루면 아직 안 들은 속 이야기를 이어서 듣는다', () => {
    const stroll = favorMorning({ ...NEW_JOURNEY, doneErrands: ['boxes'] });
    const labels = askAgain(stroll, 'ripe-strawberries');
    stroll.choose(labels.indexOf(LATER_LABELS.again));
    playThrough(stroll);
    expect(stroll.journey.heartTalks).toEqual(['deokbae']);
    expect(stroll.journey.morning.errands).toEqual([]);
  });

  it('도울 일이 없는 이웃이면 수다로 이어지고, 말이 끝나면 다시 걸을 수 있다', () => {
    const stroll = favorMorning({
      ...NEW_JOURNEY,
      doneErrands: ['boxes'],
      heartTalks: ['deokbae'],
    });
    const labels = askAgain(stroll, 'ripe-strawberries');
    expect(labels).toEqual([expect.any(String), LATER_LABELS.again]);
    stroll.choose(labels.indexOf(LATER_LABELS.again));
    const { activity } = stroll;
    if (activity.kind !== 'talk') throw new Error('수다로 이어지지 않았다');
    expect(activity.lines).toEqual(SMALL_TALK.deokbae[FAVOR_DAY - 1]);
    playThrough(stroll);
    expect(stroll.activity.kind).toBe('free');
  });

  it('메인 이야기가 끝나면 할머니가 걸어 나오고, 다 와야 말을 걸 수 있다', () => {
    const stroll = storyOn(FAVOR_DAY);
    playThrough(stroll);
    const canAsk = () => {
      return stroll.spots.some(({ target }) => {
        return target.kind === 'favor' && target.id === 'seven-in-a-row';
      });
    };
    expect(stroll.castNow.get('sundeok')?.isWalking).toBe(true);
    expect(canAsk()).toBe(false);
    run(stroll, 10_000);
    expect(stroll.castNow.get('sundeok')?.isWalking).toBe(false);
    expect(canAsk()).toBe(true);
  });

  it.each([0, 400, 800, 1200, 1500])(
    '할머니가 걸어 나오는 중(%dms)에 화분을 눌러도 할머니가 설 자리에 서지 않는다',
    (ms) => {
      const stroll = storyOn(FAVOR_DAY);
      playThrough(stroll);
      run(stroll, ms);
      stroll.approach(errand('pot'));
      waitUntilBusy(stroll);
      run(stroll, 3000);
      expect(stroll.castNow.get('sundeok')?.isWalking).toBe(false);
      expect(standingGap(stroll)).toBeGreaterThanOrEqual(ELBOW_ROOM);
    },
  );

  it('메인 이야기를 건너뛰면 할머니도 바로 제자리에 서 있어서 말을 걸 수 있다', () => {
    const [caller] = CALLERS;
    const stroll = storyOn(FAVOR_DAY);
    while (stroll.activity.kind !== 'free') {
      if (stroll.canSkip) stroll.skip();
      else goOn(stroll);
    }
    expect(stroll.castNow.get('sundeok')).toMatchObject({ x: caller?.x, isWalking: false });
    expect(stroll.spots).toContainEqual(
      expect.objectContaining({ target: askedBy('seven-in-a-row') }),
    );
  });

  it('이웃이 새로 나와도 서 있는 자리가 서로 겹치지 않는다', () => {
    const stroll = storyOn(FAVOR_DAY);
    playThrough(stroll);
    run(stroll, 20_000);
    for (const id of FAVOR_IDS) {
      answer(stroll, id, LATER);
      expect(standingGap(stroll)).toBeGreaterThanOrEqual(ELBOW_ROOM);
    }
  });

  it.each(FAVOR_IDS)('%s: 건너뛰어도 맡을지는 직접 고른다', (id) => {
    const stroll = favorMorning();
    stroll.approach(askedBy(id));
    waitUntilBusy(stroll);
    while (stroll.canSkip) stroll.skip();
    expect(stroll.activity.kind).toBe('choose');
    expect(stroll.journey.morning.favor).toBeNull();
    stroll.choose(LATER);
    while (stroll.canSkip) stroll.skip();
    expect(stroll.activity.kind).toBe('free');
    expect(stroll.journey.morning.favor).toBeNull();
  });

  it('안 들어 본 부탁이 남아 있으면 아침이 끝나지 않고, 다 듣고 안 맡으면 끝난다', () => {
    const helped = (['boxes', 'button', 'kitten'] as const).reduce(
      (journey, id) => finishErrand(journey, id, NOTHING),
      toldOn(FAVOR_DAY),
    );
    const stroll = new Stroll(helped);
    for (const id of FAVOR_IDS) {
      expect(isMorningOver(stroll.journey)).toBe(false);
      expect(isOnlyFavorLeft(stroll.journey)).toBe(true);
      answer(stroll, id, LATER);
    }
    expect(isMorningOver(stroll.journey)).toBe(true);
    expect(isOnlyFavorLeft(stroll.journey)).toBe(false);
  });

  it('도울 일이 남아 있는 동안에는 부탁만 남았다고 하지 않는다', () => {
    expect(isOnlyFavorLeft(toldOn(FAVOR_DAY))).toBe(false);
  });

  it('부탁을 하나 맡으면 나머지를 안 들어 봤어도 아침이 끝난다', () => {
    const stroll = favorMorning();
    answer(stroll, 'seven-in-a-row', YES);
    expect(isMorningOver(stroll.journey)).toBe(false);
    const tired = (['boxes', 'button', 'kitten'] as const).reduce(
      (journey, id) => finishErrand(journey, id, NOTHING),
      stroll.journey,
    );
    expect(isMorningOver(tired)).toBe(true);
  });
});

describe('이웃의 하트', () => {
  it('도와준 이웃의 하트가 차면 몇 개가 됐는지 알린다', () => {
    const stroll = new Stroll(toldOn(1));
    stroll.approach(errand('boxes'));
    playThrough(stroll);
    const befriended = stroll.drainEvents().filter(({ type }) => type === 'befriended');
    expect(befriended).toEqual([{ type: 'befriended', friend: 'deokbae', count: 1 }]);
  });

  it('하트를 주고받지 않는 이웃을 도우면 하트 이야기는 없다', () => {
    const stroll = new Stroll(toldOn(1));
    stroll.approach(errand('kitten'));
    playThrough(stroll);
    expect(stroll.drainEvents().map(({ type }) => type)).not.toContain('befriended');
  });

  it('메인 이야기를 함께 한 할머니의 하트도 건너뛰든 듣든 똑같이 찬다', () => {
    const [heard, skipped] = [storyOn(2), storyOn(2)];
    playThrough(heard);
    while (skipped.canSkip) skipped.skip();
    for (const stroll of [heard, skipped]) {
      expect(stroll.drainEvents()).toContainEqual({
        type: 'befriended',
        friend: 'sundeok',
        count: 1,
      });
    }
  });

  it.each(['deokbae', 'tea-grandpa'] as const)('%s의 속 이야기는 한 번만 듣는다', (friend) => {
    const friendly: Journey = { ...NEW_JOURNEY, doneErrands: ['boxes', 'janggi'] };
    const stroll = new Stroll(toldOn(2, friendly));
    const heart: StrollTarget = { kind: 'heart', id: friend };
    stroll.approach(heart);
    playThrough(stroll, { choice: 1 });
    expect(stroll.journey.heartTalks).toEqual([friend]);
    expect(stroll.spots).not.toContainEqual(expect.objectContaining({ target: heart }));
    stroll.approach(heart);
    run(stroll, 3000);
    expect(stroll.activity.kind).toBe('free');
  });
});

describe('골목에서 듣는 소문', () => {
  const RUMOR: StrollTarget = { kind: 'rumor', id: 'one-by-one' };

  it('이웃에게 걸어가 마주 보고 들으면, 이제 그 이웃을 도울 수 있다', () => {
    const stroll = new Stroll(toldOn(2));
    stroll.approach(RUMOR);
    waitUntilBusy(stroll);
    expect(Math.abs(stroll.mingu.x - RESIDENT_XS.deokbae)).toBeLessThanOrEqual(TALK_DISTANCE);
    playThrough(stroll);
    expect(stroll.drainEvents()).toContainEqual({ type: 'rumored', rumor: 'one-by-one' });
    const spot = stroll.spots.find(({ x }) => x === RESIDENT_XS.deokbae);
    expect(spot).toMatchObject({ target: { kind: 'errand' }, mark: 'errand' });
  });

  it('메인 이야기를 듣기 전에는 못 듣는다', () => {
    const stroll = new Stroll({ ...NEW_JOURNEY, day: 2 });
    expect(stroll.spots.some(({ target }) => target.kind === 'rumor')).toBe(false);
  });
});

describe('어제 장사 이야기', () => {
  const praised = (journey: Partial<Journey> = {}, day = 2): Journey =>
    toldOn(day, { ...NEW_JOURNEY, lastStars: 3, ...journey });
  /** 그 이웃들의 이야기는 이미 들은 아침 */
  const praisedExcept = (greeted: readonly GreeterId[], journey: Partial<Journey> = {}): Journey =>
    praised({ ...journey, morning: { ...NEW_JOURNEY.morning, greeted } });
  const strong = { stamina: MAX_ABILITY, dexterity: MAX_ABILITY, kindness: MAX_ABILITY };
  const praiseOf = (id: PraiserId, day = 2) => PRAISES[id][day - 2]?.best ?? [];
  const speechText = (stroll: Stroll) => stroll.speech?.line.text ?? null;
  const countBarks = (stroll: Stroll): number =>
    stroll.drainEvents().filter(({ type }) => type === 'barked').length;
  const spokenIn = ({ activity }: Stroll): readonly AlleyLine[] =>
    activity.kind === 'talk' ? activity.lines : [];

  /** 가까운 이웃이 하는 말을 다 듣는다 */
  function hearOut(stroll: Stroll): void {
    playUntil(stroll, () => stroll.speech !== null, { isIdle: true });
    playUntil(stroll, () => stroll.speech === null, { isIdle: true });
  }
  /** 걸어가서 말을 건다. room이 있으면 그 건물에 들어가서 건다 */
  function talkTo(target: StrollTarget, journey: Journey, room: RoomId | null = null): Stroll {
    const stroll = room ? enterRoom(room, journey) : new Stroll(journey);
    stroll.approach(target);
    waitUntilBusy(stroll);
    return stroll;
  }

  it('지나가면 걸음을 멈추지 않아도 말풍선으로 들린다', () => {
    const stroll = new Stroll(praised());
    hearOut(stroll);
    stroll.walkTo(RESIDENT_XS['tea-grandpa']);
    playUntil(stroll, () => stroll.speech !== null, { isIdle: true });
    expect(speechText(stroll)).toBe(praiseOf('deokbae')[0]?.text);
    expect(stroll.mingu.isWalking).toBe(true);
    expect(stroll.activity.kind).toBe('free');
  });

  it('어제 장사를 안 했으면 아무도 부르지 않는다', () => {
    const stroll = new Stroll(praised({ lastStars: null }));
    stroll.walkTo(WALK_RANGE.max);
    for (let elapsed = 0; elapsed < 10_000; elapsed += STEP_MS) {
      stroll.update(STEP_MS);
      expect(stroll.speech).toBeNull();
    }
  });

  it('끝까지 들은 이웃은 기록에 남아서, 창을 닫았다가 이어 해도 되풀이하지 않는다', () => {
    const stroll = new Stroll(praised());
    playUntil(stroll, () => stroll.speech !== null, { isIdle: true });
    expect(stroll.journey.morning.greeted).toEqual([]);
    playUntil(stroll, () => stroll.speech === null, { isIdle: true });
    expect(stroll.journey.morning.greeted).toEqual(['saemi']);

    const resumed = new Stroll(stroll.journey);
    run(resumed, 5000);
    expect(resumed.speech).toBeNull();
  });

  it('말을 걸러 가는 이웃은 부르지 않고 기다렸다가, 그 이야기부터 대화로 한다', () => {
    const stroll = new Stroll(praised());
    hearOut(stroll);
    stroll.approach(errand('boxes'));
    playUntil(
      stroll,
      () => {
        expect(stroll.speech).toBeNull();
        return stroll.activity.kind === 'talk';
      },
      { isIdle: true },
    );
    const [firstLine] = linesIn(ERRANDS.boxes.opening);
    expect(spokenIn(stroll)).toEqual(praiseOf('deokbae'));
    stroll.finishTalk();
    expect(spokenIn(stroll)[0]).toEqual(firstLine);
  });

  it('곧 다른 이웃과 말할 참이면, 첫마디만 듣다 끊길 이야기는 꺼내지 않는다', () => {
    const stroll = new Stroll(praisedExcept(['saemi']));
    // 덕배 앞을 지나서 할아버지에게 간다
    stroll.approach(errand('janggi'));
    playUntil(
      stroll,
      () => {
        expect(stroll.speech).toBeNull();
        return stroll.activity.kind === 'talk';
      },
      { isIdle: true },
    );
  });

  it.each<{
    name: string;
    target: StrollTarget;
    from: GreeterId;
    lines: readonly AlleyLine[];
    journey: Journey;
    room?: RoomId;
  }>([
    {
      name: '수다',
      target: { kind: 'chat', id: 'deokbae' },
      from: 'deokbae',
      lines: praiseOf('deokbae'),
      journey: praised({ doneErrands: ['boxes'] }),
    },
    {
      name: '부탁',
      target: { kind: 'favor', id: 'empty-chairs' },
      from: 'tea-grandpa',
      lines: praiseOf('tea-grandpa', 3),
      journey: praised({}, 3),
    },
    {
      name: '소문',
      target: { kind: 'rumor', id: 'one-by-one' },
      from: 'deokbae',
      lines: praiseOf('deokbae'),
      journey: praised(),
    },
    {
      name: '할아버지가 말을 꺼내는 간판',
      target: errand('sign'),
      from: 'tea-grandpa',
      lines: praiseOf('tea-grandpa'),
      journey: praised({ abilities: strong }),
    },
    {
      name: '덕배가 말을 꺼내는 트럭',
      target: errand('truck'),
      from: 'deokbae',
      lines: praiseOf('deokbae', 3),
      journey: praised({ abilities: strong }, 3),
    },
    {
      name: '서먹한 보리',
      target: errand('bori'),
      from: 'bori',
      lines: BORI_PRAISES.stranger[0] ?? [],
      journey: praised({ abilities: strong }),
    },
    {
      name: '가게 안의 새미',
      target: { kind: 'guest', id: 'saemi' },
      from: 'saemi',
      lines: praiseOf('saemi'),
      journey: praised({ morning: { ...NEW_JOURNEY.morning, prepStars: 1 } }),
      room: 'shop',
    },
    {
      name: '찻집 안의 할아버지',
      target: { kind: 'guest', id: 'tea-grandpa' },
      from: 'tea-grandpa',
      lines: praiseOf('tea-grandpa'),
      journey: praised(),
      room: 'teahouse',
    },
  ])('$name: 어제 장사 이야기부터 하고, 마치면 들은 것으로 적는다', (talk) => {
    const { target, from, lines, journey, room = null } = talk;
    const stroll = talkTo(target, journey, room);
    expect(lines).not.toEqual([]);
    expect(spokenIn(stroll)).toEqual(lines);
    // 듣는 도중에 창을 닫으면 다음에 처음부터 다시 듣는다
    expect(stroll.journey.morning.greeted).not.toContain(from);
    playThrough(stroll);
    expect(stroll.journey.morning.greeted).toContain(from);
  });

  it.each<{ name: string; target: StrollTarget; from: PraiserId; room: RoomId | null }>([
    { name: '재료 손질', target: { kind: 'prep' }, from: 'saemi', room: 'shop' },
    { name: '장기', target: errand('janggi'), from: 'tea-grandpa', room: null },
  ])(
    '$name: 지문으로 여는 이야기는 그 이웃이 입을 열 때 어제 이야기를 한다',
    ({ target, from, room }) => {
      const heard = talkTo(target, praisedExcept([from]), room);
      const [scene, ...rest] = spokenIn(heard);
      expect(scene?.speaker).toBeNull();
      expect(rest[0]?.speaker).toBe(from);
      const stroll = talkTo(target, praised(), room);
      expect(spokenIn(stroll)).toEqual([scene, ...praiseOf(from), ...rest]);
    },
  );

  it('할아버지의 말을 듣던 중에 장기를 시작하면, 장기 이야기보다 듣던 말을 먼저 마저 한다', () => {
    const lines = praiseOf('tea-grandpa');
    for (const index of [1, 2, 3]) {
      const stroll = new Stroll(praisedExcept(['saemi', 'deokbae']));
      stroll.walkTo(RESIDENT_XS['tea-grandpa']);
      playUntil(stroll, () => stroll.speech?.line === lines[index], { isIdle: true });
      stroll.approach(errand('janggi'));
      waitUntilBusy(stroll);
      expect(spokenIn(stroll)).toEqual(lines.slice(index));
    }
  });

  it('차를 배울 때는 차 이야기만 하고, 어제 이야기는 다음에 말을 걸면 한다', () => {
    const stroll = talkTo(errand('brew'), praised(), 'teahouse');
    expect(spokenIn(stroll)).toEqual(linesIn(ERRANDS.brew.opening).slice(0, 6));
    playThrough(stroll);
    expect(stroll.journey.brewCount).toBe(1);
    expect(stroll.journey.morning.greeted).toEqual([]);
    stroll.approach({ kind: 'guest', id: 'tea-grandpa' });
    waitUntilBusy(stroll);
    expect(spokenIn(stroll)).toEqual(praiseOf('tea-grandpa'));
  });

  it('아직 못 고치는 간판을 볼 때는 할아버지가 없는 셈이라 어제 이야기를 안 한다', () => {
    const stroll = talkTo(errand('sign'), praised());
    expect(spokenIn(stroll).map(({ speaker }) => speaker)).toEqual([null, null]);
    playThrough(stroll);
    expect(stroll.journey.morning.greeted).toEqual([]);
  });

  it('부탁을 다시 미루고 다른 이야기로 이어져도 어제 이야기는 한 번만 한다', () => {
    const morning = { ...NEW_JOURNEY.morning, heardFavors: ['ripe-strawberries'] } as const;
    const stroll = talkTo(
      { kind: 'favor', id: 'ripe-strawberries' },
      praised({ doneErrands: ['boxes'], morning }, 3),
    );
    const [opening] = praiseOf('deokbae', 3);
    let times = 0;
    let lines: readonly AlleyLine[] = [];
    while (stroll.activity.kind !== 'free') {
      if (spokenIn(stroll) !== lines) {
        lines = spokenIn(stroll);
        times += lines.filter((line) => line === opening).length;
      }
      if (stroll.activity.kind === 'choose') stroll.choose(stroll.activity.labels.length - 1);
      else stroll.finishTalk();
    }
    expect(times).toBe(1);
  });

  it('찻집으로 가는 동안 문 앞의 할아버지는 기다렸다가, 나오면 이야기한다', () => {
    const stroll = new Stroll(praisedExcept(['saemi', 'deokbae', 'bori']));
    stroll.approach({ kind: 'enter', id: 'teahouse' });
    playUntil(
      stroll,
      () => {
        expect(stroll.speech).toBeNull();
        return stroll.room === 'teahouse';
      },
      { isIdle: true },
    );
    stroll.approach({ kind: 'exit' });
    playUntil(stroll, () => stroll.speech !== null, { isIdle: true });
    expect(stroll.room).toBeNull();
    expect(stroll.speech?.from).toBe('tea-grandpa');
  });

  it('가게로 뛰어가는 길에는 문에서 끊길 말을 아무도 꺼내지 않는다', () => {
    const stroll = new Stroll(praisedExcept(['saemi'], { lastStars: 1 }));
    // 걸어가면 가는 길에 다 들어 버려서, 골목 끝에 바로 세워 둔다
    stroll.mingu.moveTo(ALLEY_PLACES.bakery);
    stroll.approach(SHOP_DOOR);
    const talkers = new Set<string>();
    playUntil(
      stroll,
      () => {
        const { room, speech } = stroll;
        if (speech) talkers.add(speech.from);
        return room === 'shop';
      },
      { isIdle: true },
    );
    expect([...talkers]).toEqual([]);
  });

  it('건물에 들어가면 말풍선을 거둔다', () => {
    const stroll = new Stroll(praised());
    playUntil(stroll, () => stroll.speech !== null, { isIdle: true });
    stroll.approach(SHOP_DOOR);
    playUntil(stroll, () => stroll.room === 'shop', { isIdle: true });
    expect(stroll.speech).toBeNull();
    run(stroll, 3000);
    expect(stroll.speech).toBeNull();
    expect(stroll.journey.morning.greeted).toEqual([]);
  });

  it('어제 이야기가 붙어도 열 줄 넘게 말만 하지 않는다', () => {
    const mornings = [2, 3].flatMap((day) =>
      ([0, 1, 3] as const).flatMap((lastStars) =>
        [[], STREET_ERRAND_IDS].flatMap((doneErrands) =>
          [null, ...FAVOR_IDS].map((favor) =>
            praised(
              {
                lastStars,
                doneErrands,
                abilities: strong,
                morning: { ...NEW_JOURNEY.morning, favor },
              },
              day,
            ),
          ),
        ),
      ),
    );
    /** 고르거나 놀이가 나올 때까지 이어지는 말의 수 */
    const linesInRow = (stroll: Stroll): number => {
      let count = 0;
      while (stroll.activity.kind === 'talk') {
        count += stroll.activity.lines.length;
        stroll.finishTalk();
      }
      return count;
    };
    const tooLong = mornings.flatMap((journey) =>
      ([null, 'shop', 'teahouse'] as const).flatMap((room) => {
        const { spots } = room ? enterRoom(room, journey) : new Stroll(journey);
        return spots
          .map(({ target }) => target)
          .filter(({ kind }) => kind !== 'enter' && kind !== 'exit' && kind !== 'open')
          .map((target) => ({ target, count: linesInRow(talkTo(target, journey, room)) }))
          .filter(({ count }) => count > 10);
      }),
    );
    expect(tooLong).toEqual([]);
  });

  describe('보리의 꼬리', () => {
    const boriX = RESIDENT_XS.bori;
    /** 다른 이웃의 말을 안 들으려고 이미 다 들은 아침으로 한다 */
    const proud = (journey: Partial<Journey> = {}): Journey =>
      praisedExcept(['saemi', 'deokbae', 'tea-grandpa'], journey);
    const walkNear = (stroll: Stroll, distance: number): void => {
      stroll.walkTo(boriX - distance);
      playUntil(stroll, () => !stroll.mingu.isWalking, { isIdle: true });
    };

    it('별 셋을 다 딴 다음 날, 서먹한 보리는 꼬리를 흔들다가 들키고 나서야 짖는다', () => {
      const stroll = new Stroll(proud());
      walkNear(stroll, BORI.barkDistance + 20);
      expect(stroll.isBoriWagging).toBe(true);
      stroll.drainEvents();

      walkNear(stroll, BORI.barkDistance - 10);
      expect(stroll.isBoriWagging).toBe(true);
      expect(stroll.isBoriBarking).toBe(false);
      run(stroll, BORI.pretendAfterMs);
      expect(stroll.isBoriWagging).toBe(false);
      expect(stroll.isBoriBarking).toBe(true);
      expect(stroll.speech?.from).toBe('bori');
      // 짖기 시작하는 소리와 말풍선이 뜨는 소리는 한 번으로 친다
      expect(countBarks(stroll)).toBe(1);
      playUntil(stroll, () => stroll.speech === null, { isIdle: true });
      expect(countBarks(stroll)).toBe(1);
    });

    it('가게로 뛰어서 지나가기만 해도 들킨다', () => {
      const stroll = new Stroll(proud());
      stroll.mingu.moveTo(boriX + BORI.wagDistance + 10);
      stroll.approach(SHOP_DOOR);
      playUntil(stroll, () => stroll.isBoriWagging, { isIdle: true });
      playUntil(
        stroll,
        () => {
          expect(stroll.room).toBeNull();
          return stroll.speech?.from === 'bori';
        },
        { isIdle: true },
      );
      expect(stroll.isBoriBarking).toBe(true);
    });

    it('들킨 뒤에는 민구가 뛰어서 멀어져도 하던 시치미를 끝까지 뗀다', () => {
      const stroll = new Stroll(proud());
      walkNear(stroll, -BORI.barkDistance - 20);
      stroll.approach(SHOP_DOOR);
      const poses = new Set<string>();
      playUntil(
        stroll,
        () => {
          if (stroll.speech?.from === 'bori') poses.add(stroll.isBoriBarking ? '짖기' : '딴청');
          return stroll.journey.morning.greeted.includes('bori');
        },
        { isIdle: true },
      );
      expect([...poses]).toEqual(['짖기']);
    });

    it('들킨 뒤에는 조금 물러나도 안 흔들고, 멀리 갔다 오면 또 흔들다가 들킨다', () => {
      const stroll = new Stroll(proud());
      walkNear(stroll, BORI.barkDistance - 30);
      hearOut(stroll);
      walkNear(stroll, BORI.barkDistance + 30);
      expect(stroll.isBoriWagging).toBe(false);
      expect(stroll.isBoriBarking).toBe(false);

      walkNear(stroll, BORI.wagDistance + 10);
      walkNear(stroll, BORI.barkDistance + 30);
      expect(stroll.isBoriWagging).toBe(true);
      stroll.drainEvents();
      walkNear(stroll, BORI.barkDistance - 30);
      run(stroll, BORI.pretendAfterMs);
      expect(stroll.isBoriBarking).toBe(true);
      expect(stroll.speech).toBeNull();
      expect(countBarks(stroll)).toBe(1);
    });

    it('꼬리를 흔드는 보리에게 말을 걸면 바로 들키고, 짖는 소리는 대화에서만 난다', () => {
      const stroll = new Stroll(proud({ abilities: strong }));
      walkNear(stroll, BORI.barkDistance + 20);
      stroll.drainEvents();
      stroll.approach(errand('bori'));
      waitUntilBusy(stroll);
      expect(spokenIn(stroll)[0]?.sound).toBe('bark');
      expect(stroll.isBoriWagging).toBe(false);
      expect(stroll.isBoriBarking).toBe(true);
      run(stroll, 3000);
      expect(countBarks(stroll)).toBe(0);
    });

    it('할머니와 이야기하며 지나갈 때는 못 봐서, 보리가 그대로 꼬리를 흔든다', () => {
      const stroll = storyOn(2, { ...NEW_JOURNEY, lastStars: 3 });
      let nearbyMs = 0;
      playThrough(stroll, {
        onFrame: () => {
          if (stroll.activity.kind === 'free') return;
          if (Math.abs(stroll.mingu.x - boriX) >= BORI.barkDistance) return;
          nearbyMs += STEP_MS;
          expect(stroll.isBoriWagging).toBe(true);
        },
      });
      expect(nearbyMs).toBeGreaterThan(BORI.pretendAfterMs);
      expect(countBarks(stroll)).toBe(0);
    });

    it('친해진 보리는 별 셋을 딴 다음 날 반갑게 짖고, 아니면 조용히 따라온다', () => {
      const heardWith = (lastStars: Stars) => {
        const stroll = new Stroll(proud({ lastStars, doneErrands: ['bori'] }));
        run(stroll, 200);
        const { isBoriWagging } = stroll;
        const poses = new Set<string>();
        for (let elapsed = 0; elapsed < 10_000; elapsed += STEP_MS) {
          stroll.update(STEP_MS);
          const { speech, isBoriBarking } = stroll;
          if (speech) poses.add(`${speech.line.speaker}: ${isBoriBarking ? '짖기' : '꼬리'}`);
        }
        stroll.walkTo(WALK_RANGE.max);
        run(stroll, 20_000);
        return { isBoriWagging, poses: [...poses], barks: countBarks(stroll) };
      };
      const poses = ['bori: 짖기', 'mingu: 꼬리'];
      expect(heardWith(3)).toEqual({ isBoriWagging: true, poses, barks: 1 });
      expect(heardWith(2)).toEqual({ isBoriWagging: false, poses: [], barks: 0 });
    });

    it('친해진 보리는 별이 몇 개든 쓰다듬는 동안 꼬리를 흔든다', () => {
      const stroll = new Stroll(proud({ lastStars: 1, doneErrands: ['bori'] }));
      run(stroll, 200);
      expect(stroll.isBoriWagging).toBe(false);
      stroll.approach({ kind: 'chat', id: 'bori' });
      waitUntilBusy(stroll);
      expect(stroll.isBoriWagging).toBe(true);
    });

    it.each([{ doneErrands: [] }, { doneErrands: ['bori'] }] as const)(
      '양아치나 한결이 와 있는 동안에는 꼬리를 흔들지 않는다: $doneErrands',
      ({ doneErrands }) => {
        let framesNearby = 0;
        for (const day of [2, 3]) {
          const stroll = storyOn(day, { ...NEW_JOURNEY, lastStars: 3, doneErrands });
          playThrough(stroll, {
            onFrame: () => {
              const { castNow, mingu } = stroll;
              if (!INTRUDER_IDS.some((id) => castNow.has(id))) return;
              const gap = Math.abs((castNow.get('bori')?.x ?? Infinity) - mingu.x);
              if (gap < BORI.wagDistance) framesNearby += 1;
              expect(stroll.isBoriWagging).toBe(false);
            },
          });
        }
        expect(framesNearby).toBeGreaterThan(0);
      },
    );
  });
});

describe('찻집 안', () => {
  const { teahouse } = ROOMS;
  const BREW = errand('brew');

  const visit = (journey: Journey = toldOn(1)): Stroll => enterRoom('teahouse', journey);

  /** 손님이 말한 빛깔마다 바로 건진다 */
  function brewPerfectly(stroll: Stroll): void {
    playThrough(stroll, {
      onFrame: () => {
        const { activity } = stroll;
        if (activity.kind !== 'brew' || !activity.game.cup) return;
        if (activity.game.shade === BREW_WISHES[activity.game.cup.wish]) stroll.press();
      },
      isPressing: false,
    });
  }

  it('찻집 문을 누르면 걸어가서 들어가고, 나오면 문 앞에 다시 선다', () => {
    const stroll = new Stroll(toldOn(1));
    expect(stroll.spots).toContainEqual({
      target: { kind: 'enter', id: 'teahouse' },
      x: teahouse.doorX,
      mark: 'errand',
    });
    stroll.approach({ kind: 'enter', id: 'teahouse' });
    run(stroll, 10_000);
    expect(stroll.room).toBe('teahouse');
    expect(stroll.mingu.x).toBe(teahouse.enterX);
    expect(stroll.drainEvents()).toContainEqual({ type: 'moved' });

    stroll.approach({ kind: 'exit' });
    run(stroll, 1000);
    expect(stroll.room).toBeNull();
    expect(stroll.mingu.x).toBe(teahouse.doorX);
    expect(stroll.journey).toEqual(toldOn(1));
  });

  it('안에 있는 동안 골목은 멈춰서 기다리고, 방 밖으로는 못 걸어 나간다', () => {
    const stroll = visit();
    const passersby = stroll.passersby.map(({ x }) => x);
    stroll.steer(1);
    run(stroll, 3000);
    expect(stroll.mingu.x).toBe(teahouse.walkRange.max);
    expect(stroll.passersby.map(({ x }) => x)).toEqual(passersby);
  });

  it('들어가는 순간에 골목 행인이 엉뚱한 데서 놀라지 않는다', () => {
    for (let waitMs = 0; waitMs < 40_000; waitMs += 500) {
      const stroll = new Stroll(toldOn(1));
      run(stroll, waitMs);
      stroll.approach({ kind: 'enter', id: 'teahouse' });
      let before = stroll.passersby;
      while (!stroll.room) {
        before = stroll.passersby;
        stroll.update(STEP_MS);
      }
      expect(stroll.passersby.map(({ isScared }) => isScared)).toEqual(
        before.map(({ isScared }) => isScared),
      );
    }
  });

  it('말을 건 뒤에 한 번 더 누르면 나가지 않고 같은 사람과 또 말한다', () => {
    const journey = finishErrand(toldOn(1), 'brew', NOTHING);
    for (const id of TEA_DRINKER_IDS) {
      const stroll = visit(journey);
      stroll.approach({ kind: 'guest', id });
      run(stroll, 3000);
      playThrough(stroll);
      const { x } = stroll.mingu;
      stroll.interact();
      run(stroll, 1000);
      expect(stroll.room).toBe('teahouse');
      expect(stroll.activity.kind).toBe('talk');
      expect(stroll.mingu.x).toBe(x);
    }
  });

  it('문 쪽을 보고 누르면 나간다', () => {
    const stroll = visit();
    stroll.walkTo(teahouse.walkRange.min);
    run(stroll, 1000);
    stroll.interact();
    run(stroll, 1000);
    expect(stroll.room).toBeNull();
  });

  it('사람들 앞에 멈춰 서면 얼굴을 가리지 않게 비켜선다', () => {
    const stroll = visit();
    for (const id of TEA_DRINKER_IDS) {
      const { x } = teahouse.guests[id];
      stroll.walkTo(x);
      run(stroll, 3000);
      expect(Math.abs(stroll.mingu.x - x)).toBeGreaterThanOrEqual(ELBOW_ROOM);
    }
  });

  it('차를 우리면 도울 수 있는 횟수를 하나 쓰고, 그날부터 냉차를 판다', () => {
    const stroll = visit();
    stroll.approach(BREW);
    brewPerfectly(stroll);
    const { journey } = stroll;
    expect(journey).toMatchObject({ brewCount: 1, morning: { errands: ['brew'], perfectCups: 3 } });
    expect(stroll.drainEvents().at(-1)).toEqual({
      type: 'brewed',
      isFirst: true,
      price: teaPrice(journey),
    });
    const guest = stroll.spots.find(({ x }) => x === teahouse.guests['tea-grandpa'].x);
    expect(guest).toMatchObject({ target: { kind: 'guest', id: 'tea-grandpa' }, mark: null });
    stroll.approach({ kind: 'exit' });
    run(stroll, 3000);
    // 할 일은 끝났고, 단골에게 들을 소문만 남았다
    const door = stroll.spots.find(({ x }) => x === teahouse.doorX);
    expect(door?.mark).toBe('rumor');
  });

  it('단골에게 걸어가서 소문을 들으면 알려 주고, 다시 누르면 수다를 떤다', () => {
    const stroll = visit();
    const { x, standX } = teahouse.guests.auntie;
    stroll.approach({ kind: 'rumor', id: 'truck-uncle' });
    waitUntilBusy(stroll);
    expect(stroll.mingu.x).toBe(standX);
    expect(stroll.activity.kind).toBe('talk');
    playThrough(stroll);
    expect(stroll.drainEvents()).toContainEqual({ type: 'rumored', rumor: 'truck-uncle' });
    expect(stroll.journey.morning).toMatchObject({ rumors: ['truck-uncle'], errands: [] });
    expect(stroll.spots.find((spot) => spot.x === x)?.target).toEqual({
      kind: 'guest',
      id: 'auntie',
    });
  });

  it('손을 놓고 있어도 언젠가 끝나고, 한 번에 맞춘 잔은 없다', () => {
    const stroll = visit();
    stroll.approach(BREW);
    playThrough(stroll, { isPressing: false });
    expect(stroll.journey).toMatchObject({ brewCount: 1, morning: { perfectCups: 0 } });
  });

  it('올 때마다 이야기가 다르고, 다 듣고 나면 마지막 이야기를 되풀이한다', () => {
    const firstLines = [0, 1, 2, 3].map((brewCount) => {
      const stroll = visit(toldOn(1, { ...NEW_JOURNEY, brewCount }));
      stroll.approach(BREW);
      run(stroll, 3000);
      return stroll.activity.kind === 'talk' ? stroll.activity.lines[0]?.text : null;
    });
    expect(new Set(firstLines.slice(0, 3)).size).toBe(3);
    expect(firstLines[3]).toBe(firstLines[2]);
  });

  it.each([1, 2, 3])(
    '%i일차: 안에 있는 사람마다 할 말이 있고, 듣는 데는 횟수를 쓰지 않는다',
    (day) => {
      const journey = finishErrand(toldOn(day), 'brew', NOTHING);
      for (const id of TEA_DRINKER_IDS) {
        const stroll = visit(journey);
        stroll.approach({ kind: 'guest', id });
        run(stroll, 3000);
        expect(stroll.activity.kind).toBe('talk');
        expect(Math.sign(teahouse.guests[id].x - stroll.mingu.x)).toBe(stroll.mingu.heading);
        playThrough(stroll);
        expect(stroll.journey).toEqual(journey);
      }
    },
  );
});

describe('우리 가게 들어가기', () => {
  const { shop } = ROOMS;

  const visit = (journey: Journey = toldOn(1)): Stroll => enterRoom('shop', journey);

  /** 새미와 재료를 손질하기 시작해서 놀이가 나올 때까지 간다 */
  function cookOn(day: number): Stroll {
    const stroll = visit(toldOn(day));
    stroll.approach({ kind: 'prep' });
    playUntil(stroll, () => stroll.activity.kind === 'cook');
    stroll.drainEvents();
    return stroll;
  }

  it('문은 골목에서 민구가 가게 앞에 서는 자리에 있다', () => {
    expect(shop.doorX).toBe(ALLEY_PLACES.shop);
  });

  it('문을 등지고 들어와서 안쪽을 본다', () => {
    for (const id of ['shop', 'teahouse'] as const) {
      const stroll = new Stroll(toldOn(1));
      stroll.approach({ kind: 'enter', id });
      run(stroll, 10_000);
      expect(Math.sign(stroll.mingu.x - ROOMS[id].exit.x)).toBe(stroll.mingu.heading);
    }
  });

  it.each([1, 2, 3])('%i일차: 손을 놓고 있어도 재료 손질이 끝나고, 하루에 한 번뿐이다', (day) => {
    const stroll = cookOn(day);
    playThrough(stroll, { isPressing: false });
    const { journey } = stroll;
    expect(journey.morning).toMatchObject({ prepStars: 0, errands: [] });
    expect(stroll.drainEvents().at(-1)).toMatchObject({
      type: 'prepped',
      id: PREP_BY_DAY[day - 1],
      stars: 0,
    });
    stroll.approach({ kind: 'prep' });
    run(stroll, 1000);
    expect(stroll.activity.kind).toBe('free');
  });

  it('잘 썬 만큼 별을 받고, 놀이에서 난 소리를 하나씩 알려 준다', () => {
    const stroll = cookOn(3);
    playThrough(stroll, {
      isPressing: false,
      onFrame: () => {
        const { activity } = stroll;
        if (activity.kind !== 'cook' || activity.run.id !== 'slice') return;
        const { game } = activity.run;
        if (game.berry) game.slice(game.berry.tip);
      },
    });
    expect(stroll.journey.morning.prepStars).toBe(3);
    const types = stroll.drainEvents().map(({ type }) => type);
    expect(types.filter((type) => type === 'sliced')).toHaveLength(6);
    expect(types.at(-1)).toBe('prepped');
  });

  it('재료를 손질할 때와 마치고 말을 걸 때 모두 새미를 보고 선다', () => {
    const stroll = cookOn(1);
    expect(stroll.mingu.x).toBe(shop.guests.saemi.standX);
    expect(stroll.mingu.heading).toBe(-1);
    playThrough(stroll, { isPressing: false });
    stroll.approach({ kind: 'guest', id: 'saemi' });
    run(stroll, 100);
    expect(stroll.activity.kind).toBe('talk');
    expect(stroll.mingu.heading).toBe(-1);
  });

  it('조리대가 넓어도, 말을 마친 자리에서 한 번 더 누르면 새미와 또 말한다', () => {
    const stroll = cookOn(1);
    playThrough(stroll, { isPressing: false });
    stroll.interact();
    run(stroll, 1000);
    expect(stroll.room).toBe('shop');
    expect(stroll.activity.kind).toBe('talk');
  });

  it('입간판 앞에서 한 번 더 누르면 나가지 않고 문을 연다', () => {
    const stroll = visit();
    stroll.walkTo(ROOMS.shop.sign.standX);
    run(stroll, 1000);
    stroll.interact();
    run(stroll, 1000);
    expect(stroll.room).toBe('shop');
    expect(stroll.activity.kind).toBe('prepare');
  });
});

describe('건너뛰기', () => {
  const FOES = { 1: 'chan', 2: 'duchil', 3: 'sanggu' } as const;
  const ALLEY_DAYS = [1, 2, 3] as const;
  /** 어떤 부탁이든 들어줄 수 있는 마지막 날 아침 */
  const readyForAll = (): Journey =>
    toldOn(LAST_ALLEY_DAY, {
      ...NEW_JOURNEY,
      abilities: { stamina: 9, dexterity: 9, kindness: 9 },
    });

  /** 걸어가서 막 시작한 부탁 */
  function begin(id: ErrandId): Stroll {
    const stroll = new Stroll(readyForAll());
    stroll.approach(errand(id));
    waitUntilBusy(stroll);
    stroll.drainEvents();
    return stroll;
  }

  /** 건물에 들어가서 막 말을 건 산책 */
  function beginInside(room: RoomId, target: StrollTarget): Stroll {
    const stroll = enterRoom(room, readyForAll());
    stroll.approach(target);
    waitUntilBusy(stroll);
    return stroll;
  }

  it.each(ALLEY_DAYS)('%i일차: 한 번 누르면 싸움까지, 두 번이면 싸움을 넘긴다', (day) => {
    const stroll = storyOn(day);
    stroll.skip();
    expect(stroll.activity).toMatchObject({ kind: 'fight', foe: FOES[day] });
    const foe = stroll.castNow.get(FOES[day]);
    if (!foe) throw new Error('싸울 상대가 없다');
    // 걷지 않고 왔어도 제자리에 마주 서 있다
    expect(foe.isWalking).toBe(false);
    expect(foe.x + foe.heading * FIGHT_DISTANCE).toBe(stroll.mingu.x);
    expect(foe.heading).toBe(-stroll.mingu.heading);

    stroll.skip();
    expect(stroll.activity.kind).not.toBe('fight');
    expect(stroll.canSkip).toBe(true);
    stroll.skip();
    expect(stroll.activity.kind).toBe('free');
    expect(stroll.canSkip).toBe(false);
    expect(stroll.journey).toEqual(toldOn(day));
  });

  it.each(ALLEY_DAYS)('%i일차: 다 건너뛰어도 끝까지 들은 것과 같은 골목이 된다', (day) => {
    const [heard, skipped] = [storyOn(day), storyOn(day)];
    playThrough(heard);
    while (skipped.canSkip) skipped.skip();
    for (const stroll of [heard, skipped]) run(stroll, 20_000);
    expect([...skipped.castNow.keys()].sort()).toEqual([...heard.castNow.keys()].sort());
    expect(skipped.mingu.x).toBe(heard.mingu.x);
    expect(skipped.bundleHolder).toBe(heard.bundleHolder);
    expect(skipped.isVillainHere).toBe(false);
  });

  it('이야기를 끝까지 건너뛰면 양아치와 한결은 이미 떠나고 없다', () => {
    const stroll = storyOn(2);
    while (stroll.canSkip) stroll.skip();
    // 막 이야기가 끝난 할머니만 아직 곁에 있다
    expect([...stroll.castNow.keys()].sort()).toEqual([...RESIDENT_IDS, 'sundeok'].sort());
    expect(stroll.isVillainHere).toBe(false);
  });

  it.each([2, 3])('%i일차: 건너뛸 때마다 친해진 보리는 바로 곁의 빈자리에 앉아 있다', (day) => {
    const stroll = storyOn(day, { ...NEW_JOURNEY, doneErrands: ['bori', 'kitten'] });
    while (stroll.canSkip) {
      stroll.skip();
      const bori = stroll.castNow.get('bori');
      if (!bori) throw new Error('보리가 없다');
      expect(bori.isWalking).toBe(false);
      expect(Math.abs(bori.x - stroll.mingu.x)).toBeLessThanOrEqual(BORI.farDistance);
      expect(standingGap(stroll)).toBeGreaterThanOrEqual(ELBOW_ROOM);
    }
  });

  it.each(ALLEY_DAYS)('%i일차: 언제 건너뛰어도 행인은 싸움 뒤에서 이미 비켜나 있다', (day) => {
    for (let waitedMs = 0; waitedMs < 20_000; waitedMs += 500) {
      const stroll = new Stroll({ ...NEW_JOURNEY, day });
      if (day > 1) {
        run(stroll, waitedMs);
        stroll.approach({ kind: 'main' });
        waitUntilBusy(stroll);
      } else run(stroll, waitedMs);
      stroll.skip();
      expect(stroll.activity.kind).toBe('fight');
      expectPassersbyKeepAway(stroll, STEP_MS);
    }
  });

  it('건너뛴 싸움은 한 대도 안 맞았어도 잘 싸운 것으로 치지 않는다', () => {
    const stroll = storyOn(1);
    while (stroll.canSkip) stroll.skip();
    const types = stroll.drainEvents().map(({ type }) => type);
    expect(types).not.toContain('flawless');
    expect(types).toContain('skipped');
    expect(stroll.journey.abilities).toEqual(STARTING_ABILITIES);
  });

  it('보리가 도우러 온 싸움을 건너뛰면 보리는 제자리로 돌아간다', () => {
    const stroll = storyOn(1);
    stroll.skip();
    const { activity } = stroll;
    if (activity.kind !== 'fight') throw new Error('싸우고 있지 않다');
    playUntil(stroll, () => activity.game.isRescued, { isIdle: true });
    while (stroll.canSkip) stroll.skip();
    run(stroll, 10_000);
    expect(stroll.castNow.get('bori')?.x).toBe(RESIDENT_XS.bori);
  });

  it('부탁은 놀이에서 한 번 멈추고, 놀이를 건너뛰어도 받을 것은 받는다', () => {
    const stroll = begin('boxes');
    stroll.skip();
    expect(stroll.activity.kind).toBe('push');
    stroll.skip();
    expect(stroll.activity.kind).toBe('talk');
    stroll.skip();
    expect(stroll.journey.morning.errands).toEqual(['boxes']);
    expect(stroll.drainEvents()).toContainEqual({ type: 'rewarded', gain: 'stamina', gift: null });
  });

  it('받는 것이 달라지는 고르기는 건너뛰지 못하고 직접 고른다', () => {
    const stroll = begin('kitten');
    stroll.skip();
    const { activity } = stroll;
    expect(activity.kind).toBe('choose');
    expect(stroll.canSkip).toBe(false);
    stroll.skip();
    expect(stroll.activity).toBe(activity);
    stroll.choose(1);
    stroll.skip();
    expect(stroll.journey.morning.errands).toEqual(['kitten']);
    expect(stroll.journey.abilities.stamina).toBe(10);
  });

  it('어느 쪽을 골라도 같은 것을 받는 일은 고르기까지 건너뛴다', () => {
    const stroll = begin('bori');
    stroll.skip();
    expect(stroll.journey.morning.gifts).toEqual(['bori']);
    expect(stroll.canSkip).toBe(false);
  });

  it('달리기를 건너뛰면 다 달린 자리에 가 있다', () => {
    const stroll = begin('run');
    stroll.skip();
    expect(stroll.activity.kind).toBe('run');
    stroll.skip();
    expect(stroll.mingu.x).toBe(RUN_GAME.toX);
  });

  it('차 우리기와 재료 손질은 건너뛰기 전까지 잘한 것만 친다', () => {
    const brewing = beginInside('teahouse', errand('brew'));
    while (brewing.canSkip) brewing.skip();
    expect(brewing.journey.brewCount).toBe(1);
    expect(brewing.journey.morning.perfectCups).toBe(0);

    const cooking = beginInside('shop', { kind: 'prep' });
    while (cooking.canSkip) cooking.skip();
    expect(cooking.journey.morning.prepStars).toBe(0);
    expect(cooking.activity.kind).toBe('free');
  });

  it('걸어 다니거나 장사를 준비하는 동안에는 건너뛸 것이 없다', () => {
    const stroll = new Stroll(toldOn(1));
    expect(stroll.canSkip).toBe(false);
    stroll.skip();
    expect(stroll.drainEvents()).toEqual([]);
    stroll.approach(SHOP_DOOR);
    run(stroll, 100);
    stroll.approach({ kind: 'open' });
    run(stroll, 1000);
    expect(stroll.activity.kind).toBe('prepare');
    expect(stroll.canSkip).toBe(false);
  });
});
