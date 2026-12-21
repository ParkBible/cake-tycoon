import { GAME_WIDTH } from '../../config';

// 하루 장사 화면 배치 (640×360 기준). 진짜 그림이 들어오는 M5에서 다시 맞춘다.
// 오븐은 상점에서 하나 더 살 수 있으니 처음부터 두 개 들어갈 자리를 비워 둔다.

export const HUD_Y = 4;
export const HUD_MARGIN_X = 12;

export const BUBBLE = { top: 20, width: 48, height: 32 } as const;
export const HEAD = { top: 58, size: 20 } as const;
export const BODY = { top: 78, width: 32, height: 36 } as const;
export const HEARTS = { top: 118, gap: 1 } as const;
export const SEAT_HIT = { top: 18, width: 64, height: 110 } as const;

export const COUNTER = { top: 130, height: 12 } as const;
export const WORKTABLE = { top: 142, height: 80 } as const;

export const PLATE = { top: 200, width: 48, height: 6 } as const;
export const PLATE_HIT = { top: 152, width: 64, height: 60 } as const;
export const CAKE_WIDTH = 32;

export const TRASH = { x: 568, top: 166, width: 32, height: 34 } as const;

export const STATION_LABEL_Y = 230;
export const OVEN = { top: 246, width: 88, height: 64 } as const;
export const BUTTON = { width: 100, height: 28, gap: 4, top: 246 } as const;
export const SHEET_COLUMN_X = 212;
export const CREAM_COLUMN_X = 320;
export const TOPPING_COLUMN_X = 428;

export const FLOAT_RISE = 16;

/** 손님 자리는 화면 가로를 똑같이 나눠서 놓는다 */
export function seatCenterX(index: number, count: number): number {
  return Math.round((GAME_WIDTH * (index + 1)) / (count + 1));
}

export function plateCenterX(index: number): number {
  return 168 + index * 96;
}

export function ovenLeft(index: number): number {
  return 12 + index * (OVEN.width + 8);
}

export function buttonTop(index: number): number {
  return BUTTON.top + index * (BUTTON.height + BUTTON.gap);
}
