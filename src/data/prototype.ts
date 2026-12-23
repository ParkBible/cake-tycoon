import type { DayConfig } from '../core/day';
import { BASE_KITCHEN, SCORING } from './kitchen';

/**
 * 시제품용 하루 설정. 날짜 선택 화면이 생겨 GameScene이 days.ts를 쓰게 되면 지운다 (M3 화면 PR).
 */
export const PROTOTYPE_DAY: DayConfig = {
  ...BASE_KITCHEN,
  ...SCORING,
  menu: {
    sheets: ['vanilla', 'choco'],
    creams: ['fresh', 'choco'],
    toppings: ['strawberry', 'cherry'],
    steps: 3,
  },
  durationMs: 150_000,
  burnMs: 6000,
  firstArrivalMs: 1500,
  arrivalIntervalMs: [7000, 11000],
  // 별 2개는 1개의 1.3배, 3개는 1.7배 (PLAN.md 2-1)
  goals: [300, 390, 510],
};
