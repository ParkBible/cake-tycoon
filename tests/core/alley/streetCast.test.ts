import { describe, expect, it } from 'vitest';
import { StreetCast } from '../../../src/core/alley/streetCast';
import { Walker } from '../../../src/core/alley/walker';
import { CALLERS, type Caller } from '../../../src/data/alley/favors';
import { MAIN_STORIES, type MainStory } from '../../../src/data/alley/mainStories';
import { RESIDENT_IDS } from '../../../src/data/alley/smallTalk';
import {
  ENTER_DISTANCE,
  TALK_DISTANCE,
  WALK_RANGE,
  WALK_SPEED,
} from '../../../src/data/alley/street';

const STORY = MAIN_STORIES.find(({ person, staysAround }) => person !== 'saemi' && !staysAround);
if (!STORY) throw new Error('떠나는 사람이 나오는 이야기가 없다');
const story: MainStory = STORY;
const SPEEDS = { boriSpeed: 100, isInStory: true };

const [CALLER] = CALLERS;
if (!CALLER) throw new Error('볼일이 있어 나오는 이웃이 없다');

interface Opening {
  readonly minguX?: number;
  readonly isStoryWaiting?: boolean;
  readonly caller?: Caller | null;
}

function openStreet({ minguX = 600, isStoryWaiting = true, caller = null }: Opening = {}) {
  const mingu = new Walker(minguX, WALK_RANGE);
  return { mingu, cast: new StreetCast(mingu, story, isStoryWaiting, caller) };
}

