export type Stars = 0 | 1 | 2 | 3;

export interface ScoringRules {
  /** 케이크 한 단계(시트·크림·토핑)마다 받는 돈 */
  readonly pricePerStep: number;
  /** 남은 하트 하나마다 받는 팁 */
  readonly tipPerHeart: number;
  /** 실수 없이 연속으로 내줄 때마다 팁 배수가 이만큼 오른다 */
  readonly comboStep: number;
  readonly maxComboMultiplier: number;
}

export interface Earning {
  readonly base: number;
  readonly tip: number;
  readonly multiplier: number;
  readonly total: number;
}

/** 지금까지 실수 없이 연속으로 내준 수(streak)에 따른 팁 배수 */
export function comboMultiplier(streak: number, rules: ScoringRules): number {
  return Math.min(1 + streak * rules.comboStep, rules.maxComboMultiplier);
}

/**
 * 받는 돈 = 기본 가격 + 팁 × 콤보 배수.
 * 콤보는 빨리 내준 보상인 팁에만 붙는다. 기본 가격은 실수해도 그대로다.
 */
export function earningFor(
  steps: number,
  heartsLeft: number,
  streak: number,
  rules: ScoringRules,
): Earning {
  const base = steps * rules.pricePerStep;
  const multiplier = comboMultiplier(streak, rules);
  const tip = Math.round(heartsLeft * rules.tipPerHeart * multiplier);
  return { base, tip, multiplier, total: base + tip };
}

/** goals는 별 1·2·3개를 받는 최소 금액 */
export function starsFor(money: number, goals: readonly [number, number, number]): Stars {
  if (money >= goals[2]) return 3;
  if (money >= goals[1]) return 2;
  if (money >= goals[0]) return 1;
  return 0;
}
