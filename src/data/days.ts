import type { DayConfig } from '../core/day';
import type { Favor } from '../core/favor';
import type { StarGoals } from '../core/scoring';
import type { CustomerMix } from './customers';
import type { Menu, PopularIngredients } from './recipes';

/** 날짜마다 달라지는 설정. 오븐·접시처럼 가게에 달린 것은 kitchen.ts와 upgrades.ts에 있다 */
export interface DayPlan extends Pick<
  DayConfig,
  | 'menu'
  | 'durationMs'
  | 'burnMs'
  | 'customerMix'
  | 'firstArrivalMs'
  | 'arrivalIntervalMs'
  | 'rushHours'
  | 'goals'
  | 'favor'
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
// 새 손님이 처음 오는 날은 새 재료가 나오는 날과 겹치지 않게 한다
const EASYGOING_MIX: CustomerMix = { normal: 0.7, easygoing: 0.3 };
const FIRST_HASTY: CustomerMix = { normal: 0.55, easygoing: 0.2, hasty: 0.25 };
const HASTY_MIX: CustomerMix = { normal: 0.5, easygoing: 0.2, hasty: 0.3 };
const FIRST_GROUP: CustomerMix = { normal: 0.4, easygoing: 0.15, hasty: 0.2, group: 0.25 };
const FIRST_VIP: CustomerMix = { normal: 0.3, easygoing: 0.15, hasty: 0.15, group: 0.2, vip: 0.2 };
const FULL_MIX: CustomerMix = { normal: 0.2, easygoing: 0.15, hasty: 0.25, group: 0.2, vip: 0.2 };

interface RushRow {
  readonly startSec: number;
  readonly lengthSec: number;
  /** 없으면 그날 오는 손님 그대로 */
  readonly mix?: CustomerMix;
}

const RUSH_ARRIVAL_MS = [2000, 3500] as const;
/** 평소에 손님이 오는 간격보다 길어야 쉬는 느낌이 난다 */
const RUSH_REST_MS = 12_000;

/** 거의 아무 케이크나 받아 줘서, 만들어 둔 것을 한꺼번에 쏟아 낸다 */
const EASYGOING_RUSH: CustomerMix = { normal: 0.3, easygoing: 0.7 };
const HASTY_RUSH: CustomerMix = { normal: 0.4, hasty: 0.6 };
const GROUP_RUSH: CustomerMix = { hasty: 0.3, group: 0.7 };
const VIP_RUSH: CustomerMix = { normal: 0.4, vip: 0.6 };
/** 마지막 날, 문 닫기 전 1분. 금방 화내는 손님만 몰려와서 손이 바빠지고, 그만큼 VIP 팁이 크다 */
const FINAL_RUSH: CustomerMix = { hasty: 0.5, vip: 0.5 };

/** 이날부터 다 구운 시트를 오래 두면 탄다 */
const FIRST_BURN_DAY = 5;

interface DayRow {
  readonly menu: Menu;
  readonly mix: CustomerMix;
  readonly openSec: number;
  /** 손님이 앉은 뒤 다음 손님이 오기까지 (최소, 최대 초) */
  readonly everySec: readonly [number, number];
  readonly rushes?: readonly RushRow[];
  readonly popular?: PopularIngredients;
  readonly goals: StarGoals;
  /**
   * 이웃한 날끼리는 종류까지 다르게 한다.
   * 부탁 돈을 받아야만 닿는 별은 없어야 하고, 부탁 돈 덕에 별 3개가 너무 쉬워져도 안 된다
   */
  readonly favor?: Favor;
}

/**
 * 1일차부터 차례로. 날마다 어제와 다른 것이 하나는 있게 한다. 새 재료나 새 손님이 없는 날에는 인기 재료나 러시아워를 바꾼다.
 * 러시아워는 4일차부터 있다. 한가할 때 미리 구워 두고 몰려올 때 쏟아 내는 오르내림을 만든다.
 * 마지막 날 말고는 숨 돌릴 틈까지 마감 임박 전에 끝낸다. 겹치면 한가할 때 음악이 가장 빨라진다.
 * 목표 금액은 자동 플레이어로 돌려 본 결과에 맞췄다 (tests/data/balance.test.ts).
 * - 별 1개: 느린 사람도 업그레이드를 사면 넘는다. 이야기를 끝까지 볼 수 있어야 해서 낮게 잡는다.
 *   날마다 조금씩 오르게 하려고 3주차에 맞춰 앞쪽 날도 낮췄다
 * - 별 3개: 3일차부터는 빠르거나 업그레이드를 사야 한다. 단체·VIP가 오는 날은 잘하는 만큼 더 벌어서 훨씬 높다
 */
