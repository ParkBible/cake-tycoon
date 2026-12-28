import {
  ABILITY_IDS,
  MAX_ABILITY,
  STARTING_ABILITIES,
  type AbilityLevels,
} from '../../data/abilities';
import { ERRAND_IDS } from '../../data/alley/errands';
import { FAVOR_IDS } from '../../data/alley/favors';
import { FRIEND_IDS } from '../../data/alley/neighbors';
import { GREETER_IDS } from '../../data/alley/praises';
import { RUMOR_IDS } from '../../data/alley/rumors';
import { GIFT_IDS } from '../../data/alley/script';
import { SEAT_PIECES } from '../../data/alley/windowSeat';
import { LAST_DAY } from '../../data/days';
import { NO_UPGRADES } from '../../data/upgrades';
import { parseKnownUpgrades } from '../economy';
import { migrate, type Migrations } from '../migrate';
import { isStars } from '../scoring';
import { isCount, isRecord, parseJson } from '../validate';
import { NEW_JOURNEY, coinsAfter, isPastLastDay, type Journey, type Morning } from './journey';

const JOURNEY_SAVE_VERSION = 5;

/**
 * 2판에서 이어 할 기록. 날짜를 고르는 1판의 기록(core/save.ts)과는 모양이 달라서 따로 둔다.
 * 모양이 바뀌면 version을 올리고, 예전 저장을 바꿔 주는 코드와 테스트를 같이 넣는다
 */
export interface JourneySave {
  readonly version: typeof JOURNEY_SAVE_VERSION;
  readonly journey: Journey;
  /** 장사를 마쳤으면 그날 번 돈 가운데 아직 안 챙긴 것. 저녁에 챙기고 나면 0이고, 아직 아침이면 null */
  readonly earned: number | null;
}

/** 예전 버전 → 다음 버전 */
const MIGRATIONS: Migrations = {
  // 저녁에 가게를 키울 수 없던 때의 기록. 모은 돈은 그대로 두고 다음 저녁부터 쓴다
  1: (old) => ({
    ...old,
    journey: isRecord(old.journey)
      ? { ...old.journey, upgrades: NO_UPGRADES, seatLevel: 0, seatStoriesSeen: 0 }
      : null,
  }),
  // 이웃이 부탁을 하지 않던 때의 기록. 그때까지 도운 일로도 하트는 찬다
  2: (old) => ({
    ...old,
    journey: isRecord(old.journey) ? { ...old.journey, keptFavors: [], heartTalks: [] } : null,
  }),
  // 이웃이 소문을 알려 주지 않던 때의 기록. 오늘 아침에 다시 가면 들을 수 있다
  3: ({ journey, ...old }) => ({
    ...old,
    journey:
      isRecord(journey) && isRecord(journey.morning)
        ? { ...journey, morning: { ...journey.morning, rumors: [] } }
        : journey,
  }),
  // 이웃이 어제 장사 이야기를 하지 않던 때의 기록. 별을 몇 개 땄는지 몰라서, 그 뒤로 장사를 한 다음 날부터 한다
  4: ({ journey, ...old }) => ({
    ...old,
    journey: isRecord(journey) ? { ...journey, lastStars: null } : journey,
  }),
};

/** 이어서 할 때 여는 데. 만들어 둔 날을 다 지냈으면 end이고, 뒷날이 생기면 그날 아침이 된다 */
export type ResumePoint =
  { readonly kind: 'morning' | 'end' } | { readonly kind: 'evening'; readonly earned: number };

export function journeySaveOf(journey: Journey, earned: number | null = null): JourneySave {
  return { version: JOURNEY_SAVE_VERSION, journey, earned };
}

export function resumePointOf({ journey, earned }: JourneySave): ResumePoint {
  if (isPastLastDay(journey)) return { kind: 'end' };
  return earned === null ? { kind: 'morning' } : { kind: 'evening', earned };
}

