import { describe, expect, it } from 'vitest';
import { NEW_SAVE, type SaveData } from '../../src/core/save';
import { isStoryNew, isStoryOpen, markStorySeen, newStoryAfter } from '../../src/core/story';
import { LAST_DAY } from '../../src/data/days';

const cleared = (day: number): SaveData => ({ ...NEW_SAVE, stars: { [day]: 1 } });

describe('isStoryOpen', () => {
  it('인트로는 처음부터 볼 수 있다', () => {
    expect(isStoryOpen(NEW_SAVE, 'intro')).toBe(true);
  });

  it('5일차 이야기는 5일차 목표를 채워야 열린다', () => {
    expect(isStoryOpen(NEW_SAVE, 'day-5')).toBe(false);
    expect(isStoryOpen({ ...NEW_SAVE, stars: { 5: 0 } }, 'day-5')).toBe(false);
    expect(isStoryOpen(cleared(5), 'day-5')).toBe(true);
  });

  it('한 번 본 이야기도 다시 볼 수 있게 열려 있다', () => {
    expect(isStoryOpen(markStorySeen(cleared(5), 'day-5'), 'day-5')).toBe(true);
  });
});

describe('isStoryNew', () => {
  it('열렸는데 아직 안 본 이야기만 새 이야기다', () => {
    expect(isStoryNew(cleared(5), 'day-5')).toBe(true);
    expect(isStoryNew(cleared(5), 'day-10')).toBe(false);
    expect(isStoryNew(markStorySeen(cleared(5), 'day-5'), 'day-5')).toBe(false);
  });
});

describe('newStoryAfter', () => {
  it('5·10일차와 마지막 날을 깨면 그날 이야기가 이어진다', () => {
    expect(newStoryAfter(cleared(5), 5, 1)).toBe('day-5');
    expect(newStoryAfter(cleared(10), 10, 3)).toBe('day-10');
    expect(newStoryAfter(cleared(LAST_DAY), LAST_DAY, 1)).toBe('ending');
  });

  it('이야기가 없는 날은 이어지지 않는다', () => {
    expect(newStoryAfter(cleared(3), 3, 1)).toBeNull();
  });

  it('이미 본 이야기는 이어지지 않는다', () => {
    expect(newStoryAfter(markStorySeen(cleared(5), 'day-5'), 5, 1)).toBeNull();
  });

  it('이번에 목표를 못 채웠으면 예전에 깬 날이라도 이어지지 않는다', () => {
    expect(newStoryAfter({ ...NEW_SAVE, stars: { 5: 0 } }, 5, 0)).toBeNull();
    expect(newStoryAfter(cleared(5), 5, 0)).toBeNull();
  });
});

describe('markStorySeen', () => {
  it('다시 봐도 두 번 적지 않는다', () => {
    const once = markStorySeen(NEW_SAVE, 'intro');
    expect(once.seenStories).toEqual(['intro']);
    expect(markStorySeen(once, 'intro')).toEqual(once);
  });
});
