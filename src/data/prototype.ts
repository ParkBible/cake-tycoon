import type { DayConfig } from '../core/day';

/**
 * M1 시제품용 설정. 하루 구조(15일 데이터)가 생기는 M2·M3에서 days.ts로 옮겨 간다.
 * 수치는 모두 초기값이고 직접 해 보면서 조정한다.
 */
export const PROTOTYPE_DAY: DayConfig = {
  menu: {
    sheets: ['vanilla', 'choco'],
    creams: ['fresh', 'choco'],
    toppings: ['strawberry', 'cherry'],
    steps: 3,
  },
  ovenCount: 1,
  plateCount: 2,
  seatCount: 3,
  bakeMs: 4000,
  patienceHearts: 5,
  msPerHeart: 6000,
  firstArrivalMs: 1500,
  arrivalIntervalMs: [7000, 11000],
  pricePerStep: 10,
};
