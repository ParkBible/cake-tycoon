import type Phaser from 'phaser';
import { GAME_WIDTH } from '../../config';
import type { Customer } from '../../core/customer';
import type { Cake } from '../../core/order';
import { bakeProgress, type Oven } from '../../core/oven';
import type { Plate } from '../../core/plate';
import type { CreamId, SheetId, ToppingId } from '../../data/recipes';
import type { Rect } from '../../ui/rect';
import { BODY, BUBBLE, CAKE_WIDTH, COUNTER, HEAD, HEARTS, PLATE, WORKTABLE } from './layout';

// 임시 그림. 네모와 색만으로 그리고, M5에서 픽셀 아트로 바꾼다.
// 화면 어디에 놓을지는 layout.ts가, 그 안을 어떻게 그릴지는 이 파일이 정한다.

type Graphics = Phaser.GameObjects.Graphics;

export const COLORS = {
  background: 0xffe6ee,
  counter: 0xb07850,
  counterEdge: 0x8a5a3a,
  worktable: 0xf6e7d8,
  bubble: 0xfbe8f0,
  border: 0xd9a0b4,
  head: 0xf5d0b0,
  heartFull: 0xe8344e,
  heartEmpty: 0xe6c3cc,
  plate: 0xffffff,
  plateEdge: 0xc9c0c4,
  selection: 0xc2456e,
  trash: 0x9aa0a8,
  trashLid: 0x7a8088,
  oven: 0xb8b8c8,
  ovenEdge: 0x8a8a9a,
  ovenWindow: 0x3a3040,
  progressTrack: 0x5a5060,
  progressBaking: 0xffc845,
  progressDone: 0x6ccf6c,
  progressBurnt: 0x8a2030,
  burntSheet: 0x2a1a14,
  starFull: 0xffc845,
  starEmpty: 0xe6c3cc,
  button: 0xfff8fb,
} as const;

export const TEXT_COLORS = {
  normal: '#5a3a48',
  money: '#c2456e',
  earned: '#c07800',
  angry: '#d0304a',
} as const;

export const SHEET_COLORS: Record<SheetId, number> = {
  vanilla: 0xf2c45a,
  choco: 0x6b3e26,
  matcha: 0x8fbf5a,
};

export const CREAM_COLORS: Record<CreamId, number> = {
  fresh: 0xffffff,
  choco: 0xa8683c,
  strawberry: 0xff9fbe,
};

export const TOPPING_COLORS: Record<ToppingId, number> = {
  strawberry: 0xff3355,
  cherry: 0x8b0a2a,
  blueberry: 0x3d55c8,
};

/** 누를 수 없는 버튼과 쓰레기통을 흐리게 그리는 정도 */
export const DISABLED_ALPHA = 0.4;

const CUSTOMER_COLORS = [0x7fb2e5, 0x9fd38a, 0xf0a860, 0xb894e0] as const;

const HEART_PIXELS = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
const HEART_WIDTH = 7;

const STAR_PIXELS = [
  '.....X.....',
  '....XXX....',
  '....XXX....',
  'XXXXXXXXXXX',
  '.XXXXXXXXX.',
  '..XXXXXXX..',
  '..XXXXXXX..',
  '.XXXX.XXXX.',
  '.XXX...XXX.',
  'XX.......XX',
];
/** 정산 화면 별은 원본을 3배로 키워 그린다 */
const STAR_SCALE = 3;
/** 정산 화면 별 하나의 너비 */
export const STAR_SIZE = 11 * STAR_SCALE;

// ── 그림 안쪽 치수 ──
const BUBBLE_TAIL = { width: 4, height: 3 } as const;
/** 말풍선 아래 테두리에서 주문 케이크 바닥까지 */
const BUBBLE_CAKE_MARGIN = 6;
/** 고른 접시 테두리 두께 */
const SELECTION_THICKNESS = 2;
const TRASH_PARTS = {
  lidTop: 2,
  lidHeight: 4,
  bodyTop: 6,
  bodyInset: 2,
  handleWidth: 8,
  handleHeight: 2,
} as const;
const OVEN_WINDOW = { inset: 12, top: 8, height: 30 } as const;
/** 오븐 창 안에 보이는 시트 */
const OVEN_SHEET = { inset: 16, top: 14, height: 12 } as const;
const PROGRESS_BAR = { inset: 8, top: 46, height: 6 } as const;
const SWATCH = { inset: 6, size: 16 } as const;
/** 케이크 층 두께. 케이크 너비를 16칸으로 나눈 단위 */
const CAKE_LAYERS = { sheet: 6, cream: 2, topping: 2, toppingColumns: [3, 7, 11] } as const;

