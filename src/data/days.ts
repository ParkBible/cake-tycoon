import type { DayConfig, RushHour } from '../core/day';
import type { StarGoals } from '../core/scoring';
import type { CustomerMix } from './customers';
import type { Menu } from './recipes';

/** 날짜마다 달라지는 설정. 오븐·접시처럼 가게에 달린 것은 kitchen.ts와 upgrades.ts에 있다 */
export interface DayPlan extends Pick<
  DayConfig,
  | 'menu'
  | 'durationMs'
  | 'burnMs'
  | 'customerMix'
  | 'firstArrivalMs'
  | 'arrivalIntervalMs'
  | 'rushHour'
  | 'goals'
> {
  readonly day: number;
}

/** 남은 시간이 이만큼 줄면 마감 임박. 장사 음악이 빨라진다 */
export const CLOSING_SOON_MS = 30_000;

const FIRST_ARRIVAL_MS = 1500;
const BURN_MS = 6000;

/** 1~2일차: 시트+크림만. 재료를 하나씩 늘린다 */
const FIRST_MENU: Menu = {
  sheets: ['vanilla'],
  creams: ['fresh', 'choco'],
  toppings: [],
  steps: 2,
};
const TWO_SHEETS: Menu = { ...FIRST_MENU, sheets: ['vanilla', 'choco'] };
/** 3일차부터 토핑 */
const TOPPING_MENU: Menu = { ...TWO_SHEETS, toppings: ['strawberry'], steps: 3 };
const TWO_TOPPINGS: Menu = { ...TOPPING_MENU, toppings: ['strawberry', 'cherry'] };
/** 2주차: 말차 시트 → 딸기 크림 */
const MATCHA_MENU: Menu = { ...TWO_TOPPINGS, sheets: ['vanilla', 'choco', 'matcha'] };
const THREE_CREAMS: Menu = { ...MATCHA_MENU, creams: ['fresh', 'choco', 'strawberry'] };
/** 3주차: 블루베리 토핑까지 전부 */
const FULL_MENU: Menu = {
  ...THREE_CREAMS,
  toppings: ['strawberry', 'cherry', 'blueberry'],
};

const NORMAL_ONLY: CustomerMix = { normal: 1 };
/** 급한 손님이 처음 오는 날. 새 재료가 나오는 날과 겹치지 않게 한다 */
const FIRST_HASTY: CustomerMix = { normal: 0.75, hasty: 0.25 };
const HASTY_MIX: CustomerMix = { normal: 0.7, hasty: 0.3 };
const FIRST_GROUP: CustomerMix = { normal: 0.55, hasty: 0.2, group: 0.25 };
const FIRST_VIP: CustomerMix = { normal: 0.45, hasty: 0.15, group: 0.2, vip: 0.2 };
const FULL_MIX: CustomerMix = { normal: 0.35, hasty: 0.25, group: 0.2, vip: 0.2 };

/** 마지막 날, 문 닫기 전 1분. 금방 화내는 손님만 몰려와서 손이 바빠지고, 그만큼 VIP 팁이 크다 */
const FINAL_RUSH: RushHour = {
  lastMs: 60_000,
  arrivalIntervalMs: [2000, 4000],
  customerMix: { hasty: 0.5, vip: 0.5 },
};

/** 이날부터 다 구운 시트를 오래 두면 탄다 */
const FIRST_BURN_DAY = 5;

interface DayRow {
  readonly menu: Menu;
  readonly mix: CustomerMix;
  readonly openSec: number;
  /** 손님이 앉은 뒤 다음 손님이 오기까지 (최소, 최대 초) */
  readonly everySec: readonly [number, number];
  readonly goals: StarGoals;
}

/**
 * 1일차부터 차례로. 목표 금액은 자동 플레이어로 돌려 본 결과에 맞췄다 (tests/data/balance.test.ts).
 * - 별 1개: 느린 사람도 업그레이드를 사면 넘는다. 이야기를 끝까지 볼 수 있어야 해서 낮게 잡는다.
 *   날마다 조금씩 오르게 하려고 3주차에 맞춰 앞쪽 날도 낮췄다
 * - 별 3개: 3일차부터는 빠르거나 업그레이드를 사야 한다. 단체·VIP가 오는 날은 잘하는 만큼 더 벌어서 훨씬 높다
 */
const DAY_ROWS: readonly DayRow[] = [
  // 1주차
  { menu: FIRST_MENU, mix: NORMAL_ONLY, openSec: 90, everySec: [9, 13], goals: [150, 200, 260] },
  { menu: TWO_SHEETS, mix: NORMAL_ONLY, openSec: 100, everySec: [9, 12], goals: [180, 230, 310] },
  { menu: TOPPING_MENU, mix: NORMAL_ONLY, openSec: 120, everySec: [9, 12], goals: [290, 400, 530] },
  { menu: TWO_TOPPINGS, mix: NORMAL_ONLY, openSec: 130, everySec: [8, 12], goals: [310, 440, 580] },
  { menu: TWO_TOPPINGS, mix: NORMAL_ONLY, openSec: 140, everySec: [8, 11], goals: [330, 520, 680] },
  // 2주차
  { menu: MATCHA_MENU, mix: NORMAL_ONLY, openSec: 150, everySec: [8, 11], goals: [350, 560, 730] },
  { menu: THREE_CREAMS, mix: NORMAL_ONLY, openSec: 150, everySec: [7, 11], goals: [370, 590, 770] },
  { menu: THREE_CREAMS, mix: FIRST_HASTY, openSec: 150, everySec: [7, 10], goals: [380, 600, 780] },
  { menu: THREE_CREAMS, mix: HASTY_MIX, openSec: 150, everySec: [6, 10], goals: [390, 620, 830] },
  { menu: THREE_CREAMS, mix: HASTY_MIX, openSec: 150, everySec: [6, 9], goals: [395, 640, 870] },
  // 3주차
  { menu: FULL_MENU, mix: HASTY_MIX, openSec: 150, everySec: [6, 9], goals: [400, 650, 880] },
  { menu: FULL_MENU, mix: FIRST_GROUP, openSec: 150, everySec: [5, 9], goals: [405, 680, 1000] },
  { menu: FULL_MENU, mix: FIRST_VIP, openSec: 150, everySec: [5, 8], goals: [410, 700, 1100] },
  { menu: FULL_MENU, mix: FULL_MIX, openSec: 150, everySec: [5, 7], goals: [415, 720, 1120] },
  { menu: FULL_MENU, mix: FULL_MIX, openSec: 160, everySec: [4, 7], goals: [420, 750, 1200] },
];

const secToMs = (sec: number): number => Math.round(sec * 1000);

export const DAYS: readonly DayPlan[] = DAY_ROWS.map((row, index) => {
  const day = index + 1;
  const [minSec, maxSec] = row.everySec;
  return {
    day,
    menu: row.menu,
    customerMix: row.mix,
    durationMs: secToMs(row.openSec),
    burnMs: day >= FIRST_BURN_DAY ? BURN_MS : null,
    firstArrivalMs: FIRST_ARRIVAL_MS,
    arrivalIntervalMs: [secToMs(minSec), secToMs(maxSec)],
    rushHour: day === DAY_ROWS.length ? FINAL_RUSH : null,
    goals: row.goals,
  };
});

export const LAST_DAY = DAYS.length;
