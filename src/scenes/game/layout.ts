import { SCREEN_SIZES, type ScreenShape, type Size } from '../../config';
import type { PixelTextOptions } from '../../ui/PixelText';
import { topLineRight } from '../../ui/cornerButton';
import type { Padding, Rect } from '../../ui/rect';

// 하루 장사 화면 배치. 손님·말풍선·간판·접시는 카운터 위쪽 끝에서 잰 높이가 가로와 세로 화면에서 같다.
// 나머지는 LAYOUTS에 나란히 적는다.
// 오븐은 상점에서 하나 더 살 수 있으니 처음부터 두 개 들어갈 자리를 비워 둔다.

/** 화면 양 끝에 비워 두는 폭 */
const MARGIN_X = 12;

// ── 손님 (위에서부터 말풍선, 손님, 카운터) ──
/** 단체 손님 두 사람의 가운데 사이 거리 */
export const GROUP_STEP = 36;
/** 말풍선 크기는 그림(art/sprites/order.ts)이 정한다. 위에 케이크, 그 아래에 하트가 들어간다 */
const BUBBLE = { aboveCounter: 76, cakeBottom: 25, heartsTop: 28 } as const;
/** 둘을 시킨 손님의 케이크와 케이크, 케이크와 냉차 사이 거리. 넓은 말풍선은 보통 것보다 이만큼 넓다 */
export const BUBBLE_ITEM_STEP = 40;
/** width는 하트 그림의 너비 */
export const HEART = { width: 7, gap: 1 } as const;
/** 단체 손님의 넓은 말풍선(88px)까지 덮는다 */
const SEAT_HIT = { aboveCounter: 86, width: 96, height: 94 } as const;
/**
 * 튜토리얼이 손님을 두르는 테두리. 말풍선부터 손님까지 감싸고,
 * 폭은 오른쪽 아래를 짚는 손가락이 손님을 가리지 않을 만큼 넓다
 */
const SEAT_MARK = { aboveBubble: 4, width: 80 } as const;
/** 떠오르는 글자가 말풍선에서 떨어져 시작하는 거리 */
const FLOATING_TEXT_GAP = 2;
/** 떠오르는 글자가 올라가는 거리. 더 올리면 가로 화면에서 맨 윗줄 글자와 겹친다 */
export const FLOATING_TEXT_RISE = 20;
/**
 * 이웃의 말은 읽을 동안 거의 그대로 떠 있다. 번 돈은 그 위에 뜨는데, 글자 위아래의 빈 줄만큼 겹쳐야
 * 가로 화면의 맨 윗줄 글자에 닿지 않는다
 */
export const NEIGHBOR_WORDS = { rise: 2, overlapWithMoney: 6 } as const;

// ── 카운터와 작업대 ──
/** 접시는 주방 그림의 작업대(art/sprites/shop.ts) 위에 놓인다 */
const PLATE_BELOW_COUNTER = 62;
/** 접시는 세 개까지 살 수 있다. 덜 샀어도 셋이 들어갈 자리로 놓는다 */
const MIDDLE_PLATE = 1;
/** 케이크 바닥 테두리가 접시 윗면에 2px 걸친다 */
const PLATE_CAKE_SINK = 2;
/**
 * 카운터 앞에 거는 간판. 손님 발치와 접시를 누르는 영역 사이에 딱 들어간다.
 * endWidth는 양 끝 그림의 너비
 */
export const SHOP_SIGN = {
  height: 16,
  /** 아래 금테를 뺀 높이. 글자를 여기 가운데에 놓아야 p 같은 글자의 꼬리가 금테에 닿지 않는다 */
  faceHeight: 14,
  endWidth: 12,
} as const;
const PLATE_HIT = { belowCounter: SHOP_SIGN.height, width: 64, height: 60 } as const;
/** 장사 중에 뜨는 큰 말의 아래쪽. 바쁠 때 뜨니 손님 얼굴과 접시 위 케이크를 가리지 않게 그 사이에 띄운다 */
const BUSY_WORD_BELOW_COUNTER = 38;

// ── 오븐과 재료 ──
/** 크기는 오븐 그림(art/sprites/kitchen.ts)과 같다 */
const OVEN = { width: 88, height: 84, gap: 8 } as const;
/** 오븐 바로 아래 상태 글자 한 줄 */
const OVEN_STATUS_HEIGHT = 16;
/** 냉차 자리 왼쪽 끝에서 잔 가운데까지와, 버튼 그늘을 뺀 아래쪽 여백. 잔 왼쪽에 통이, 오른쪽에 막대와 글자가 온다 */
const TEA_GLASS = { fromLeft: 38, fromBottom: 6 } as const;
/** 그만하기와 다시 시작은 나란히 붙어 있다. 틈의 절반씩만 넓혀서 서로 겹치지 않는다 */
const LEAVE_BUTTON_GAP = 4;
export const LEAVE_BUTTON_HIT_PADDING: Padding = {
  horizontal: LEAVE_BUTTON_GAP / 2,
  vertical: LEAVE_BUTTON_GAP / 2,
};

