import { describe, expect, it } from 'vitest';
import {
  NEW_JOURNEY,
  brewTea,
  finishErrand,
  finishPrep,
  type Journey,
} from '../../../src/core/alley/journey';
import {
  roomSpots,
  streetSpots,
  type Spot,
  type StrollTarget,
} from '../../../src/core/alley/spots';
import type { CastId } from '../../../src/core/alley/streetCast';
import { ERRANDS_PER_MORNING } from '../../../src/data/alley/errands';
import { ROOMS, SHOP_SIGN } from '../../../src/data/alley/rooms';
import { RESIDENT_IDS } from '../../../src/data/alley/smallTalk';
import { ALLEY_PLACES } from '../../../src/data/alley/street';

const SOMEWHERE_X = 300;
const NOTHING = { gain: null, gift: null } as const;
const xOf = (): number => SOMEWHERE_X;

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
    const spots = streetSpots(NEW_JOURNEY, null, xOf);
    expect(spotFor(spots, { kind: 'errand', id: 'brew' })).toBeUndefined();
    expect(spotFor(spots, { kind: 'enter', id: 'teahouse' })).toMatchObject({
      x: ROOMS.teahouse.doorX,
      mark: 'errand',
    });
  });

  it('찻집에서 할 일을 마치면 문의 "!"가 사라져도 들어갈 수는 있다', () => {
    const done = finishErrand(brewTea(NEW_JOURNEY, 3), 'brew', NOTHING);
    expect(spotFor(streetSpots(done, null, xOf), { kind: 'enter', id: 'teahouse' })?.mark).toBe(
      null,
    );
  });

  it('메인 이야기를 하러 나온 사람은 그 이야기만 한다', () => {
    const spots = streetSpots(NEW_JOURNEY, 'saemi', xOf);
    expect(spotFor(spots, { kind: 'main' })).toMatchObject({ x: SOMEWHERE_X, mark: 'main' });
    expect(spotFor(spots, { kind: 'errand', id: 'button' })).toBeUndefined();
    expect(chatIds(spots)).not.toContain('saemi');
  });

  it('부탁이 있는 이웃은 부탁부터 하고, 더 도울 수 없으면 모두 수다만 떤다', () => {
    expect(chatIds(streetSpots(NEW_JOURNEY, null, xOf))).not.toContain('deokbae');
    expect(chatIds(streetSpots(TIRED, null, xOf))).toEqual(RESIDENT_IDS);
  });

  it('능력치가 모자란 일은 잠긴 표시로 보인다', () => {
    const spots = streetSpots(NEW_JOURNEY, null, xOf);
    expect(spotFor(spots, { kind: 'errand', id: 'sign' })?.mark).toBe('locked');
    expect(spotFor(spots, { kind: 'errand', id: 'boxes' })?.mark).toBe('errand');
  });

  it('가게 문은 언제나 누를 수 있고, 재료를 손질하기 전에는 "!"가 뜬다', () => {
    const shopDoor = (journey: Journey) =>
      spotFor(streetSpots(journey, null, xOf), { kind: 'enter', id: 'shop' });
    expect(shopDoor(TIRED)).toMatchObject({ x: ALLEY_PLACES.shop, mark: 'errand' });
    expect(shopDoor(finishPrep(TIRED, 0))).toMatchObject({ x: ALLEY_PLACES.shop, mark: null });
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
    expect(spotFor(spots, { kind: 'open' })?.x).toBe(SHOP_SIGN.x);
    expect(spotFor(spots, { kind: 'exit' })?.x).toBe(ROOMS.shop.exit.x);
  });
});

describe('찻집 안에서 누를 수 있는 것', () => {
  it('차를 우리기 전에는 할아버지에게 "!"가 뜨고, 단골들과는 수다를 떤다', () => {
    const spots = roomSpots(NEW_JOURNEY, 'teahouse');
    expect(spotFor(spots, { kind: 'open' })).toBeUndefined();
    expect(spotFor(spots, { kind: 'errand', id: 'brew' })).toMatchObject({
      x: ROOMS.teahouse.guests['tea-grandpa'].x,
      mark: 'errand',
    });
    expect(spotFor(spots, { kind: 'guest', id: 'tea-grandpa' })).toBeUndefined();
    expect(spotFor(spots, { kind: 'guest', id: 'auntie' })?.mark).toBe(null);
    expect(spotFor(spots, { kind: 'guest', id: 'youth' })?.mark).toBe(null);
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
