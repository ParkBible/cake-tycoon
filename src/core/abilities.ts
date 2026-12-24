import {
  ABILITY_EFFECTS,
  MAX_ABILITY,
  STARTING_ABILITIES,
  type AbilityId,
  type AbilityLevels,
} from '../data/abilities';
import { SCORING } from '../data/kitchen';
import type { DayConfig } from './day';

/** 어떤 능력치가 얼마는 되어야 할 수 있는 일 */
export interface AbilityNeed {
  readonly ability: AbilityId;
  readonly level: number;
}

export function meetsNeed(levels: AbilityLevels, need: AbilityNeed | null): boolean {
  return need === null || levels[need.ability] >= need.level;
}

export function raiseAbility(levels: AbilityLevels, id: AbilityId): AbilityLevels {
  return { ...levels, [id]: Math.min(levels[id] + 1, MAX_ABILITY) };
}

/** 오른 능력치만큼 그날 장사를 돕는다 */
export function helpWithAbilities<T extends DayConfig>(config: T, levels: AbilityLevels): T {
  const gained = (id: AbilityId) => levels[id] - STARTING_ABILITIES[id];
  return {
    ...config,
    durationMs: config.durationMs + gained('stamina') * ABILITY_EFFECTS.openMs,
    pricePerStep: config.pricePerStep + gained('dexterity') * ABILITY_EFFECTS.pricePerStep,
    tipPerHeart: config.tipPerHeart + gained('kindness') * ABILITY_EFFECTS.tipPerHeart,
  };
}

/** 지금까지 오른 능력치가 장사에 무엇을 해 주는지. 처음 그대로면 null */
export function abilityHelp(id: AbilityId, levels: AbilityLevels): string | null {
  const gained = levels[id] - STARTING_ABILITIES[id];
  if (gained <= 0) return null;
  switch (id) {
    case 'stamina':
      return `가게 문을 ${(gained * ABILITY_EFFECTS.openMs) / 1000}초 더 열어요`;
    case 'dexterity':
      return `케이크값을 ${percent(gained * ABILITY_EFFECTS.pricePerStep, SCORING.pricePerStep)}% 더 받아요`;
    case 'kindness':
      return `팁을 ${percent(gained * ABILITY_EFFECTS.tipPerHeart, SCORING.tipPerHeart)}% 더 받아요`;
  }
}

const percent = (extra: number, base: number): number => Math.round((extra / base) * 100);