export type TextPlace = Pick<PixelTextOptions, 'x' | 'y' | 'align'>;

export interface PlacedButton {
  readonly rect: Rect;
  readonly label: string;
}

/** 재료 버튼 열. 종류마다 한 열이고, 이 순서대로 왼쪽부터 놓인다 */
const INGREDIENT_COLUMNS = ['sheet', 'cream', 'topping'] as const;
export type IngredientColumn = (typeof INGREDIENT_COLUMNS)[number];

/** 그림을 놓는 자리. 가로는 가운데, 세로는 아래쪽 끝에 맞춘다 */
interface BottomCenter {
  readonly centerX: number;
  readonly bottom: number;
}

/** 같은 간격으로 늘어놓은 줄. gap은 이웃한 둘의 가운데 사이 거리 */
interface SpacedRow {
  readonly firstCenterX: number;
  readonly gap: number;
}

export interface KitchenLayout {
  readonly screen: Size;
  /** 천장 띠와 벽지가 만나는 높이 (art/sprites/shop.ts). 샹들리에를 여기에 매단다 */
  readonly valanceBottom: number;
  /** 벽 그림이 끝나고 카운터부터 시작하는 주방 그림이 이어지는 높이 (art/sprites/shop.ts) */
  readonly counterTop: number;
  readonly moneyText: TextPlace;
  readonly comboText: TextPlace;
  readonly timerText: TextPlace;
  readonly statsText: TextPlace;
  /** 화분과 샹들리에. 손님 자리 사이의 한가운데라 손님과 말풍선에 가리지 않는다 */
  readonly decorCenterXs: readonly number[];
  /** 문을 열 때 뜨는 큰 말. 아직 비어 있는 손님 자리에서 화분 위에 뜬다 */
  readonly openingWord: BottomCenter;
  readonly seatRow: SpacedRow;
  /** 이웃의 이름과 말 사이. 자리가 좁은 화면에서는 줄을 바꾼다 */
  readonly wordsSeparator: ' ' | '\n';
  readonly plateRow: SpacedRow;
  /** bottom은 발끝 높이 */
  readonly mingu: BottomCenter;
  readonly trash: Rect;
  /** 작아서 누르는 범위를 아래 글자까지 넓힌다. 근처에 다른 버튼이 없어서 잘못 누를 일은 적다 */
  readonly trashHit: Rect;
  readonly ovenTop: number;
  readonly ovenLabelY: number;
  readonly ingredients: {
    readonly left: number;
    readonly labelY: number;
    readonly top: number;
    readonly button: Pick<Rect, 'width' | 'height'>;
    readonly gap: { readonly x: number; readonly y: number };
  };
  /** 냉차 자리. 냉차를 파는 날에만 있다 */
  readonly teaCard: Rect;
  readonly quit: PlacedButton;
  readonly restart: PlacedButton;
  /**
   * 문 열기 전에 새미가 말하는 대화창의 위쪽 끝. 새미가 대화창 위로 크게 나와도 머리가 잘리지 않고,
   * 새로 들어온 재료 버튼과 오늘의 부탁 쪽지가 가려지지 않는 높이다. 문을 열기 전이라 접시, 오븐, 민구는 잠깐 가려도 된다
   */
  readonly openingTalkTop: number;
  /** 오늘의 부탁을 적은 쪽지. 부탁이 없는 1~2일차에는 뜨지 않는다 */
  readonly favorCard: {
    readonly rect: Rect;
    readonly titleText: TextPlace;
    readonly goalText: TextPlace;
    /** 부탁을 한 줄에 적을지 두 줄로 나눌지 */
    readonly goalSeparator: ' ' | '\n';
    readonly statusText: TextPlace;
  };
  /** 튜토리얼 말풍선. 토핑이 없고 재료가 두 줄까지인 1~2일차에 비는 자리에 둔다. 새미는 그 위로 올라온다 */
  readonly tutorialBubble: Rect;
}

const HUD_Y = 4;

