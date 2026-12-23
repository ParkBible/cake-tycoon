import { LAST_DAY } from '../data/days';
import { STORY_IDS, type StoryId } from '../data/story';
import { NO_UPGRADES, UPGRADES, UPGRADE_IDS, type UpgradeLevels } from '../data/upgrades';
import type { DayResult } from './day';
import type { Wallet } from './economy';
import { isCleared, isStars, type Stars } from './scoring';
import { finishShopName } from './shopName';
import { isCount, isRecord } from './validate';

const SAVE_VERSION = 4;

/** 모양이 바뀌면 version을 올리고, 예전 저장을 바꿔 주는 코드와 테스트를 같이 넣는다 */
export interface SaveData extends Wallet {
  readonly version: typeof SAVE_VERSION;
  /** 플레이어가 지은 가게 이름. 아직 안 물어봤으면 null이고, 이어서 할 때 물어본다 */
  readonly shopName: string | null;
  /** 할 수 있는 마지막 날짜. 1부터 센다 */
  readonly unlockedDay: number;
  /** 날짜별 가장 좋은 별. 아직 안 한 날은 없다 */
  readonly stars: Readonly<Record<number, Stars>>;
  /** 날짜별로 목표를 연달아 못 채운 횟수. 없으면 0번. 여러 번이면 새미가 힌트를 준다 */
  readonly failCounts: Readonly<Record<number, number>>;
  /** 끝까지 봤거나 건너뛴 이야기 */
  readonly seenStories: readonly StoryId[];
}

export const NEW_SAVE: SaveData = {
  version: SAVE_VERSION,
  shopName: null,
  coins: 0,
  unlockedDay: 1,
  stars: {},
  failCounts: {},
  seenStories: [],
  upgrades: NO_UPGRADES,
};

/**
 * 예전 버전의 저장을 바로 다음 버전 모양으로 바꾸는 방법. 열쇠는 바꾸기 전 버전이다.
 * 값이 올바른지는 지금 버전까지 다 바꾼 뒤에 한꺼번에 확인한다
 */
const MIGRATIONS: Readonly<
  Record<number, (old: Record<string, unknown>) => Record<string, unknown>>
> = {
  1: (old) => ({ ...old, seenStories: [] }),
  2: (old) => ({ ...old, shopName: null }),
  3: (old) => ({ ...old, failCounts: {} }),
};

/**
 * 하루 결과를 저장 데이터에 반영한다.
 * 번 돈은 목표를 못 채워도 가져간다. 업그레이드를 사서 다시 도전할 수 있게 하려는 것이다.
 */
export function recordDay(save: SaveData, day: number, result: DayResult): SaveData {
  const best = save.stars[day] ?? 0;
  const stars = result.stars > best ? result.stars : best;
  const nextDay = Math.min(day + 1, LAST_DAY);
  const failCount = isCleared(result.stars) ? 0 : (save.failCounts[day] ?? 0) + 1;
  return {
    ...save,
    coins: save.coins + result.money,
    unlockedDay: isCleared(result.stars) ? Math.max(save.unlockedDay, nextDay) : save.unlockedDay,
    stars: { ...save.stars, [day]: stars },
    failCounts: { ...save.failCounts, [day]: failCount },
  };
}

export function isDayOpen(save: SaveData, day: number): boolean {
  return isDay(day) && day <= save.unlockedDay;
}

/** 이 날 다음에 바로 할 수 있는 날. 아직 안 열렸거나 마지막 날이면 null */
export function nextOpenDay(save: SaveData, day: number): number | null {
  const next = day + 1;
  return isDayOpen(save, next) ? next : null;
}

/** 저장 파일이나 화면 사이에 넘어온 값이 1~15일차 중 하나인지 */
export function isDay(value: unknown): value is number {
  return isCount(value) && value >= 1 && value <= LAST_DAY;
}

export function serializeSave(save: SaveData): string {
  return JSON.stringify(save);
}

function parseStars(value: unknown): Record<number, Stars> | null {
  if (!isRecord(value)) return null;
  const stars: Record<number, Stars> = {};
  for (const [key, count] of Object.entries(value)) {
    const day = Number(key);
    if (!isDay(day) || !isStars(count)) return null;
    stars[day] = count;
  }
  return stars;
}

/** 힌트를 언제 줄지에만 쓰는 값이다. 이상하다고 진행 기록까지 잃지 않게, 못 읽는 것만 버린다 */
function parseFailCounts(value: unknown): Record<number, number> {
  if (!isRecord(value)) return {};
  const failCounts: Record<number, number> = {};
  for (const [key, count] of Object.entries(value)) {
    const day = Number(key);
    if (isDay(day) && isCount(count)) failCounts[day] = count;
  }
  return failCounts;
}

function parseUpgrades(value: unknown): UpgradeLevels | null {
  if (!isRecord(value)) return null;
  const levels = { ...NO_UPGRADES };
  for (const id of UPGRADE_IDS) {
    const level = value[id];
    if (!isCount(level)) return null;
    // 밸런스를 고치면서 단계가 줄었을 때 저장을 통째로 잃지 않게, 남은 단계까지만 산 것으로 읽는다
    levels[id] = Math.min(level, UPGRADES[id].length);
  }
  return levels;
}

function parseSeenStories(value: unknown): StoryId[] | null {
  // 이야기를 빼거나 이름을 바꿨을 때 저장을 통째로 잃지 않게, 모르는 이야기는 버리고 읽는다
  return Array.isArray(value) ? STORY_IDS.filter((id) => value.includes(id)) : null;
}

/** 이름이 이상하다고 진행 기록까지 잃지 않게, 못 읽는 이름은 아직 안 지은 것으로 보고 다시 물어본다 */
function parseShopName(value: unknown): string | null {
  return typeof value === 'string' ? finishShopName(value) : null;
}

/** 지금 버전 모양으로 바꾼다. 바꾸는 방법이 없는 버전이면 null */
function migrate(data: Record<string, unknown>): Record<string, unknown> | null {
  let current = data;
  while (current.version !== SAVE_VERSION) {
    const { version } = current;
    if (!isCount(version)) return null;
    const toNext = MIGRATIONS[version];
    if (!toNext) return null;
    current = { ...toNext(current), version: version + 1 };
  }
  return current;
}

/** 저장된 글자를 읽는다. 저장이 없거나 깨졌으면 null이고, 어떤 글자가 와도 오류를 던지지 않는다 */
export function parseSave(text: string | null): SaveData | null {
  if (text === null) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  const data = isRecord(parsed) ? migrate(parsed) : null;
  if (!data) return null;

  const { coins, unlockedDay } = data;
  const stars = parseStars(data.stars);
  const seenStories = parseSeenStories(data.seenStories);
  const upgrades = parseUpgrades(data.upgrades);
  if (!isCount(coins) || !isDay(unlockedDay) || !stars || !seenStories || !upgrades) return null;
  return {
    version: SAVE_VERSION,
    shopName: parseShopName(data.shopName),
    coins,
    unlockedDay,
    stars,
    failCounts: parseFailCounts(data.failCounts),
    seenStories,
    upgrades,
  };
}
