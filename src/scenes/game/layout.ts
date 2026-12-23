import { GAME_HEIGHT, GAME_WIDTH } from '../../config';
import type { Padding, Rect } from '../../ui/rect';

// 하루 장사 화면 배치 (640×360 기준). 진짜 그림이 들어오는 M5에서 다시 맞춘다.
// 오븐은 상점에서 하나 더 살 수 있으니 처음부터 두 개 들어갈 자리를 비워 둔다.

export const HUD_Y = 4;
export const HUD_MARGIN_X = 12;
/** 돈 줄 아래 콤보 줄 */
export const HUD_SECOND_LINE_Y = HUD_Y + 14;

// ── 손님 ──
/** 단체 손님은 케이크를 두 개 주문하므로 말풍선이 케이크 하나(cakeStep)만큼 넓어진다 */
export const BUBBLE = { top: 20, width: 48, height: 32, cakeStep: 40 } as const;
export const HEAD = { top: 58, size: 20 } as const;
export const BODY = { top: 78, width: 32, height: 36 } as const;
/** 단체 손님 두 사람의 가운데 사이 거리 */
export const GROUP_STEP = 36;
export const HEARTS = { top: 118, gap: 1 } as const;
/** 단체 손님의 넓은 말풍선(88px)까지 덮는다 */
const SEAT_HIT = { top: 18, width: 96, height: 110 } as const;
/**
 * 튜토리얼이 손님을 두르는 테두리. 머리부터 하트까지만 감싸서 맨 윗줄 글자에 닿지 않고,
 * 폭은 오른쪽 아래를 짚는 손가락이 하트를 가리지 않을 만큼 넓다
 */
const SEAT_MARK = { top: HEAD.top, width: 80, height: 67 } as const;
/** 떠오르는 글자가 시작하는 높이 (아래쪽 기준) */
export const FLOATING_TEXT = { bottom: HEAD.top - 4, rise: 16 } as const;
/** 러시아워를 알리는 큰 글자가 시작하는 높이 (아래쪽 기준) */
export const RUSH_TEXT_BOTTOM = 196;

// ── 카운터와 작업대 ──
export const COUNTER = { top: 130, height: 12 } as const;
/** 카운터 앞에 거는 가게 이름표. 손님 하트와 접시 사이라 어느 것도 가리지 않는다 */
export const SHOP_SIGN = { centerX: GAME_WIDTH / 2, top: 127, height: 18, paddingX: 8 } as const;
export const WORKTABLE = { top: 142, height: 80 } as const;

// ── 접시와 쓰레기통 ──
export const PLATE = { top: 200, width: 48, height: 6 } as const;
const PLATE_ROW = { firstCenterX: 168, gap: 96 } as const;
const PLATE_HIT = { top: 152, width: 64, height: 60 } as const;
export const CAKE_WIDTH = 32;
export const TRASH: Rect = { left: 552, top: 166, width: 32, height: 34 };
export const TRASH_LABEL_GAP = 4;

// ── 재료 스테이션 ──
export const STATION_LABEL_Y = 230;
const OVEN_ROW = { left: 12, top: 246, gap: 8 } as const;
const OVEN_SIZE = { width: 88, height: 64 } as const;
export const OVEN_STATUS_GAP = 2;
const BUTTON = { width: 100, height: 28, gap: 4, top: 246 } as const;
/** 버튼 안에서 재료 이름이 시작하는 자리 (색 칸 오른쪽) */
export const BUTTON_LABEL = { x: 28, y: 8 } as const;
export const SHEET_COLUMN_X = 212;
export const CREAM_COLUMN_X = 320;
export const TOPPING_COLUMN_X = 428;
/** 재료 버튼 열 사이 틈 */
const COLUMN_GAP = CREAM_COLUMN_X - SHEET_COLUMN_X - BUTTON.width;
/**
 * 재료 버튼을 누르는 범위는 그림보다 넓게 잡아 버튼 사이 틈까지 덮는다.
 * 휴대폰에서 손가락이 조금 빗나가도 눌리게 하려는 것. 틈의 절반씩만 넓혀서 이웃 버튼과 겹치지 않는다
 */
export const BUTTON_HIT_PADDING: Padding = { horizontal: COLUMN_GAP / 2, vertical: BUTTON.gap / 2 };

// ── 그만하기·다시 시작 (오른쪽 아래, 위아래로) ──
const SIDE_BUTTON = { width: 72, height: 20, gap: 8, bottomMargin: 8 } as const;
export const RESTART: Rect = {
  left: GAME_WIDTH - HUD_MARGIN_X - SIDE_BUTTON.width,
  top: GAME_HEIGHT - SIDE_BUTTON.bottomMargin - SIDE_BUTTON.height,
  width: SIDE_BUTTON.width,
  height: SIDE_BUTTON.height,
};
export const QUIT: Rect = {
  ...RESTART,
  top: RESTART.top - SIDE_BUTTON.gap - SIDE_BUTTON.height,
};
/** 그림이 작아서 누르는 범위를 사방으로 넓힌다. 아래쪽 여백(8px)과 두 버튼 사이 틈의 절반 안에 들어간다 */
export const SIDE_BUTTON_HIT_PADDING: Padding = { horizontal: 4, vertical: SIDE_BUTTON.gap / 2 };

/**
 * 문 열기 전에 새미가 말하는 대화창의 위쪽 끝. 아직 손님이 없는 자리에 띄워서,
 * 새로 들어온 재료 버튼과 카운터 앞 이름표가 가려지지 않는다
 */
export const OPENING_TALK_TOP = 42;

/** 튜토리얼 말풍선. 1~2일차에는 토핑이 없어서 비는 자리에 둔다. 아래로는 그만하기 버튼과 닿지 않는다 */
export const TUTORIAL_BUBBLE: Rect = {
  left: TOPPING_COLUMN_X,
  top: 226,
  width: GAME_WIDTH - HUD_MARGIN_X - TOPPING_COLUMN_X,
  height: 66,
};

/** 손님 자리는 화면 가로를 똑같이 나눠서 놓는다 */
export function seatCenterX(index: number, count: number): number {
  return Math.round((GAME_WIDTH * (index + 1)) / (count + 1));
}

export function seatHitRect(index: number, count: number): Rect {
  return { ...SEAT_HIT, left: seatCenterX(index, count) - SEAT_HIT.width / 2 };
}

export function seatMarkRect(index: number, count: number): Rect {
  return { ...SEAT_MARK, left: seatCenterX(index, count) - SEAT_MARK.width / 2 };
}

export function plateCenterX(index: number): number {
  return PLATE_ROW.firstCenterX + index * PLATE_ROW.gap;
}

/** 접시를 누르는 영역. 고른 접시 테두리도 여기에 그린다 */
export function plateHitRect(index: number): Rect {
  return { ...PLATE_HIT, left: plateCenterX(index) - PLATE_HIT.width / 2 };
}

export function ovenRect(index: number): Rect {
  return {
    left: OVEN_ROW.left + index * (OVEN_SIZE.width + OVEN_ROW.gap),
    top: OVEN_ROW.top,
    ...OVEN_SIZE,
  };
}

export function stationButtonRect(columnLeft: number, row: number): Rect {
  return {
    left: columnLeft,
    top: BUTTON.top + row * (BUTTON.height + BUTTON.gap),
    width: BUTTON.width,
    height: BUTTON.height,
  };
}
