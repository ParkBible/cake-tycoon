import { describe, expect, it } from 'vitest';
import {
  NEW_JOURNEY,
  brewTea,
  finishErrand,
  finishMainStory,
  finishPrep,
  type Journey,
} from '../../../src/core/alley/journey';
import { acceptFavor, finishHeartTalk, hearFavor } from '../../../src/core/alley/neighbors';
import { hearRumor } from '../../../src/core/alley/rumors';
import {
  roomSpots,
  streetSpots,
  talksWith,
  type Spot,
  type StreetPeople,
  type StrollTarget,
} from '../../../src/core/alley/spots';
import type { CastId } from '../../../src/core/alley/streetCast';
import { ERRANDS_PER_MORNING } from '../../../src/data/alley/errands';
import { FAVOR_IDS } from '../../../src/data/alley/favors';
import { ROOMS } from '../../../src/data/alley/rooms';
import { RESIDENT_IDS } from '../../../src/data/alley/smallTalk';
import { ALLEY_PLACES } from '../../../src/data/alley/street';

const SOMEWHERE_X = 300;
const NOTHING = { gain: null, gift: null } as const;
/** 늘 있는 이웃 말고는 아무도 안 나와 있다 */
const NOBODY: StreetPeople = { storyPerson: null, caller: null, xOf: () => SOMEWHERE_X };

const spotFor = (spots: readonly Spot[], target: StrollTarget): Spot | undefined =>
  spots.find((spot) => JSON.stringify(spot.target) === JSON.stringify(target));

const chatIds = (spots: readonly Spot[]): readonly CastId[] =>
  spots.flatMap(({ target }) => (target.kind === 'chat' ? [target.id] : []));

const TIRED: Journey = {
  ...NEW_JOURNEY,
  morning: { ...NEW_JOURNEY.morning, errands: Array(ERRANDS_PER_MORNING).fill('run') },
};

describe('골목에서 누를 수 있는 것', () => {
  it('찻집 안의 일은 골목에 안 보이고, 찻집 문에 "!"로 알린다', () => {
    const spots = streetSpots(NEW_JOURNEY, NOBODY);
    expect(spotFor(spots, { kind: 'errand', id: 'brew' })).toBeUndefined();
    expect(spotFor(spots, { kind: 'enter', id: 'teahouse' })).toMatchObject({
      x: ROOMS.teahouse.doorX,
      mark: 'errand',
    });
  });

  it('찻집에서 할 일을 마치면 문의 표시가 소문으로 바뀌고, 다 들으면 사라져도 들어갈 수 있다', () => {
    const doorMark = (journey: Journey) =>
      spotFor(streetSpots(journey, NOBODY), { kind: 'enter', id: 'teahouse' })?.mark;
    const done = finishErrand(brewTea(NEW_JOURNEY, 3), 'brew', NOTHING);
    expect(doorMark(done)).toBe('rumor');
    expect(doorMark(hearRumor(done, 'truck-uncle'))).toBe(null);
  });

  it('메인 이야기를 하러 나온 사람은 그 이야기만 한다', () => {
    const spots = streetSpots(NEW_JOURNEY, { ...NOBODY, storyPerson: 'saemi' });
    expect(spotFor(spots, { kind: 'main' })).toMatchObject({ x: SOMEWHERE_X, mark: 'main' });
    expect(spotFor(spots, { kind: 'errand', id: 'button' })).toBeUndefined();
    expect(chatIds(spots)).not.toContain('saemi');
  });

  it('부탁이 있는 이웃은 부탁부터 하고, 더 도울 수 없으면 모두 수다만 떤다', () => {
    expect(chatIds(streetSpots(NEW_JOURNEY, NOBODY))).not.toContain('deokbae');
    expect(chatIds(streetSpots(TIRED, NOBODY))).toEqual(RESIDENT_IDS);
  });

  it('능력치가 모자란 일은 잠긴 표시로 보인다', () => {
    const spots = streetSpots(NEW_JOURNEY, NOBODY);
    expect(spotFor(spots, { kind: 'errand', id: 'sign' })?.mark).toBe('locked');
    expect(spotFor(spots, { kind: 'errand', id: 'boxes' })?.mark).toBe('errand');
  });

  it('가게 문은 언제나 누를 수 있고, 재료를 손질하기 전에는 "!"가 뜬다', () => {
    const shopDoor = (journey: Journey) =>
      spotFor(streetSpots(journey, NOBODY), { kind: 'enter', id: 'shop' });
    expect(shopDoor(TIRED)).toMatchObject({ x: ALLEY_PLACES.shop, mark: 'errand' });
    expect(shopDoor(finishPrep(TIRED, 0))).toMatchObject({ x: ALLEY_PLACES.shop, mark: null });
  });
});

