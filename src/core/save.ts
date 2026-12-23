import { LAST_DAY } from '../data/days';
import { NO_UPGRADES, UPGRADES, UPGRADE_IDS, type UpgradeLevels } from '../data/upgrades';
import type { DayResult } from './day';
import type { Wallet } from './economy';
import { isCleared, isStars, type Stars } from './scoring';
import { isCount, isRecord } from './validate';

const SAVE_VERSION = 1;

/** 모양이 바뀌면 version을 올리고, 예전 저장을 바꿔 주는 코드와 테스트를 같이 넣는다 */
export interface SaveData extends Wallet {
  readonly version: typeof SAVE_VERSION;
  /** 할 수 있는 마지막 날짜. 1부터 센다 */
  readonly unlockedDay: number;
  /** 날짜별 가장 좋은 별. 아직 안 한 날은 없다 */
  readonly stars: Readonly<Record<number, Stars>>;
}

export const NEW_SAVE: SaveData = {
  version: SAVE_VERSION,
  coins: 0,
  unlockedDay: 1,
  stars: {},
  upgrades: NO_UPGRADES,
};

/**
 * 하루 결과를 저장 데이터에 반영한다.
 * 번 돈은 목표를 못 채워도 가져간다. 업그레이드를 사서 다시 도전할 수 있게 하려는 것이다.
 */
export function recordDay(save: SaveData, day: number, result: DayResult): SaveData {
  const best = save.stars[day] ?? 0;
  const stars = result.stars > best ? result.stars : best;
  const nextDay = Math.min(day + 1, LAST_DAY);
  return {
    ...save,
    coins: save.coins + result.money,
    unlockedDay: isCleared(result.stars) ? Math.max(save.unlockedDay, nextDay) : save.unlockedDay,
    stars: { ...save.stars, [day]: stars },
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

/** 저장된 글자를 읽는다. 저장이 없거나 깨졌으면 null이고, 어떤 글자가 와도 오류를 던지지 않는다 */
export function parseSave(text: string | null): SaveData | null {
  if (text === null) return null;
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(data) || data.version !== SAVE_VERSION) return null;

  const { coins, unlockedDay } = data;
  const stars = parseStars(data.stars);
  const upgrades = parseUpgrades(data.upgrades);
  if (!isCount(coins) || !isDay(unlockedDay) || !stars || !upgrades) return null;
  return { version: SAVE_VERSION, coins, unlockedDay, stars, upgrades };
}
