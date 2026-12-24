import { describe, expect, it } from 'vitest';
import { NEW_JOURNEY, nextMorning, type Journey } from '../../../src/core/alley/journey';
import {
  coinsIn,
  journeySaveOf,
  parseJourneySave,
  resumePointOf,
  serializeJourneySave,
} from '../../../src/core/alley/journeySave';
import { MAX_ABILITY } from '../../../src/data/abilities';
import { LAST_ALLEY_DAY } from '../../../src/data/alley/mainStories';
import { LAST_DAY } from '../../../src/data/days';

/** 처음과 다른 값으로 다 채운 기록 */
const PLAYED: Journey = {
  day: 2,
  coins: 150,
  abilities: { stamina: 7, dexterity: 2, kindness: 3 },
  doneErrands: ['kitten', 'boxes', 'bori'],
  brewCount: 1,
  morning: {
    isMainDone: true,
    errands: ['brew', 'bori'],
    gifts: ['bori'],
    perfectCups: 2,
    prepStars: 3,
  },
};

/** 저장된 글자에서 journey의 한 부분만 바꿔서 읽는다 */
const readWith = (changes: Record<string, unknown>) =>
  parseJourneySave(
    JSON.stringify({ ...journeySaveOf(PLAYED), journey: { ...PLAYED, ...changes } }),
  );

describe('2판의 저장', () => {
  it.each([null, 0, 210])('저장한 것을 그대로 다시 읽는다 (번 돈 %s)', (earned) => {
    const save = journeySaveOf(PLAYED, earned);
    expect(parseJourneySave(serializeJourneySave(save))).toEqual(save);
  });

  it('장사를 마치기 전이면 아침부터, 마친 뒤면 저녁부터 이어진다', () => {
    expect(resumePointOf(journeySaveOf(PLAYED))).toEqual({ kind: 'morning' });
    expect(resumePointOf(journeySaveOf(PLAYED, 0))).toEqual({ kind: 'evening', earned: 0 });
  });

  it('만들어 둔 날을 다 지내면 끝이고, 그 기록도 다시 읽을 수 있다', () => {
    const last = journeySaveOf({ ...PLAYED, day: LAST_ALLEY_DAY }, 100);
    expect(resumePointOf(last).kind).toBe('evening');
    for (const day of [LAST_ALLEY_DAY, LAST_DAY]) {
      const done = journeySaveOf(nextMorning({ ...PLAYED, day }, 100));
      expect(resumePointOf(done).kind).toBe('end');
      expect(parseJourneySave(serializeJourneySave(done))).toEqual(done);
    }
  });

  it('저녁에는 오늘 번 돈까지 합쳐서 센다', () => {
    expect(coinsIn(journeySaveOf(PLAYED))).toBe(150);
    expect(coinsIn(journeySaveOf(PLAYED, 60))).toBe(210);
  });

  it.each([null, '', '{', 'null', '[]', '"글자"', '{}', '{"version":1}', '{"version":99}'])(
    '저장이 없거나 깨졌으면 null이다: %s',
    (text) => {
      expect(parseJourneySave(text)).toBeNull();
    },
  );

  it.each([
    { day: 0 },
    { day: LAST_DAY + 2 },
    { day: 1.5 },
    { coins: -1 },
    { coins: '150' },
    { abilities: null },
    { abilities: { stamina: 5, dexterity: 1 } },
  ])('날짜나 돈이나 능력치를 못 읽으면 이어 갈 수 없다: %o', (changes) => {
    expect(readWith(changes)).toBeNull();
  });

  it('능력치는 올릴 수 있는 데까지만 읽는다', () => {
    const save = readWith({ abilities: { ...PLAYED.abilities, stamina: 99 } });
    expect(save?.journey.abilities.stamina).toBe(MAX_ABILITY);
  });

  it('모르는 동네 일과 받은 것은 버리고 나머지는 지킨다', () => {
    const save = readWith({
      doneErrands: ['kitten', '없어진 일', 3],
      morning: { ...PLAYED.morning, errands: ['없어진 일', 'brew'], gifts: 'bori' },
    });
    expect(save?.journey).toEqual({
      ...PLAYED,
      doneErrands: ['kitten'],
      morning: { ...PLAYED.morning, errands: ['brew'], gifts: [] },
    });
  });

  it('오늘 아침에 한 일을 못 읽어도 그날 아침을 새로 시작할 수 있다', () => {
    expect(readWith({ morning: null })?.journey).toEqual({
      ...PLAYED,
      morning: NEW_JOURNEY.morning,
    });
    const save = readWith({ brewCount: -1, morning: { perfectCups: '셋', prepStars: 9 } });
    expect(save?.journey).toMatchObject({ brewCount: 0, morning: NEW_JOURNEY.morning });
  });
});