describe('StreetCast', () => {
  it('늘 있는 이웃이 나와 있고, 아직 안 들은 이야기가 있으면 그 사람도 나와 있다', () => {
    expect([...openStreet().cast.now.keys()]).toEqual([...RESIDENT_IDS, story.person]);
    const told = openStreet({ isStoryWaiting: false }).cast;
    expect([...told.now.keys()]).toEqual(RESIDENT_IDS);
    expect(told.partner).toBeNull();
  });

  it('불려 나온 사람은 화면 밖에서 걸어와 서고, 민구와 마주 본다', () => {
    const { cast, mingu } = openStreet();
    cast.direct({ kind: 'gather', xs: { chan: 640 } });
    expect(cast.xOf('chan')).toBe(640 + ENTER_DISTANCE);
    expect(cast.isEntering).toBe(true);
    expect(cast.hasIntruder).toBe(true);
    expect(cast.stagedXs).toEqual([640]);

    cast.update(10_000, SPEEDS);
    cast.update(1, SPEEDS);
    expect(cast.isEntering).toBe(false);
    expect(cast.xOf('chan')).toBe(640);
    cast.faceScene();
    expect(mingu.heading).toBe(1);
    expect(cast.now.get('chan')?.heading).toBe(-1);
  });

  it('떠난 사람은 화면 밖까지 가면 골목에서 사라진다', () => {
    const { cast } = openStreet();
    cast.direct({ kind: 'gather', xs: { chan: 640 } });
    cast.update(10_000, SPEEDS);
    cast.direct({ kind: 'leave', who: ['chan'] });
    expect(cast.isLeaving('chan')).toBe(true);
    expect(cast.stagedXs).toEqual([]);
    cast.update(10_000, SPEEDS);
    cast.update(1, SPEEDS);
    expect(cast.now.has('chan')).toBe(false);
  });

  it('양아치는 허둥지둥 달아나고, 한결은 떠날 때도 서두르지 않는다', () => {
    const { cast } = openStreet();
    cast.direct({ kind: 'gather', xs: { chan: 640, hangyeol: 670 } });
    cast.update(10_000, SPEEDS);
    cast.direct({ kind: 'leave', who: ['chan', 'hangyeol'] });
    cast.update(1000, SPEEDS);
    expect(cast.xOf('chan')).toBe(640 + WALK_SPEED.leave);
    expect(cast.xOf('hangyeol')).toBe(670 + WALK_SPEED.saunter);
  });

  it('한결이 나와 있는 동안은 떠나는 뒷모습이 사라질 때까지 알 수 있다', () => {
    const { cast } = openStreet();
    expect(cast.hasVillain).toBe(false);
    cast.direct({ kind: 'gather', xs: { hangyeol: 640 } });
    expect(cast.hasVillain).toBe(true);
    cast.update(10_000, SPEEDS);
    cast.direct({ kind: 'leave', who: ['hangyeol'] });
    expect(cast.hasVillain).toBe(true);
    cast.update(10_000, SPEEDS);
    cast.update(1, SPEEDS);
    expect(cast.hasVillain).toBe(false);
  });

  it('함께 걷던 사람이 자리를 옮기는 것은 누가 끼어든 것이 아니다', () => {
    const { cast } = openStreet();
    cast.direct({ kind: 'gather', xs: { [story.person]: 640 } });
    expect(cast.hasIntruder).toBe(false);
  });

  it('함께 걷는 사람은 가는 쪽으로 한 걸음 앞선다', () => {
    const { cast, mingu } = openStreet({ minguX: 300 });
    cast.walkTogether(500);
    mingu.update(10_000, 100);
    cast.update(10_000, SPEEDS);
    expect(mingu.x).toBe(500);
    expect(cast.partner?.x).toBe(500 + TALK_DISTANCE);
  });

  it('이야기를 마친 사람은 갈 데까지 간 다음에 사라진다', () => {
    const { cast } = openStreet();
    cast.sendOff(story);
    cast.dismiss(story);
    expect(cast.now.has(story.person)).toBe(true);
    cast.update(10_000, SPEEDS);
    cast.dismiss(story);
    expect(cast.now.has(story.person)).toBe(false);
  });

  it('볼일이 있는 이웃은 골목 끝에서 걸어와서 볼일이 있는 데를 바라보고 선다', () => {
    const { cast } = openStreet({ isStoryWaiting: false });
    cast.bringOut(CALLER);
    const walker = cast.now.get(CALLER.person);
    expect(walker?.x).toBe(CALLER.x + ENTER_DISTANCE);
    expect(walker?.isWalking).toBe(true);
    expect(cast.hasIntruder).toBe(false);

    cast.update(10_000, SPEEDS);
    expect(walker?.x).toBe(CALLER.x);
    const looking = Math.sign(CALLER.looksAtX - CALLER.x);
    expect(walker?.heading).toBe(looking);

    // 다 온 뒤에는 말을 건 사람을 봐도 고개가 저절로 돌아가지 않는다
    walker?.face(CALLER.x - looking);
    cast.update(1000, SPEEDS);
    expect(walker?.heading).toBe(-looking);
  });

  it('이미 볼일을 보러 나온 이웃은 처음부터 제자리에 서 있다', () => {
    const { cast } = openStreet({ isStoryWaiting: false, caller: CALLER });
    const walker = cast.now.get(CALLER.person);
    expect(walker).toMatchObject({ x: CALLER.x, isWalking: false });
    expect(walker?.heading).toBe(Math.sign(CALLER.looksAtX - CALLER.x));
  });

  it('바로 옮기면 볼일이 있어 걸어오던 이웃도 제자리에 선다', () => {
    const { cast } = openStreet({ isStoryWaiting: false });
    cast.bringOut(CALLER);
    cast.settle();
    const walker = cast.now.get(CALLER.person);
    expect(walker).toMatchObject({ x: CALLER.x, isWalking: false });
    expect(walker?.heading).toBe(Math.sign(CALLER.looksAtX - CALLER.x));
  });

  it('바로 옮기면 걸어오던 사람은 서서 마주 보고, 떠나던 사람은 사라진다', () => {
    const { cast, mingu } = openStreet({ minguX: 300 });
    cast.direct({ kind: 'gather', xs: { chan: 640 } });
    cast.settle();
    expect(cast.xOf('chan')).toBe(640);
    cast.direct({ kind: 'leave', who: ['chan'] });
    cast.walkTogether(500);
    cast.direct({ kind: 'gather', xs: { duchil: 560 } });
    mingu.arrive();
    cast.arrive();
    expect(cast.partner?.x).toBe(500 + TALK_DISTANCE);
    expect(cast.isEntering).toBe(false);
    expect(cast.xOf('duchil')).toBe(560);
    expect(mingu.heading).toBe(1);
    expect(cast.now.get('duchil')?.heading).toBe(-1);
    expect(cast.now.has('chan')).toBe(false);
  });
});
