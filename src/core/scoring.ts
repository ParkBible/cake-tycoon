export const MAX_STARS = 3;
export type Stars = 0 | 1 | 2 | 3;

/** 별 1·2·3개를 받는 최소 금액 */
export type StarGoals = readonly [number, number, number];

export interface ScoringRules {
  /** 케이크 한 단계(시트·크림·토핑)마다 받는 돈 */
  readonly pricePerStep: number;
  /** 남은 하트 하나마다 받는 팁 */
  readonly tipPerHeart: number;
  /** 실수 없이 연속으로 내줄 때마다 팁 배수가 이만큼 오른다 */
  readonly comboStep: number;
  readonly maxComboMultiplier: number;
}

/** 내준 케이크 하나의 값을 매기는 데 필요한 것 */
export interface Serving {
  readonly steps: number;
  readonly heartsLeft: number;
  /** 이 케이크 전까지 실수 없이 연속으로 내준 수 */
  readonly streak: number;
  /** 손님 종류에 따른 팁 배수 */
  readonly tipMultiplier: number;
}

export interface Earning {
  readonly base: number;
  readonly tip: number;
  readonly total: number;
}

/** 지금까지 실수 없이 연속으로 내준 수(streak)에 따른 팁 배수 */
export function comboMultiplier(streak: number, rules: ScoringRules): number {
  return Math.min(1 + streak * rules.comboStep, rules.maxComboMultiplier);
}

/**
 * 받는 돈 = 기본 가격 + 팁 × 손님 팁 배수 × 콤보 배수.
 * 콤보는 빨리 내준 보상인 팁에만 붙는다. 기본 가격은 실수해도 그대로다.
 */
export function earningFor(serving: Serving, rules: ScoringRules): Earning {
  const base = serving.steps * rules.pricePerStep;
  const multiplier = serving.tipMultiplier * comboMultiplier(serving.streak, rules);
  const tip = Math.round(serving.heartsLeft * rules.tipPerHeart * multiplier);
  return { base, tip, total: base + tip };
}

export function starsFor(money: number, goals: StarGoals): Stars {
  if (money >= goals[2]) return 3;
  if (money >= goals[1]) return 2;
  if (money >= goals[0]) return 1;
  return 0;
}

/** 그날을 깼는지. 별을 하나라도 따면 다음 날이 열린다 */
export function isCleared(stars: Stars): boolean {
  return stars > 0;
}

export function isStars(value: unknown): value is Stars {
  return value === 0 || value === 1 || value === 2 || value === 3;
}

export function isStarGoals(value: unknown): value is StarGoals {
  return (
    Array.isArray(value) &&
    value.length === MAX_STARS &&
    value.every((goal) => typeof goal === 'number' && Number.isFinite(goal))
  );
}
