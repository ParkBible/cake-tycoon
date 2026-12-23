import { GAME_WIDTH } from '../../config';
import type { Padding, Rect } from '../../ui/rect';

// 하루 장사 화면 배치 (640×360 기준).
// 오븐은 상점에서 하나 더 살 수 있으니 처음부터 두 개 들어갈 자리를 비워 둔다.

export const HUD_Y = 4;
export const HUD_MARGIN_X = 12;
/** 동전이 날아가 들어가는 자리. 돈 줄의 첫 글자 가운데 */
export const HUD_MONEY_CENTER = { x: HUD_MARGIN_X + 6, y: HUD_Y + 7 } as const;
/** 돈 줄 아래 콤보 줄 */
export const HUD_SECOND_LINE_Y = HUD_Y + 14;

// ── 카운터 ──
/** 벽 그림이 끝나고 카운터부터 시작하는 주방 그림이 이어지는 높이 (art/sprites/shop.ts) */
export const COUNTER_TOP = 130;
/**
 * 카운터 앞에 거는 간판. 손님 발치와 접시를 누르는 영역(PLATE_HIT) 사이에 딱 들어간다.
 * endWidth는 양 끝 그림의 너비
 */
export const SHOP_SIGN = {
  centerX: GAME_WIDTH / 2,
  top: COUNTER_TOP,
  height: 16,
  /** 아래 금테를 뺀 높이. 글자를 여기 가운데에 놓아야 p 같은 글자의 꼬리가 금테에 닿지 않는다 */
  faceHeight: 14,
  endWidth: 12,
} as const;

// ── 꾸미기 ──
/** 손님 자리 셋(seatCenterX) 사이의 한가운데. 여기 두면 손님과 말풍선에 가리지 않는다 */
export const DECOR_CENTER_XS = [240, 400] as const;
/** 천장 띠와 벽지가 만나는 높이. 샹들리에를 여기에 매단다 */
export const VALANCE_BOTTOM = 32;

// ── 손님 (위에서부터 말풍선, 손님, 카운터) ──
/** 손님은 카운터 뒤에 서서 허리 위만 보인다 */
export const PERSON_BOTTOM = COUNTER_TOP;
/** 내준 케이크가 날아가 닿는 높이. 손님 가슴 앞, 카운터 바로 위 */
export const SERVED_CAKE_BOTTOM = COUNTER_TOP;
/** 단체 손님 두 사람의 가운데 사이 거리 */
export const GROUP_STEP = 36;
/** 말풍선 크기는 그림(art/sprites/order.ts)이 정한다. 위에 케이크, 그 아래에 하트가 들어간다 */
export const BUBBLE = { top: 54, cakeBottom: 79, heartsTop: 82 } as const;
/** 단체 손님이 주문한 케이크 사이 거리. 넓은 말풍선은 보통 것보다 이만큼 넓다 */
export const BUBBLE_CAKE_STEP = 40;
/** width는 하트 그림의 너비 */
export const HEART = { width: 7, gap: 1 } as const;
/** 단체 손님의 넓은 말풍선(88px)까지 덮는다 */
const SEAT_HIT = { top: 44, width: 96, height: 94 } as const;
const SEAT_MARK_TOP = BUBBLE.top - 4;
/**
 * 튜토리얼이 손님을 두르는 테두리. 말풍선부터 손님까지 감싸고,
 * 폭은 오른쪽 아래를 짚는 손가락이 손님을 가리지 않을 만큼 넓다
 */
const SEAT_MARK = {
  top: SEAT_MARK_TOP,
  width: 80,
  height: COUNTER_TOP - SEAT_MARK_TOP,
} as const;
/**
 * 말풍선 위로 떠오르는 글자가 시작하는 높이(아래쪽 기준)와 올라가는 거리.
 * 프릴과 금색 줄을 지나 무늬 없는 천장 띠 안에서 멈춰야 읽힌다. 더 올리면 맨 윗줄 글자와 겹친다
 */
export const FLOATING_TEXT = { bottom: BUBBLE.top - 2, rise: 20 } as const;
/** 문을 열 때 뜨는 큰 말. 아직 비어 있는 손님 자리에서 샹들리에와 화분 사이에 딱 들어간다 */
export const OPENING_WORD = { centerX: GAME_WIDTH / 2, bottom: 102 } as const;

