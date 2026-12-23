import type { StarGoals } from '../core/scoring';
import type { Menu } from './recipes';

/** 날짜마다 달라지는 설정. 오븐·접시처럼 가게에 달린 것은 kitchen.ts와 upgrades.ts에 있다 */
export interface DayPlan {
  readonly day: number;
  readonly menu: Menu;
  readonly durationMs: number;
  /** 다 구운 시트를 이만큼 더 두면 탄다. null이면 타지 않는다 */
  readonly burnMs: number | null;
  readonly firstArrivalMs: number;
  readonly arrivalIntervalMs: readonly [number, number];
  readonly goals: StarGoals;
}

const FIRST_ARRIVAL_MS = 1500;
const BURN_MS = 6000;

/** 별 2개는 1개의 1.3배, 3개는 1.7배 (PLAN.md 2-1). 읽기 쉽게 10원 단위로 맞춘다 */
function starGoals(oneStar: number): StarGoals {
  const roundToTen = (money: number) => Math.round(money / 10) * 10;
  return [oneStar, roundToTen(oneStar * 1.3), roundToTen(oneStar * 1.7)];
}

/** 1~2일차: 시트+크림만. 재료를 하나씩 늘린다 */
const FIRST_MENU: Menu = {
  sheets: ['vanilla'],
  creams: ['fresh', 'choco'],
  toppings: [],
  steps: 2,
};
const TWO_SHEETS_MENU: Menu = { ...FIRST_MENU, sheets: ['vanilla', 'choco'] };
/** 3일차부터 토핑 */
const TOPPING_MENU: Menu = { ...TWO_SHEETS_MENU, toppings: ['strawberry'], steps: 3 };
const TWO_TOPPINGS_MENU: Menu = { ...TOPPING_MENU, toppings: ['strawberry', 'cherry'] };
/** 2주차: 말차 시트 → 딸기 크림 */
const MATCHA_MENU: Menu = { ...TWO_TOPPINGS_MENU, sheets: ['vanilla', 'choco', 'matcha'] };
const STRAWBERRY_CREAM_MENU: Menu = { ...MATCHA_MENU, creams: ['fresh', 'choco', 'strawberry'] };
/** 3주차: 블루베리 토핑까지 전부 */
const FULL_MENU: Menu = {
  ...STRAWBERRY_CREAM_MENU,
  toppings: ['strawberry', 'cherry', 'blueberry'],
};

/** 이날부터 다 구운 시트를 오래 두면 탄다 */
const FIRST_BURN_DAY = 5;

interface DayRow {
  readonly menu: Menu;
  readonly durationSec: number;
  /** 손님이 앉은 뒤 다음 손님이 오기까지 (최소, 최대 초) */
  readonly arrivalSec: readonly [number, number];
  /** 별 1개 목표 금액. 2·3개 목표는 여기서 계산한다 */
  readonly oneStar: number;
}

/**
 * 1일차부터 차례로. 목표 금액은 자동 플레이어로 돌려 본 결과에 맞췄다 (tests/data/balance.test.ts).
 * 급한 손님·단체·VIP와 15일차 러시아워는 M4에서 더하고, 그때 목표도 다시 맞춘다
 */
const DAY_ROWS: readonly DayRow[] = [
  // 1주차
  { menu: FIRST_MENU, durationSec: 90, arrivalSec: [9, 13], oneStar: 150 },
  { menu: TWO_SHEETS_MENU, durationSec: 100, arrivalSec: [9, 12], oneStar: 170 },
  { menu: TOPPING_MENU, durationSec: 120, arrivalSec: [9, 12], oneStar: 260 },
  { menu: TWO_TOPPINGS_MENU, durationSec: 130, arrivalSec: [8, 12], oneStar: 290 },
  { menu: TWO_TOPPINGS_MENU, durationSec: 140, arrivalSec: [8, 11], oneStar: 340 },
  // 2주차
  { menu: MATCHA_MENU, durationSec: 150, arrivalSec: [8, 11], oneStar: 370 },
  { menu: STRAWBERRY_CREAM_MENU, durationSec: 150, arrivalSec: [7, 11], oneStar: 390 },
  { menu: STRAWBERRY_CREAM_MENU, durationSec: 150, arrivalSec: [7, 10], oneStar: 420 },
  { menu: STRAWBERRY_CREAM_MENU, durationSec: 150, arrivalSec: [6, 10], oneStar: 460 },
  { menu: STRAWBERRY_CREAM_MENU, durationSec: 150, arrivalSec: [6, 9], oneStar: 480 },
  // 3주차
  { menu: FULL_MENU, durationSec: 150, arrivalSec: [6, 9], oneStar: 490 },
  { menu: FULL_MENU, durationSec: 150, arrivalSec: [5, 9], oneStar: 520 },
  { menu: FULL_MENU, durationSec: 150, arrivalSec: [5, 8], oneStar: 570 },
  { menu: FULL_MENU, durationSec: 150, arrivalSec: [5, 7], oneStar: 610 },
  { menu: FULL_MENU, durationSec: 160, arrivalSec: [4, 7], oneStar: 660 },
];

const secToMs = (sec: number): number => Math.round(sec * 1000);

export const DAYS: readonly DayPlan[] = DAY_ROWS.map((row, index) => {
  const day = index + 1;
  const [minSec, maxSec] = row.arrivalSec;
  return {
    day,
    menu: row.menu,
    durationMs: secToMs(row.durationSec),
    burnMs: day >= FIRST_BURN_DAY ? BURN_MS : null,
    firstArrivalMs: FIRST_ARRIVAL_MS,
    arrivalIntervalMs: [secToMs(minSec), secToMs(maxSec)],
    goals: starGoals(row.oneStar),
  };
});

export const LAST_DAY = DAYS.length;
