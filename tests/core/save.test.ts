import { describe, expect, it } from 'vitest';
import type { DayResult } from '../../src/core/day';
import {
  NEW_SAVE,
  isDay,
  isDayOpen,
  nextOpenDay,
  parseSave,
  recordDay,
  serializeSave,
  type SaveData,
} from '../../src/core/save';
import type { Stars } from '../../src/core/scoring';
import { LAST_DAY } from '../../src/data/days';

function dayResult(stars: Stars, money = 200): DayResult {
  return { money, servedCount: 5, lostCount: 0, goals: [100, 200, 300], stars, favor: null };
}

describe('recordDay', () => {
  it('별을 하나라도 따면 다음 날이 열리고 번 돈이 쌓인다', () => {
    const save = recordDay(NEW_SAVE, 1, dayResult(1, 150));
    expect(save.unlockedDay).toBe(2);
    expect(save.coins).toBe(150);
    expect(save.stars).toEqual({ 1: 1 });
  });

  it('목표를 못 채우면 다음 날은 안 열리지만 번 돈은 가져간다', () => {
    const save = recordDay(NEW_SAVE, 1, dayResult(0, 80));
    expect(save.unlockedDay).toBe(1);
    expect(save.coins).toBe(80);
    expect(save.stars).toEqual({ 1: 0 });
  });

  it('다시 해서 더 못해도 가장 좋은 별을 남긴다', () => {
    const best = recordDay(NEW_SAVE, 1, dayResult(3));
    expect(recordDay(best, 1, dayResult(1)).stars[1]).toBe(3);
  });

  it('지난 날을 다시 해도 이미 열린 날짜가 닫히지 않는다', () => {
    const save: SaveData = { ...NEW_SAVE, unlockedDay: 7 };
    expect(recordDay(save, 2, dayResult(2)).unlockedDay).toBe(7);
  });

  it('목표를 못 채울 때마다 그날 실패 횟수가 늘고, 깨면 처음으로 돌아간다', () => {
    const failed = recordDay(recordDay(NEW_SAVE, 1, dayResult(0)), 1, dayResult(0));
    expect(failed.failCounts).toEqual({ 1: 2 });
    expect(recordDay(failed, 1, dayResult(1)).failCounts[1]).toBe(0);
  });

  it('마지막 날을 깨도 없는 날짜는 열리지 않는다', () => {
    const save: SaveData = { ...NEW_SAVE, unlockedDay: LAST_DAY };
    expect(recordDay(save, LAST_DAY, dayResult(3)).unlockedDay).toBe(LAST_DAY);
  });
});

describe('isDayOpen', () => {
  const save: SaveData = { ...NEW_SAVE, unlockedDay: 5 };

  it('열린 날짜까지만 할 수 있다', () => {
    expect([1, 5].every((day) => isDayOpen(save, day))).toBe(true);
    expect(isDayOpen(save, 6)).toBe(false);
  });

  it('없는 날짜는 열려 있지 않다', () => {
    expect(isDayOpen(save, 0)).toBe(false);
  });
});

describe('nextOpenDay', () => {
  const save: SaveData = { ...NEW_SAVE, unlockedDay: 5 };

  it('다음 날이 열려 있으면 그 날을 알려 준다', () => {
    expect(nextOpenDay(save, 4)).toBe(5);
  });

  it('다음 날이 아직 안 열렸으면 없다', () => {
    expect(nextOpenDay(save, 5)).toBeNull();
  });

  it('마지막 날 다음은 없다', () => {
    expect(nextOpenDay({ ...NEW_SAVE, unlockedDay: LAST_DAY }, LAST_DAY)).toBeNull();
  });
});

describe('isDay', () => {
  it('1일차부터 마지막 날까지만 날짜로 본다', () => {
    expect([1, LAST_DAY].every(isDay)).toBe(true);
    expect([0, LAST_DAY + 1, 1.5, '1', null, undefined].some(isDay)).toBe(false);
  });
});