export function drawBackdrop(g: Graphics): void {
  g.fillStyle(COLORS.worktable);
  g.fillRect(0, WORKTABLE.top, GAME_WIDTH, WORKTABLE.height);
  g.fillStyle(COLORS.counter);
  g.fillRect(0, COUNTER.top, GAME_WIDTH, COUNTER.height);
  g.fillStyle(COLORS.counterEdge);
  g.fillRect(0, COUNTER.top + COUNTER.height - 2, GAME_WIDTH, 2);
}

/** 주문 말풍선, 손님, 인내심 하트 */
export function drawCustomer(
  g: Graphics,
  customer: Customer,
  centerX: number,
  hearts: number,
  maxHearts: number,
): void {
  const bubble: Rect = { ...BUBBLE, left: centerX - BUBBLE.width / 2 };
  fillRect(g, bubble, COLORS.bubble);
  frameRect(g, bubble, COLORS.border);
  g.fillStyle(COLORS.border);
  g.fillRect(
    centerX - BUBBLE_TAIL.width / 2,
    bubble.top + bubble.height,
    BUBBLE_TAIL.width,
    BUBBLE_TAIL.height,
  );
  drawCake(g, customer.order, centerX, bubble.top + bubble.height - BUBBLE_CAKE_MARGIN);

  g.fillStyle(COLORS.head);
  g.fillRect(centerX - HEAD.size / 2, HEAD.top, HEAD.size, HEAD.size);
  g.fillStyle(customerColor(customer.id));
  g.fillRect(centerX - BODY.width / 2, BODY.top, BODY.width, BODY.height);

  const rowWidth = maxHearts * HEART_WIDTH + (maxHearts - 1) * HEARTS.gap;
  const rowLeft = Math.round(centerX - rowWidth / 2);
  for (let i = 0; i < maxHearts; i++) {
    const color = i < hearts ? COLORS.heartFull : COLORS.heartEmpty;
    drawHeart(g, rowLeft + i * (HEART_WIDTH + HEARTS.gap), HEARTS.top, color);
  }
}

/** 접시와 그 위 케이크. selection이 있으면 그 영역에 고른 테두리를 두른다 */
export function drawPlate(
  g: Graphics,
  plate: Plate,
  centerX: number,
  selection: Rect | null,
): void {
  if (selection) {
    for (let i = 0; i < SELECTION_THICKNESS; i++) {
      frameRect(g, insetRect(selection, i), COLORS.selection);
    }
  }

  const left = centerX - PLATE.width / 2;
  g.fillStyle(COLORS.plate);
  g.fillRect(left, PLATE.top, PLATE.width, PLATE.height);
  g.fillStyle(COLORS.plateEdge);
  g.fillRect(left, PLATE.top + PLATE.height - 1, PLATE.width, 1);

  if (plate) drawCake(g, plate, centerX, PLATE.top);
}

export function drawTrash(g: Graphics, rect: Rect, active: boolean): void {
  const alpha = active ? 1 : DISABLED_ALPHA;
  g.fillStyle(COLORS.trash, alpha);
  g.fillRect(
    rect.left + TRASH_PARTS.bodyInset,
    rect.top + TRASH_PARTS.bodyTop,
    rect.width - TRASH_PARTS.bodyInset * 2,
    rect.height - TRASH_PARTS.bodyTop,
  );
  g.fillStyle(COLORS.trashLid, alpha);
  g.fillRect(rect.left, rect.top + TRASH_PARTS.lidTop, rect.width, TRASH_PARTS.lidHeight);
  g.fillRect(
    rect.left + (rect.width - TRASH_PARTS.handleWidth) / 2,
    rect.top,
    TRASH_PARTS.handleWidth,
    TRASH_PARTS.handleHeight,
  );
}

/** 오븐, 창 안의 시트, 굽기 진행 막대 */
export function drawOven(g: Graphics, rect: Rect, oven: Oven): void {
  fillRect(g, rect, COLORS.oven);
  frameRect(g, rect, COLORS.ovenEdge);

  const ovenWindow: Rect = {
    left: rect.left + OVEN_WINDOW.inset,
    top: rect.top + OVEN_WINDOW.top,
    width: rect.width - OVEN_WINDOW.inset * 2,
    height: OVEN_WINDOW.height,
  };
  fillRect(g, ovenWindow, COLORS.ovenWindow);
  if (oven.status !== 'empty') {
    g.fillStyle(oven.status === 'burnt' ? COLORS.burntSheet : SHEET_COLORS[oven.sheet]);
    g.fillRect(
      ovenWindow.left + OVEN_SHEET.inset,
      ovenWindow.top + OVEN_SHEET.top,
      ovenWindow.width - OVEN_SHEET.inset * 2,
      OVEN_SHEET.height,
    );
  }

  const bar: Rect = {
    left: rect.left + PROGRESS_BAR.inset,
    top: rect.top + PROGRESS_BAR.top,
    width: rect.width - PROGRESS_BAR.inset * 2,
    height: PROGRESS_BAR.height,
  };
  fillRect(g, bar, COLORS.progressTrack);
  const fillColor = {
    empty: COLORS.progressBaking,
    baking: COLORS.progressBaking,
    done: COLORS.progressDone,
    burnt: COLORS.progressBurnt,
  }[oven.status];
  fillRect(g, { ...bar, width: Math.round(bar.width * bakeProgress(oven)) }, fillColor);
}

