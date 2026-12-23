import type { DayConfig } from '../core/day';

/**
 * 시제품용 하루 설정. 15일 데이터가 생기는 M3에서 days.ts로 옮겨 간다.
 * 수치는 모두 초기값이고 직접 해 보면서 조정한다.
 */
export const PROTOTYPE_DAY: DayConfig = {
  menu: {
    sheets: ['vanilla', 'choco'],
    creams: ['fresh', 'choco'],
    toppings: ['strawberry', 'cherry'],
    steps: 3,
  },
  durationMs: 150_000,
  ovenCount: 1,
  plateCount: 2,
  seatCount: 3,
  bakeMs: 4000,
  burnMs: 6000,
  burnWarningMs: null,
  patienceHearts: 5,
  msPerHeart: 6000,
  firstArrivalMs: 1500,
  arrivalIntervalMs: [7000, 11000],
  pricePerStep: 10,
  tipPerHeart: 2,
  comboStep: 0.1,
  maxComboMultiplier: 2,
  // 별 2개는 1개의 1.3배, 3개는 1.7배 (PLAN.md 2-1)
  goals: [300, 390, 510],
};