describe('parseSave', () => {
  const played: SaveData = {
    ...recordDay(recordDay(NEW_SAVE, 1, dayResult(2)), 2, dayResult(0)),
    shopName: '민구네',
    seenStories: ['intro'],
    upgrades: { ...NEW_SAVE.upgrades, 'oven-speed': 2, decor: 1 },
  };

  it('저장한 것을 그대로 다시 읽는다', () => {
    expect(parseSave(serializeSave(played))).toEqual(played);
  });

  it('지금 있는 단계보다 많이 산 저장은 마지막 단계까지 산 것으로 읽는다', () => {
    const text = JSON.stringify({ ...played, upgrades: { ...played.upgrades, decor: 9 } });
    expect(parseSave(text)?.upgrades).toEqual({ ...played.upgrades, decor: 2 });
  });

  it('이야기가 없던 1버전 저장은 진행 기록을 지키고 아직 안 본 것으로 읽는다', () => {
    const text = JSON.stringify({
      ...played,
      version: 1,
      seenStories: undefined,
      shopName: undefined,
      failCounts: undefined,
    });
    const added = { seenStories: [], shopName: null, failCounts: {} };
    expect(parseSave(text)).toEqual({ ...played, ...added });
  });

  it('가게 이름이 없던 2버전 저장은 나머지를 지키고 아직 안 지은 것으로 읽는다', () => {
    const text = JSON.stringify({
      ...played,
      version: 2,
      shopName: undefined,
      failCounts: undefined,
    });
    expect(parseSave(text)).toEqual({ ...played, shopName: null, failCounts: {} });
  });

  it('실패 횟수가 없던 3버전 저장은 나머지를 지키고 실패한 적 없는 것으로 읽는다', () => {
    const text = JSON.stringify({ ...played, version: 3, failCounts: undefined });
    expect(parseSave(text)).toEqual({ ...played, failCounts: {} });
  });

  it('실패 횟수가 이상해도 못 읽는 것만 버리고 진행 기록은 지킨다', () => {
    const read = (failCounts: unknown) => parseSave(JSON.stringify({ ...played, failCounts }));
    expect(read('많이')).toEqual({ ...played, failCounts: {} });
    expect(read({ 1: 3, 2: -1, 99: 1 })).toEqual({ ...played, failCounts: { 1: 3 } });
  });

  it('가게 이름이 이상해도 진행 기록은 지킨다', () => {
    const read = (shopName: unknown) => parseSave(JSON.stringify({ ...played, shopName }));
    expect(read(7)).toEqual({ ...played, shopName: null });
    expect(read('공주님의케이크집입니다')).toEqual({ ...played, shopName: '공주님의케이크집' });
  });

  it('지금은 없는 이야기를 본 저장은 그 이야기만 빼고 읽는다', () => {
    const text = JSON.stringify({ ...played, seenStories: ['intro', 'day-99'] });
    expect(parseSave(text)).toEqual(played);
  });

  it('저장이 없으면 null', () => {
    expect(parseSave(null)).toBeNull();
  });

  it.each([
    ['글자가 깨짐', '{"version":4,'],
    ['객체가 아님', '[]'],
    ['null', 'null'],
    ['모르는 버전', JSON.stringify({ ...played, version: 99 })],
    ['버전이 숫자가 아님', JSON.stringify({ ...played, version: '1' })],
    ['버전 없음', JSON.stringify({ ...played, version: undefined })],
    ['음수 돈', JSON.stringify({ ...played, coins: -1 })],
    ['없는 날짜가 열림', JSON.stringify({ ...played, unlockedDay: LAST_DAY + 1 })],
    ['0일차', JSON.stringify({ ...played, unlockedDay: 0 })],
    ['없는 날짜의 별', JSON.stringify({ ...played, stars: { 99: 1 } })],
    ['별 4개', JSON.stringify({ ...played, stars: { 1: 4 } })],
    ['본 이야기가 목록이 아님', JSON.stringify({ ...played, seenStories: 'intro' })],
    ['업그레이드 빠짐', JSON.stringify({ ...played, upgrades: {} })],
  ])('%s: 오류를 던지지 않고 null', (_, text) => {
    expect(parseSave(text)).toBeNull();
  });
});