/** 버튼 바탕과 테두리. swatchColor가 있으면 왼쪽에 재료 색 칸을 그린다 */
export function drawButton(
  g: Graphics,
  rect: Rect,
  enabled: boolean,
  swatchColor: number | null,
): void {
  const alpha = enabled ? 1 : DISABLED_ALPHA;
  fillRect(g, rect, COLORS.button, alpha);
  frameRect(g, rect, COLORS.border, alpha);
  if (swatchColor === null) return;

  const swatch: Rect = {
    left: rect.left + SWATCH.inset,
    top: rect.top + SWATCH.inset,
    width: SWATCH.size,
    height: SWATCH.size,
  };
  fillRect(g, swatch, swatchColor, alpha);
  // 생크림처럼 밝은 색도 버튼 바탕에 묻히지 않게 테두리를 두른다
  frameRect(g, swatch, COLORS.border, alpha);
}

/** 케이크를 층별로 쌓아 그린다. 크기가 CAKE_WIDTH(16의 배수)라 픽셀이 딱 떨어진다 */
function drawCake(g: Graphics, cake: Cake, centerX: number, bottomY: number): void {
  const unit = CAKE_WIDTH / 16;
  const left = centerX - CAKE_WIDTH / 2;
  const creamBottom = bottomY - CAKE_LAYERS.sheet * unit;
  const toppingBottom = creamBottom - CAKE_LAYERS.cream * unit;

  g.fillStyle(SHEET_COLORS[cake.sheet]);
  g.fillRect(left, creamBottom, CAKE_WIDTH, CAKE_LAYERS.sheet * unit);

  if (cake.cream !== null) {
    g.fillStyle(CREAM_COLORS[cake.cream]);
    g.fillRect(left, toppingBottom, CAKE_WIDTH, CAKE_LAYERS.cream * unit);
  }

  if (cake.topping !== null) {
    const size = CAKE_LAYERS.topping * unit;
    g.fillStyle(TOPPING_COLORS[cake.topping]);
    for (const column of CAKE_LAYERS.toppingColumns) {
      g.fillRect(left + column * unit, toppingBottom - size, size, size);
    }
  }
}

/** 정산 화면의 별. 받은 별은 채워서, 못 받은 별은 흐리게 */
export function drawStar(g: Graphics, left: number, top: number, earned: boolean): void {
  const color = earned ? COLORS.starFull : COLORS.starEmpty;
  drawPixelPattern(g, STAR_PIXELS, left, top, color, STAR_SCALE);
}

function drawHeart(g: Graphics, left: number, top: number, color: number): void {
  drawPixelPattern(g, HEART_PIXELS, left, top, color, 1);
}

/** 'X'로 적은 픽셀 그림을 scale 배로 그린다 */
function drawPixelPattern(
  g: Graphics,
  pattern: readonly string[],
  left: number,
  top: number,
  color: number,
  scale: number,
): void {
  g.fillStyle(color);
  pattern.forEach((row, y) => {
    [...row].forEach((pixel, x) => {
      if (pixel === 'X') g.fillRect(left + x * scale, top + y * scale, scale, scale);
    });
  });
}

function customerColor(customerId: number): number {
  return CUSTOMER_COLORS[customerId % CUSTOMER_COLORS.length] ?? CUSTOMER_COLORS[0];
}

function fillRect(g: Graphics, rect: Rect, color: number, alpha = 1): void {
  g.fillStyle(color, alpha);
  g.fillRect(rect.left, rect.top, rect.width, rect.height);
}

/** 1px 테두리를 안쪽으로 그린다. strokeRect는 반 픽셀에 걸려서 흐려지기 쉽다 */
function frameRect(g: Graphics, rect: Rect, color: number, alpha = 1): void {
  const { left, top, width, height } = rect;
  g.fillStyle(color, alpha);
  g.fillRect(left, top, width, 1);
  g.fillRect(left, top + height - 1, width, 1);
  g.fillRect(left, top + 1, 1, height - 2);
  g.fillRect(left + width - 1, top + 1, 1, height - 2);
}

function insetRect(rect: Rect, by: number): Rect {
  return {
    left: rect.left + by,
    top: rect.top + by,
    width: rect.width - by * 2,
    height: rect.height - by * 2,
  };
}
