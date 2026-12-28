import { describe, expect, it } from 'vitest';
import { NEW_JOURNEY, nextMorning, type Journey } from '../../../src/core/alley/journey';
import {
  coinsIn,
  journeySaveOf,
  parseJourneySave,
  resumePointOf,
  serializeJourneySave,
} from '../../../src/core/alley/journeySave';
import { heartsOf } from '../../../src/core/alley/neighbors';
import { MAX_ABILITY } from '../../../src/data/abilities';
import { LAST_ALLEY_DAY } from '../../../src/data/alley/mainStories';
import { SEAT_PIECES } from '../../../src/data/alley/windowSeat';
import { LAST_DAY } from '../../../src/data/days';
import { NO_UPGRADES } from '../../../src/data/upgrades';

/** 처음과 다른 값으로 다 채운 기록 */
const PLAYED: Journey = {
  day: 2,
  coins: 150,
  upgrades: { ...NO_UPGRADES, 'oven-speed': 1 },
  seatLevel: 2,
  seatStoriesSeen: 1,
  abilities: { stamina: 7, dexterity: 2, kindness: 3 },
  doneErrands: ['kitten', 'boxes', 'bori'],
  brewCount: 1,
  keptFavors: ['empty-chairs'],
  heartTalks: ['deokbae'],
  lastStars: 3,
  morning: {
    isMainDone: true,
    errands: ['brew', 'bori'],
    gifts: ['bori'],
    perfectCups: 2,
    prepStars: 3,
    heardFavors: ['ripe-strawberries', 'seven-in-a-row'],
    favor: 'seven-in-a-row',
    rumors: ['choco-cream'],
    greeted: ['saemi', 'bori'],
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
      const done = journeySaveOf(nextMorning({ ...PLAYED, day }));
      expect(resumePointOf(done).kind).toBe('end');
      expect(parseJourneySave(serializeJourneySave(done))).toEqual(done);
    }
  });

  it('저녁에는 오늘 번 돈까지 합쳐서 센다', () => {
    expect(coinsIn(journeySaveOf(PLAYED))).toBe(150);
    expect(coinsIn(journeySaveOf(PLAYED, 60))).toBe(210);
  });

  it.each([
    null,
    '',
    '{',
    'null',
    '[]',
    '"글자"',
    '{}',
    '{"version":1}',
    '{"version":99}',
    '{"version":2}',
    '{"version":3}',
    '{"version":4}',
    '{"version":5}',
  ])('저장이 없거나 깨졌으면 null이다: %s', (text) => {
    expect(parseJourneySave(text)).toBeNull();
  });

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

  it('산 것을 못 읽으면 진행을 잃지 않게 못 읽은 것만 버린다', () => {
    const read = (upgrades: unknown) => readWith({ upgrades })?.journey;
    expect(read(null)).toEqual({ ...PLAYED, upgrades: NO_UPGRADES });
    expect(read({ 'third-plate': 1, decor: '한 개', '없어진 것': 1 })).toEqual({
      ...PLAYED,
      upgrades: { ...NO_UPGRADES, 'third-plate': 1 },
    });
  });

  describe('예전 저장', () => {
    /** 이웃이 어제 장사 이야기를 하지 않던 때. 없던 칸은 JSON으로 적으면 사라진다 */
    const beforePraises = {
      ...PLAYED,
      lastStars: undefined,
      morning: { ...PLAYED.morning, greeted: undefined },
    };
    /** 이웃이 소문을 알려 주지 않던 때 */
    const beforeRumors = {
      ...beforePraises,
      morning: { ...beforePraises.morning, rumors: undefined },
    };
    /** 이웃이 부탁을 하지 않던 때 */
    const beforeFavors = {
      ...beforeRumors,
      keptFavors: undefined,
      heartTalks: undefined,
      morning: { ...beforeRumors.morning, heardFavors: undefined, favor: undefined },
    };
    /** 가게를 키울 수 없던 때 */
    const beforeShopping = {
      ...beforeFavors,
      upgrades: undefined,
      seatLevel: undefined,
      seatStoriesSeen: undefined,
    };
    const readOld = (version: number, journey: unknown, earned: number | null = null) =>
      parseJourneySave(JSON.stringify({ version, journey, earned }));
    const withoutPraises: Journey = {
      ...PLAYED,
      lastStars: null,
      morning: { ...PLAYED.morning, greeted: [] },
    };
    const withoutRumors: Journey = {
      ...withoutPraises,
      morning: { ...withoutPraises.morning, rumors: [] },
    };
    const withoutFavors: Journey = {
      ...withoutRumors,
      keptFavors: [],
      heartTalks: [],
      morning: { ...withoutRumors.morning, heardFavors: [], favor: null },
    };

    it('가게를 키울 수 없던 때의 저장도 모은 돈을 그대로 들고 이어 간다', () => {
      const expected = {
        ...withoutFavors,
        upgrades: NO_UPGRADES,
        seatLevel: 0,
        seatStoriesSeen: 0,
      };
      expect(readOld(1, beforeShopping, 90)).toEqual(journeySaveOf(expected, 90));
    });

    it('이웃이 부탁을 하지 않던 때의 저장도 그때까지 도운 일로 하트가 찬다', () => {
      const save = readOld(2, beforeFavors, 90);
      expect(save).toEqual(journeySaveOf(withoutFavors, 90));
      expect(save && heartsOf(save.journey, 'deokbae')).toBe(1);
    });

    it('소문을 알려 주지 않던 때의 저장도 하던 데서 이어 가고, 소문은 아직 안 들은 것이다', () => {
      expect(readOld(3, beforeRumors, 90)).toEqual(journeySaveOf(withoutRumors, 90));
    });

    it('어제 장사 이야기를 하지 않던 때의 저장도 이어 가고, 어제 딴 별은 모르는 것이다', () => {
      expect(readOld(4, beforePraises)).toEqual(journeySaveOf(withoutPraises));
    });

    it('아침에 한 일을 못 읽는 예전 저장도 그날 아침부터 이어 간다', () => {
      const save = readOld(3, { ...beforeRumors, morning: null });
      expect(save?.journey).toEqual({ ...withoutPraises, morning: NEW_JOURNEY.morning });
    });

    it.each([1, 2, 3, 4])('%i번 저장도 못 읽는 것이 있으면 이어 갈 수 없다', (version) => {
      expect(readOld(version, { ...beforeShopping, coins: '150' })).toBeNull();
      expect(readOld(version, null)).toBeNull();
    });
  });

  it('창가 자리는 파는 데까지만 놓은 것으로 읽고, 안 놓은 것의 이야기는 아직 안 본 것이다', () => {
    const read = (seatLevel: unknown, seatStoriesSeen: unknown) =>
      readWith({ seatLevel, seatStoriesSeen })?.journey;
    expect(read(99, 99)).toMatchObject({
      seatLevel: SEAT_PIECES.length,
      seatStoriesSeen: SEAT_PIECES.length,
    });
    expect(read(1, 3)).toMatchObject({ seatLevel: 1, seatStoriesSeen: 1 });
    expect(read('둘', null)).toMatchObject({ seatLevel: 0, seatStoriesSeen: 0 });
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

  it.each([4, -1, 1.5, '3', null])('어제 딴 별을 못 읽으면(%o) 모르는 것으로 친다', (lastStars) => {
    expect(readWith({ lastStars })?.journey).toEqual({ ...PLAYED, lastStars: null });
  });

  it('모르는 부탁과 이웃과 소문도 버리고 나머지는 지킨다', () => {
    const save = readWith({
      keptFavors: ['없어진 부탁', 'empty-chairs'],
      heartTalks: ['없어진 이웃', 'deokbae'],
      morning: {
        ...PLAYED.morning,
        heardFavors: ['없어진 부탁'],
        favor: '없어진 부탁',
        rumors: ['없어진 소문', 'choco-cream'],
        greeted: ['saemi', '없어진 이웃', 'bori'],
      },
    });
    expect(save?.journey).toEqual({
      ...PLAYED,
      morning: { ...PLAYED.morning, heardFavors: [], favor: null },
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