// ── 접시와 쓰레기통, 그 사이에 선 민구 ──
/** 접시는 주방 그림의 작업대(art/sprites/shop.ts의 TABLE) 위에 놓인다 */
export const PLATE_TOP = 192;
/** 케이크 바닥 테두리가 접시 윗면에 2px 걸친다 */
export const PLATE_CAKE_BOTTOM = PLATE_TOP + 2;
const PLATE_ROW = { firstCenterX: 168, gap: 96 } as const;
/** 장사 중에 뜨는 큰 말의 아래쪽. 바쁠 때 뜨니 손님 얼굴과 접시 위 케이크를 가리지 않게 그 사이에 띄운다 */
const BUSY_WORD_BOTTOM = 168;
export const RUSH_WORD = { centerX: GAME_WIDTH / 2, bottom: BUSY_WORD_BOTTOM } as const;
/** 러시아워 글자보다 길어서 화면 가운데에 두면 민구 얼굴을 덮는다. 작업대 가운데에 맞춘다 */
export const COMBO_WORD = {
  centerX: PLATE_ROW.firstCenterX + PLATE_ROW.gap,
  bottom: BUSY_WORD_BOTTOM,
} as const;
const PLATE_HIT = { top: 146, width: 64, height: 60 } as const;
/** 작업대 오른쪽 바닥. bottom은 발끝 높이이고, 아래 '토핑' 글자와 닿지 않는다 */
export const MINGU = { centerX: 480, bottom: 208 } as const;
export const TRASH: Rect = { left: 552, top: 156, width: 32, height: 33 };
/** 작아서 누르는 범위를 아래 글자까지 넓힌다. 근처에 다른 버튼이 없어서 잘못 누를 일은 적다 */
export const TRASH_HIT: Rect = { left: 544, top: 150, width: 48, height: 60 };
export const TRASH_LABEL_Y = TRASH.top + TRASH.height;

// ── 재료 스테이션 ──
export const STATION_LABEL_Y = 211;
/** 오븐과 재료 버튼이 나란히 시작하는 높이 */
const STATION_TOP = 228;
/** 크기는 오븐 그림(art/sprites/kitchen.ts)과 같다 */
const OVEN = { left: 12, width: 88, height: 84, gap: 8 } as const;
/** 오븐 바로 아래 상태 글자 한 줄 */
const OVEN_STATUS_HEIGHT = 16;
const BUTTON = { width: 100, height: 40, gap: 4 } as const;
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

// ── 그만하기·다시 시작 (오른쪽 아래, 나란히) ──
/** 재료 버튼 맨 아랫줄과 높이를 맞춘다. 폭이 좁아서 글자를 두 줄로 쓴다 */
const SIDE_BUTTON = { width: 42, gap: 4 } as const;
export const RESTART: Rect = {
  left: GAME_WIDTH - HUD_MARGIN_X - SIDE_BUTTON.width,
  top: stationRowTop(2),
  width: SIDE_BUTTON.width,
  height: BUTTON.height,
};
export const QUIT: Rect = {
  ...RESTART,
  left: RESTART.left - SIDE_BUTTON.gap - SIDE_BUTTON.width,
};
export const SIDE_BUTTON_HIT_PADDING: Padding = {
  horizontal: SIDE_BUTTON.gap / 2,
  vertical: BUTTON.gap / 2,
};

/**
 * 문 열기 전에 새미가 말하는 대화창의 위쪽 끝. 아직 손님이 없는 자리에 띄워서,
 * 새로 들어온 재료 버튼과 카운터 앞 이름표가 가려지지 않는다
 */
export const OPENING_TALK_TOP = 42;

/**
 * 튜토리얼 말풍선. 1~2일차에는 토핑이 없어서 비는 자리에 둔다.
 * 위로는 새미가 '버리기' 글자 바로 아래까지 올라오고, 아래로는 그만하기 버튼과 닿지 않는다
 */
export const TUTORIAL_BUBBLE: Rect = {
  left: TOPPING_COLUMN_X,
  top: 246,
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
  const { left, width, height, gap } = OVEN;
  return { left: left + index * (width + gap), top: STATION_TOP, width, height };
}

/** 오븐을 누르는 영역. 아래 상태 글자('눌러서 버리기')를 눌러도 되게 한 줄 넓힌다 */
export function ovenHitRect(index: number): Rect {
  const oven = ovenRect(index);
  return { ...oven, height: oven.height + OVEN_STATUS_HEIGHT };
}

export function stationButtonRect(columnLeft: number, row: number): Rect {
  return {
    left: columnLeft,
    top: stationRowTop(row),
    width: BUTTON.width,
    height: BUTTON.height,
  };
}

/** 재료 버튼 row번째 줄의 위쪽 끝. 0부터 센다 */
function stationRowTop(row: number): number {
  return STATION_TOP + row * (BUTTON.height + BUTTON.gap);
}