describe('부탁과 속 이야기', () => {
  const FAVOR_DAY = 3;
  const lastMorning = finishMainStory({ ...NEW_JOURNEY, day: FAVOR_DAY });
  const favor: StrollTarget = { kind: 'favor', id: 'ripe-strawberries' };

  it('메인 이야기를 마쳐야 부탁하는 이웃 위에 표시가 뜬다', () => {
    const before = streetSpots({ ...NEW_JOURNEY, day: FAVOR_DAY }, NOBODY);
    expect(before.some(({ mark }) => mark === 'favor')).toBe(false);
    expect(spotFor(streetSpots(lastMorning, NOBODY), favor)?.mark).toBe('favor');
  });

  it('볼일이 있어 나온 할머니는 다 걸어온 뒤에야 말을 걸 수 있다', () => {
    const target: StrollTarget = { kind: 'favor', id: 'seven-in-a-row' };
    expect(spotFor(streetSpots(lastMorning, NOBODY), target)).toBeUndefined();
    const arrived = streetSpots(lastMorning, { ...NOBODY, caller: 'sundeok' });
    expect(spotFor(arrived, target)).toMatchObject({ x: SOMEWHERE_X, mark: 'favor' });
  });

  it('한 이웃과 할 것이 여럿이면 부탁, 도울 일, 속 이야기, 수다 차례다', () => {
    const friend: Journey = { ...lastMorning, doneErrands: ['sign'] };
    const kinds = (journey: Journey) =>
      talksWith(journey, 'tea-grandpa').map(({ target }) => target.kind);
    expect(kinds(friend)).toEqual(['favor', 'errand', 'heart', 'chat']);
    expect(kinds(acceptFavor(friend, 'ripe-strawberries'))).toEqual(['errand', 'heart', 'chat']);
    expect(kinds(finishHeartTalk(friend, 'tea-grandpa'))).toEqual(['favor', 'errand', 'chat']);
  });

  it('소문은 도울 일보다 먼저고, 메인 이야기에서 벌어진 일이면 그 뒤에야 들을 수 있다', () => {
    const rumorDay = finishMainStory({ ...NEW_JOURNEY, day: 2 });
    const kinds = (journey: Journey) =>
      talksWith(journey, 'deokbae').map(({ target }) => target.kind);
    expect(kinds(rumorDay)).toEqual(['rumor', 'errand', 'chat']);
    expect(kinds(hearRumor(rumorDay, 'one-by-one'))).toEqual(['errand', 'chat']);
    // 메인 이야기에서 쫓겨난 사람들의 이야기라서 그 전에는 들을 수 없다
    expect(kinds({ ...NEW_JOURNEY, day: 2 })).toEqual(['errand', 'chat']);
    expect(talksWith(rumorDay, 'deokbae')[0].mark).toBe('rumor');
  });

  it('이웃마다 표시는 하나만 뜬다', () => {
    const friend: Journey = { ...lastMorning, doneErrands: ['boxes', 'janggi'] };
    const spots = streetSpots(friend, { ...NOBODY, caller: 'sundeok' });
    const marks = spots.flatMap(({ target, mark }) =>
      target.kind === 'enter' ? [] : (mark ?? []),
    );
    expect(marks.filter((mark) => mark === 'favor')).toHaveLength(FAVOR_IDS.length);
    expect(marks).not.toContain('heart');
  });

  it('이미 들어 본 부탁은 다시 묻기만 하고, 표시는 도울 일이나 속 이야기에 양보한다', () => {
    const markOf = (journey: Journey) => spotFor(streetSpots(journey, NOBODY), favor)?.mark;
    const heard = hearFavor(lastMorning, 'ripe-strawberries');
    expect(markOf(heard)).toBe('errand');
    expect(markOf({ ...heard, doneErrands: ['boxes'] })).toBe('heart');
    const allHeard = { ...heard, doneErrands: ['boxes'], heartTalks: ['deokbae'] } as const;
    expect(markOf(allHeard)).toBe('favor');
  });

  it('하트가 찬 이웃 위에는 아직 안 들은 속 이야기가 표시로 뜬다', () => {
    const friend: Journey = { ...NEW_JOURNEY, day: 2, doneErrands: ['boxes', 'truck'] };
    const target: StrollTarget = { kind: 'heart', id: 'deokbae' };
    expect(spotFor(streetSpots(friend, NOBODY), target)?.mark).toBe('heart');
    const heard = streetSpots(finishHeartTalk(friend, 'deokbae'), NOBODY);
    expect(spotFor(heard, target)).toBeUndefined();
    expect(chatIds(heard)).toContain('deokbae');
  });
});