/** 오늘 번 돈까지 합쳐 지금 가진 돈 */
export function coinsIn({ journey, earned }: JourneySave): number {
  return coinsAfter(journey, earned ?? 0);
}

export function serializeJourneySave(save: JourneySave): string {
  return JSON.stringify(save);
}

/** 저장된 글자를 읽는다. 저장이 없거나 깨졌으면 null이고, 어떤 글자가 와도 오류를 던지지 않는다 */
export function parseJourneySave(text: string | null): JourneySave | null {
  const saved = parseJson(text);
  const data = isRecord(saved) ? migrate(saved, JOURNEY_SAVE_VERSION, MIGRATIONS) : null;
  if (!data) return null;
  const journey = parseJourney(data.journey);
  return journey && journeySaveOf(journey, isCount(data.earned) ? data.earned : null);
}

/** 날짜와 돈과 능력치를 못 읽으면 이어 갈 수 없다. 나머지는 이상해도 진행을 잃지 않게 처음 값으로 읽는다 */
function parseJourney(value: unknown): Journey | null {
  if (!isRecord(value)) return null;
  const { day, coins, brewCount, lastStars } = value;
  const abilities = parseAbilities(value.abilities);
  if (!isJourneyDay(day) || !isCount(coins) || !abilities) return null;
  const seatLevel = parseSeatCount(value.seatLevel);
  return {
    day,
    coins,
    upgrades: parseKnownUpgrades(value.upgrades),
    seatLevel,
    // 안 놓은 것의 이야기를 본 것으로 읽으면 나중에 놓아도 이야기가 안 나온다
    seatStoriesSeen: Math.min(parseSeatCount(value.seatStoriesSeen), seatLevel),
    abilities,
    doneErrands: knownIds(value.doneErrands, ERRAND_IDS),
    brewCount: isCount(brewCount) ? brewCount : 0,
    keptFavors: knownIds(value.keptFavors, FAVOR_IDS),
    heartTalks: knownIds(value.heartTalks, FRIEND_IDS),
    lastStars: isStars(lastStars) ? lastStars : null,
    morning: parseMorning(value.morning),
  };
}

/** 마지막 날까지 다 지내면 그다음 날이 적힌다 */
function isJourneyDay(value: unknown): value is number {
  return isCount(value) && value >= 1 && value <= LAST_DAY + 1;
}

function parseAbilities(value: unknown): AbilityLevels | null {
  if (!isRecord(value)) return null;
  const levels = { ...STARTING_ABILITIES };
  for (const id of ABILITY_IDS) {
    const level = value[id];
    if (!isCount(level)) return null;
    levels[id] = Math.min(level, MAX_ABILITY);
  }
  return levels;
}

function parseSeatCount(value: unknown): number {
  return isCount(value) ? Math.min(value, SEAT_PIECES.length) : 0;
}

function parseMorning(value: unknown): Morning {
  if (!isRecord(value)) return NEW_JOURNEY.morning;
  const { isMainDone, perfectCups, prepStars } = value;
  return {
    isMainDone: isMainDone === true,
    errands: knownIds(value.errands, ERRAND_IDS),
    gifts: knownIds(value.gifts, GIFT_IDS),
    perfectCups: isCount(perfectCups) ? perfectCups : null,
    prepStars: isStars(prepStars) ? prepStars : null,
    heardFavors: knownIds(value.heardFavors, FAVOR_IDS),
    favor: FAVOR_IDS.find((id) => id === value.favor) ?? null,
    rumors: knownIds(value.rumors, RUMOR_IDS),
    greeted: knownIds(value.greeted, GREETER_IDS),
  };
}

/** 동네 일을 빼거나 이름을 바꿨을 때 저장을 통째로 잃지 않게, 모르는 것은 버리고 읽는다 */
function knownIds<T extends string>(value: unknown, ids: readonly T[]): readonly T[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((saved: unknown) => ids.find((id) => id === saved) ?? []);
}
