import { describe, expect, it } from 'vitest';
import {
  eventFor,
  isBoriFriend,
  nthOrLast,
  waitingStory,
} from '../../../src/core/alley/happenings';
import {
  NEW_JOURNEY,
  finishErrand,
  finishMainStory,
  finishPrep,
  type Journey,
} from '../../../src/core/alley/journey';
import { ERRANDS } from '../../../src/data/alley/errands';
import { KITCHEN_TALK, PREP_STORIES } from '../../../src/data/alley/kitchen';
import { LAST_ALLEY_DAY, MAIN_STORIES } from '../../../src/data/alley/mainStories';
import { say } from '../../../src/data/alley/script';
import { BORI_FRIEND_TALK, SMALL_TALK } from '../../../src/data/alley/smallTalk';
import { BREW_STORIES, TEAHOUSE_TALK } from '../../../src/data/alley/teahouse';

const NOTHING = { gain: null, gift: null } as const;
const brewedTimes = (brewCount: number): Journey => ({ ...NEW_JOURNEY, brewCount });

describe('누르면 벌어지는 이야기', () => {
  it('메인 이야기는 하루에 한 번만 기다리고 있다', () => {
    expect(waitingStory(NEW_JOURNEY)).toBe(MAIN_STORIES[0]);
    expect(eventFor({ kind: 'main' }, NEW_JOURNEY)?.opening).toBe(MAIN_STORIES[0]?.steps);
    const told = finishMainStory(NEW_JOURNEY);
    expect(waitingStory(told)).toBe(null);
    expect(eventFor({ kind: 'main' }, told)).toBe(null);
  });

  it('차 우리기는 할 때마다 이야기가 달라지고, 다 떨어지면 마지막 것을 되풀이한다', () => {
    const storyAt = (count: number) => eventFor({ kind: 'errand', id: 'brew' }, brewedTimes(count));
    expect(storyAt(0)).toBe(BREW_STORIES[0]);
    expect(storyAt(1)).toBe(BREW_STORIES[1]);
    expect(storyAt(BREW_STORIES.length + 5)).toBe(BREW_STORIES.at(-1));
  });

  it('다른 동네 일은 적어 둔 이야기 그대로다', () => {
    expect(eventFor({ kind: 'errand', id: 'boxes' }, NEW_JOURNEY)).toBe(ERRANDS.boxes);
  });

  it('아직 못 하는 일을 누르면 무엇을 얼마나 키워야 하는지 알려 준다', () => {
    const locked = JSON.stringify(eventFor({ kind: 'errand', id: 'sign' }, NEW_JOURNEY));
    expect(locked).toContain('손재주 3부터 할 수 있다. (지금 1)');
  });

  it('이미 끝낸 일은 다시 벌어지지 않는다', () => {
    const done = finishErrand(NEW_JOURNEY, 'boxes', NOTHING);
    expect(eventFor({ kind: 'errand', id: 'boxes' }, done)).toBe(null);
  });

  it('보리와 친해지면 보리가 다르게 군다', () => {
    const friend: Journey = { ...NEW_JOURNEY, doneErrands: ['bori'] };
    expect(isBoriFriend(NEW_JOURNEY)).toBe(false);
    expect(isBoriFriend(friend)).toBe(true);
    expect(eventFor({ kind: 'chat', id: 'bori' }, NEW_JOURNEY)?.opening).toEqual([
      say(...(SMALL_TALK.bori[0] ?? [])),
    ]);
    expect(eventFor({ kind: 'chat', id: 'bori' }, friend)?.opening).toEqual([
      say(...BORI_FRIEND_TALK),
    ]);
  });

  it('찻집 단골의 말은 날마다 다르고, 적어 둔 날이 지나면 할 말이 없다', () => {
    const talkOn = (day: number) =>
      eventFor({ kind: 'guest', id: 'auntie' }, { ...NEW_JOURNEY, day });
    expect(talkOn(1)?.opening).toEqual([say(...(TEAHOUSE_TALK.auntie[0] ?? []))]);
    expect(talkOn(2)?.opening).not.toEqual(talkOn(1)?.opening);
    expect(talkOn(LAST_ALLEY_DAY + 1)).toBe(null);
  });

  it('재료 손질은 날마다 다른 이야기이고, 마친 뒤에는 새미와 그냥 말을 나눈다', () => {
    const storyOn = (day: number) => eventFor({ kind: 'prep' }, { ...NEW_JOURNEY, day });
    expect([1, 2, 3].map(storyOn)).toEqual([
      PREP_STORIES.whisk,
      PREP_STORIES.zest,
      PREP_STORIES.slice,
    ]);
    const done = finishPrep(NEW_JOURNEY, 3);
    expect(eventFor({ kind: 'prep' }, done)).toBeNull();
    expect(eventFor({ kind: 'guest', id: 'saemi' }, done)?.opening).toEqual([
      say(...(KITCHEN_TALK[0] ?? [])),
    ]);
  });
});

describe('준비한 만큼 달라지기', () => {
  it('준비한 것이 다 떨어지면 마지막 것을 되풀이한다', () => {
    expect([0, 1, 2, 9].map((index) => nthOrLast(['가', '나', '다'], index))).toEqual([
      '가',
      '나',
      '다',
      '다',
    ]);
  });
});