describe('가게 안에서 누를 수 있는 것', () => {
  const saemiX = ROOMS.shop.guests.saemi.x;

  it('새미는 재료 손질부터 하자고 하고, 마치면 수다를 떤다', () => {
    const before = roomSpots(TIRED, 'shop');
    expect(spotFor(before, { kind: 'prep' })).toMatchObject({ x: saemiX, mark: 'errand' });
    expect(spotFor(before, { kind: 'guest', id: 'saemi' })).toBeUndefined();
    const after = roomSpots(finishPrep(TIRED, 0), 'shop');
    expect(spotFor(after, { kind: 'prep' })).toBeUndefined();
    expect(spotFor(after, { kind: 'guest', id: 'saemi' })).toMatchObject({ x: saemiX, mark: null });
  });

  it('손질을 안 해도 문을 열거나 다시 나갈 수 있다', () => {
    const spots = roomSpots(NEW_JOURNEY, 'shop');
    expect(spotFor(spots, { kind: 'open' })?.x).toBe(ROOMS.shop.sign.x);
    expect(spotFor(spots, { kind: 'exit' })?.x).toBe(ROOMS.shop.exit.x);
  });
});

describe('찻집 안에서 누를 수 있는 것', () => {
  it('차를 우리기 전에는 할아버지에게 "!"가 뜨고, 단골에게는 소문을 듣거나 수다를 떤다', () => {
    const spots = roomSpots(NEW_JOURNEY, 'teahouse');
    expect(spotFor(spots, { kind: 'open' })).toBeUndefined();
    expect(spotFor(spots, { kind: 'errand', id: 'brew' })).toMatchObject({
      x: ROOMS.teahouse.guests['tea-grandpa'].x,
      mark: 'errand',
    });
    expect(spotFor(spots, { kind: 'guest', id: 'tea-grandpa' })).toBeUndefined();
    const { x } = ROOMS.teahouse.guests.auntie;
    const rumor: StrollTarget = { kind: 'rumor', id: 'truck-uncle' };
    expect(spotFor(spots, rumor)).toMatchObject({ x, mark: 'rumor' });
    expect(spotFor(spots, { kind: 'guest', id: 'auntie' })).toBeUndefined();
    expect(spotFor(spots, { kind: 'guest', id: 'youth' })?.mark).toBe(null);
    const heard = roomSpots(hearRumor(NEW_JOURNEY, 'truck-uncle'), 'teahouse');
    expect(spotFor(heard, rumor)).toBeUndefined();
    expect(spotFor(heard, { kind: 'guest', id: 'auntie' })).toMatchObject({ x, mark: null });
  });

  it('차를 우린 뒤에는 할아버지와도 수다만 떤다', () => {
    const spots = roomSpots(finishErrand(NEW_JOURNEY, 'brew', NOTHING), 'teahouse');
    expect(spotFor(spots, { kind: 'errand', id: 'brew' })).toBeUndefined();
    expect(spotFor(spots, { kind: 'guest', id: 'tea-grandpa' })?.mark).toBe(null);
  });

  it('나가는 문은 언제나 누를 수 있다', () => {
    expect(spotFor(roomSpots(TIRED, 'teahouse'), { kind: 'exit' })?.x).toBe(ROOMS.teahouse.exit.x);
  });
});