const LAYOUTS: Readonly<Record<ScreenShape, KitchenLayout>> = {
  // 가로 화면은 왼쪽 아래에 오븐, 그 오른쪽에 재료가 나란히 있다
  wide: {
    screen: SCREEN_SIZES.wide,
    valanceBottom: 32,
    counterTop: 130,
    moneyText: { x: MARGIN_X, y: HUD_Y },
    comboText: { x: MARGIN_X, y: HUD_Y + 14 },
    timerText: { x: SCREEN_SIZES.wide.width / 2, y: HUD_Y, align: 'center' },
    statsText: { x: topLineRight(SCREEN_SIZES.wide.width), y: HUD_Y, align: 'right' },
    decorCenterXs: [240, 400],
    openingWord: { centerX: SCREEN_SIZES.wide.width / 2, bottom: 102 },
    seatRow: { firstCenterX: 160, gap: 160 },
    wordsSeparator: ' ',
    plateRow: { firstCenterX: 168, gap: 96 },
    mingu: { centerX: 480, bottom: 208 },
    trash: { left: 552, top: 156, width: 32, height: 33 },
    trashHit: { left: 544, top: 150, width: 48, height: 60 },
    ovenLabelY: 211,
    ovenTop: 228,
    ingredients: {
      left: 212,
      labelY: 211,
      top: 228,
      button: { width: 100, height: 40 },
      gap: { x: 8, y: 4 },
    },
    // 작업대 왼쪽, 간판 아래부터 오븐 글자 위까지
    teaCard: { left: MARGIN_X, top: 154, width: 104, height: 50 },
    // 재료 버튼 맨 아랫줄과 높이를 맞춘다. 폭이 좁아서 글자를 두 줄로 쓴다
    quit: { rect: { left: 540, top: 316, width: 42, height: 40 }, label: '그만\n하기' },
    restart: { rect: { left: 586, top: 316, width: 42, height: 40 }, label: '다시\n시작' },
    openingTalkTop: 146,
    // 토핑 열 오른쪽, 버리기 글자와 그만하기 버튼 사이
    favorCard: {
      rect: { left: 540, top: 228, width: 88, height: 80 },
      titleText: { x: 584, y: 234, align: 'center' },
      goalText: { x: 584, y: 252, align: 'center' },
      goalSeparator: '\n',
      statusText: { x: 584, y: 288, align: 'center' },
    },
    // 비어 있는 토핑 열. 위로는 새미가 '버리기' 글자 바로 아래까지 올라오고, 아래로는 그만하기 버튼과 닿지 않는다
    tutorialBubble: { left: 428, top: 246, width: 200, height: 66 },
  },
  // 세로 화면은 위에서부터 손님, 작업대, 오븐, 재료 차례다. 엄지가 닿기 쉬운 아래쪽에 재료를 둔다
  tall: {
    screen: SCREEN_SIZES.tall,
    valanceBottom: 40,
    counterTop: 222,
    moneyText: { x: MARGIN_X, y: HUD_Y },
    comboText: { x: MARGIN_X, y: HUD_Y + 16 },
    // 한 줄에 다 들어가지 않아 시간은 아랫줄에 둔다
    timerText: { x: topLineRight(SCREEN_SIZES.tall.width), y: HUD_Y + 16, align: 'right' },
    statsText: { x: topLineRight(SCREEN_SIZES.tall.width), y: HUD_Y, align: 'right' },
    decorCenterXs: [120, 240],
    openingWord: { centerX: SCREEN_SIZES.tall.width / 2, bottom: 190 },
    seatRow: { firstCenterX: 60, gap: 120 },
    wordsSeparator: '\n',
    plateRow: { firstCenterX: 72, gap: 108 },
    mingu: { centerX: 240, bottom: 404 },
    trash: { left: 300, top: 371, width: 32, height: 33 },
    trashHit: { left: 288, top: 356, width: 60, height: 64 },
    ovenLabelY: 303,
    ovenTop: 320,
    ingredients: {
      left: MARGIN_X,
      labelY: 422,
      top: 439,
      button: { width: 108, height: 44 },
      gap: { x: 6, y: 4 },
    },
    // 그만하기 왼쪽의 빈 서랍. 엄지로 누르고 멈추기 좋은 맨 아래다
    teaCard: { left: MARGIN_X, top: 584, width: 156, height: 50 },
    quit: { rect: { left: 176, top: 592, width: 84, height: 40 }, label: '그만하기' },
    restart: { rect: { left: 264, top: 592, width: 84, height: 40 }, label: '다시 시작' },
    openingTalkTop: 347,
    // 오븐 오른쪽, 작업대와 민구 머리 사이
    favorCard: {
      rect: { left: 200, top: 307, width: 148, height: 38 },
      titleText: { x: 206, y: 311 },
      goalText: { x: 206, y: 327 },
      goalSeparator: ' ',
      statusText: { x: 342, y: 311, align: 'right' },
    },
    // 비어 있는 재료 버튼 셋째 줄
    tutorialBubble: { left: MARGIN_X, top: 535, width: 336, height: 52 },
  },
};

export function kitchenLayoutOf(shape: ScreenShape): KitchenLayout {
  return LAYOUTS[shape];
}

// ── 손님 자리와 말풍선 ──