const DAY_ROWS: readonly DayRow[] = [
  // 1주차
  { menu: FIRST_MENU, mix: NORMAL_ONLY, openSec: 90, everySec: [9, 13], goals: [150, 200, 260] },
  { menu: TWO_SHEETS, mix: NORMAL_ONLY, openSec: 100, everySec: [9, 12], goals: [180, 230, 310] },
  {
    menu: TOPPING_MENU,
    mix: NORMAL_ONLY,
    openSec: 120,
    everySec: [9, 12],
    goals: [290, 400, 530],
    favor: { goal: { kind: 'combo', count: 5 }, reward: 20 },
  },
  {
    menu: TWO_TOPPINGS,
    mix: NORMAL_ONLY,
    openSec: 130,
    everySec: [9, 12],
    rushes: [{ startSec: 60, lengthSec: 20 }],
    goals: [310, 500, 720],
    favor: { goal: { kind: 'rush', count: 3 }, reward: 50 },
  },
  {
    menu: TWO_TOPPINGS,
    mix: NORMAL_ONLY,
    openSec: 140,
    everySec: [9, 12],
    rushes: [{ startSec: 65, lengthSec: 25 }],
    goals: [330, 540, 760],
    favor: { goal: { kind: 'no-burn' }, reward: 50 },
  },
  // 2주차
  {
    menu: TWO_TOPPINGS,
    mix: EASYGOING_MIX,
    openSec: 145,
    everySec: [9, 12],
    rushes: [{ startSec: 65, lengthSec: 25 }],
    goals: [340, 560, 790],
    favor: { goal: { kind: 'guest', guest: 'easygoing', count: 3 }, reward: 60 },
  },
  {
    menu: MATCHA_MENU,
    mix: EASYGOING_MIX,
    openSec: 150,
    everySec: [9, 12],
    rushes: [{ startSec: 65, lengthSec: 25 }],
    popular: { sheet: 'matcha' },
    goals: [350, 580, 810],
    favor: {
      goal: { kind: 'sell', ingredient: { kind: 'sheet', id: 'matcha' }, count: 9 },
      reward: 60,
    },
  },
  {
    menu: THREE_CREAMS,
    mix: EASYGOING_MIX,
    openSec: 150,
    everySec: [9, 12],
    rushes: [
      { startSec: 35, lengthSec: 20 },
      { startSec: 88, lengthSec: 20, mix: EASYGOING_RUSH },
    ],
    popular: { cream: 'strawberry' },
    goals: [370, 600, 900],
    favor: { goal: { kind: 'combo', count: 12 }, reward: 70 },
  },
  {
    menu: THREE_CREAMS,
    mix: FIRST_HASTY,
    openSec: 150,
    everySec: [8, 11],
    rushes: [{ startSec: 75, lengthSec: 25 }],
    goals: [380, 610, 920],
    favor: { goal: { kind: 'guest', guest: 'hasty', count: 4 }, reward: 70 },
  },
  {
    menu: THREE_CREAMS,
    mix: HASTY_MIX,
    openSec: 150,
    everySec: [8, 11],
    rushes: [
      { startSec: 35, lengthSec: 20 },
      { startSec: 83, lengthSec: 25, mix: HASTY_RUSH },
    ],
    popular: { cream: 'strawberry', topping: 'strawberry' },
    goals: [395, 650, 1000],
    favor: {
      goal: { kind: 'sell', ingredient: { kind: 'cream', id: 'strawberry' }, count: 12 },
      reward: 80,
    },
  },
  // 3주차
  {
    menu: FULL_MENU,
    mix: HASTY_MIX,
    openSec: 150,
    everySec: [7, 10],
    rushes: [
      { startSec: 35, lengthSec: 20 },
      { startSec: 83, lengthSec: 25 },
    ],
    popular: { topping: 'blueberry' },
    goals: [400, 670, 1040],
    favor: { goal: { kind: 'rush', count: 5 }, reward: 80 },
  },
  {
    menu: FULL_MENU,
    mix: FIRST_GROUP,
    openSec: 150,
    everySec: [7, 10],
    rushes: [{ startSec: 75, lengthSec: 30, mix: GROUP_RUSH }],
    goals: [405, 700, 1080],
    favor: { goal: { kind: 'combo', count: 15 }, reward: 90 },
  },
  {
    menu: FULL_MENU,
    mix: FIRST_VIP,
    openSec: 150,
    everySec: [7, 10],
    rushes: [
      { startSec: 35, lengthSec: 20 },
      { startSec: 83, lengthSec: 25, mix: VIP_RUSH },
    ],
    goals: [410, 720, 1160],
    favor: { goal: { kind: 'guest', guest: 'vip', count: 4 }, reward: 90 },
  },
  {
    menu: FULL_MENU,
    mix: FULL_MIX,
    openSec: 150,
    everySec: [6, 9],
    rushes: [
      { startSec: 30, lengthSec: 25, mix: GROUP_RUSH },
      { startSec: 83, lengthSec: 25, mix: VIP_RUSH },
    ],
    popular: { sheet: 'matcha', topping: 'blueberry' },
    goals: [415, 740, 1220],
    favor: {
      goal: { kind: 'sell', ingredient: { kind: 'topping', id: 'blueberry' }, count: 12 },
      reward: 100,
    },
  },
  {
    menu: FULL_MENU,
    mix: FULL_MIX,
    openSec: 160,
    everySec: [6, 9],
    rushes: [
      { startSec: 35, lengthSec: 20 },
      { startSec: 100, lengthSec: 60, mix: FINAL_RUSH },
    ],
    goals: [420, 770, 1250],
    favor: { goal: { kind: 'no-loss' }, reward: 120 },
  },
];

const secToMs = (sec: number): number => Math.round(sec * 1000);

export const DAYS: readonly DayPlan[] = DAY_ROWS.map((row, index) => {
  const day = index + 1;
  const [minSec, maxSec] = row.everySec;
  return {
    day,
    menu: { ...row.menu, popular: row.popular },
    customerMix: row.mix,
    durationMs: secToMs(row.openSec),
    burnMs: day >= FIRST_BURN_DAY ? BURN_MS : null,
    firstArrivalMs: FIRST_ARRIVAL_MS,
    arrivalIntervalMs: [secToMs(minSec), secToMs(maxSec)],
    rushHours: (row.rushes ?? []).map(({ startSec, lengthSec, mix }) => ({
      startMs: secToMs(startSec),
      durationMs: secToMs(lengthSec),
      arrivalIntervalMs: RUSH_ARRIVAL_MS,
      customerMix: mix ?? row.mix,
      restMs: RUSH_REST_MS,
    })),
    goals: row.goals,
    favor: row.favor ?? null,
  };
});

export const LAST_DAY = DAYS.length;
