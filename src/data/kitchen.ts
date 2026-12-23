import type { DayConfig } from '../core/day';
import type { ScoringRules } from '../core/scoring';

/** 하루 설정 중 날짜가 아니라 가게(업그레이드)에 달린 것 */
export type Kitchen = Pick<
  DayConfig,
  | 'ovenCount'
  | 'plateCount'
  | 'seatCount'
  | 'bakeMs'
  | 'burnWarningMs'
  | 'patienceHearts'
  | 'msPerHeart'
>;

/** 아무것도 사지 않은 처음 가게 */
export const BASE_KITCHEN: Kitchen = {
  ovenCount: 1,
  plateCount: 2,
  seatCount: 3,
  bakeMs: 4000,
  burnWarningMs: null,
  patienceHearts: 5,
  msPerHeart: 6000,
};

export const SCORING: ScoringRules = {
  pricePerStep: 10,
  tipPerHeart: 2,
  comboStep: 0.1,
  maxComboMultiplier: 2,
};