export function seatCenterX({ seatRow }: KitchenLayout, index: number): number {
  return seatRow.firstCenterX + index * seatRow.gap;
}

export function seatHitRect(layout: KitchenLayout, index: number): Rect {
  const { aboveCounter, width, height } = SEAT_HIT;
  const left = seatCenterX(layout, index) - width / 2;
  return { left, top: layout.counterTop - aboveCounter, width, height };
}

export function seatMarkRect(layout: KitchenLayout, index: number): Rect {
  const { aboveBubble, width } = SEAT_MARK;
  const left = seatCenterX(layout, index) - width / 2;
  const top = bubblePlace(layout).top - aboveBubble;
  return { left, top, width, height: layout.counterTop - top };
}

export function bubblePlace({ counterTop }: KitchenLayout) {
  const top = counterTop - BUBBLE.aboveCounter;
  return { top, cakeBottom: top + BUBBLE.cakeBottom, heartsTop: top + BUBBLE.heartsTop };
}

/** 말풍선 위로 떠오르는 글자가 시작하는 높이(아래쪽 기준) */
export function floatingTextBottom(layout: KitchenLayout): number {
  return bubblePlace(layout).top - FLOATING_TEXT_GAP;
}

// ── 접시 ──

export function plateCenterX({ plateRow }: KitchenLayout, index: number): number {
  return plateRow.firstCenterX + index * plateRow.gap;
}

/** 케이크 스탠드 위쪽 끝 */
export function plateTop({ counterTop }: KitchenLayout): number {
  return counterTop + PLATE_BELOW_COUNTER;
}

export function plateCakeBottom(layout: KitchenLayout): number {
  return plateTop(layout) + PLATE_CAKE_SINK;
}

/** 접시를 누르는 영역. 고른 접시 테두리도 여기에 그린다 */
export function plateHitRect(layout: KitchenLayout, index: number): Rect {
  const { belowCounter, width, height } = PLATE_HIT;
  const left = plateCenterX(layout, index) - width / 2;
  return { left, top: layout.counterTop + belowCounter, width, height };
}

// ── 장사 중에 뜨는 큰 말 ──

export function rushWordPlace({ screen, counterTop }: KitchenLayout): BottomCenter {
  return { centerX: screen.width / 2, bottom: counterTop + BUSY_WORD_BELOW_COUNTER };
}

/**
 * 러시아워 글자보다 길어서 가로 화면 가운데에 두면 민구 얼굴을 덮는다.
 * 작업대 가운데인 가운데 접시에 맞춘다
 */
export function comboWordPlace(layout: KitchenLayout): BottomCenter {
  return { ...rushWordPlace(layout), centerX: plateCenterX(layout, MIDDLE_PLATE) };
}

// ── 냉차, 오븐과 재료 버튼 ──

/** 냉차 잔이 놓이는 자리 */
export function teaGlassPlace({ teaCard }: KitchenLayout): BottomCenter {
  const { left, top, height } = teaCard;
  return { centerX: left + TEA_GLASS.fromLeft, bottom: top + height - TEA_GLASS.fromBottom };
}

export function ovenRect({ ovenTop }: KitchenLayout, index: number): Rect {
  const { width, height, gap } = OVEN;
  return { left: MARGIN_X + index * (width + gap), top: ovenTop, width, height };
}

/** 오븐을 누르는 영역. 아래 상태 글자('눌러서 버리기')를 눌러도 되게 한 줄 넓힌다 */
export function ovenHitRect(layout: KitchenLayout, index: number): Rect {
  const oven = ovenRect(layout, index);
  return { ...oven, height: oven.height + OVEN_STATUS_HEIGHT };
}

export function ingredientColumnLeft(
  { ingredients }: KitchenLayout,
  column: IngredientColumn,
): number {
  const { left, button, gap } = ingredients;
  return left + INGREDIENT_COLUMNS.indexOf(column) * (button.width + gap.x);
}

/** row번째 줄의 재료 버튼. 0부터 센다 */
export function ingredientRect(layout: KitchenLayout, column: IngredientColumn, row: number): Rect {
  const { top, button, gap } = layout.ingredients;
  const left = ingredientColumnLeft(layout, column);
  return { left, top: top + row * (button.height + gap.y), ...button };
}

/**
 * 재료 버튼을 누르는 범위는 그림보다 넓게 잡아 버튼 사이 틈까지 덮는다.
 * 휴대폰에서 손가락이 조금 빗나가도 눌리게 하려는 것. 틈의 절반씩만 넓혀서 이웃 버튼과 겹치지 않는다
 */
export function ingredientHitPadding({ ingredients }: KitchenLayout): Padding {
  return { horizontal: ingredients.gap.x / 2, vertical: ingredients.gap.y / 2 };
}
