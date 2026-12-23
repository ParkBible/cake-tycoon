import type Phaser from 'phaser';
import { GAME_WIDTH } from '../../config';
import type { Customer } from '../../core/customer';
import type { Cake } from '../../core/order';
import { bakeProgress, type Oven } from '../../core/oven';
import type { Plate } from '../../core/plate';
import type { CustomerKind } from '../../data/customers';
import type { CreamId, SheetId, ToppingId } from '../../data/recipes';
import { expandRect, type Rect } from '../../ui/rect';
import {
  CROWN_PIXELS,
  HEART_PIXELS,
  drawPanel,
  drawPixelPattern,
  fillRect,
  frameRect,
} from '../../ui/shapes';
import { DISABLED_ALPHA, SKIN_COLOR, UI_COLORS } from '../../ui/theme';
import {
  BODY,
  BUBBLE,
  CAKE_WIDTH,
  COUNTER,
  GROUP_STEP,
  HEAD,
  HEARTS,
  PLATE,
  WORKTABLE,
} from './layout';

// 임시 그림. 네모와 색만으로 그리고, M5에서 픽셀 아트로 바꾼다.
// 화면 어디에 놓을지는 layout.ts가, 그 안을 어떻게 그릴지는 이 파일이 정한다.

type Graphics = Phaser.GameObjects.Graphics;

export const COLORS = {
  counter: 0xb07850,
  counterEdge: 0x8a5a3a,
  worktable: 0xf6e7d8,
  bubble: 0xfbe8f0,
  heartFull: 0xe8344e,
  heartEmpty: 0xe6c3cc,
  plate: 0xffffff,
  plateEdge: 0xc9c0c4,
  selection: 0xc2456e,
  trash: 0x9aa0a8,
  trashLid: 0x7a8088,
  oven: 0xb8b8c8,
  ovenEdge: 0x8a8a9a,
  ovenWarning: 0xf08a8a,
  ovenWindow: 0x3a3040,
  progressTrack: 0x5a5060,
  progressBaking: 0xffc845,
  progressDone: 0x6ccf6c,
  progressBurnt: 0x8a2030,
  burntSheet: 0x2a1a14,
  spotlight: 0xffa800,
  handOutline: 0x5a3a48,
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

const CUSTOMER_COLORS = [0x7fb2e5, 0x9fd38a, 0xf0a860, 0xb894e0] as const;

const HEART_WIDTH = 7;

/** 머리 둘레에 붙이는 표시 */
interface Accessory {
  readonly pixels: readonly string[];
  readonly pixelSize: number;
  readonly color: number;
  /** 손님 가운데에서 그림 왼쪽까지 */
  readonly offsetX: number;
  readonly top: number;
}

const SWEAT: Accessory = {
  pixels: ['..X..', '.XXX.', 'XXXXX', 'XXXXX', '.XXX.'],
  pixelSize: 2,
  color: 0x4aa8e8,
  offsetX: HEAD.size / 2 + 3,
  top: HEAD.top,
};
/** 말풍선과 머리 사이가 좁아서 머리에 조금 걸쳐 씌운다 */
const CROWN: Accessory = {
  pixels: CROWN_PIXELS,
  pixelSize: 2,
  color: 0xffc845,
  offsetX: -7,
  top: HEAD.top - 4,
};

interface KindLook {
  readonly peopleCount: number;
  /** 옷 색. null이면 손님마다 다르다 */
  readonly color: number | null;
  readonly accessory: Accessory | null;
}

/** 종류마다 겉모습이 달라야 말풍선을 보기 전에 누구부터 챙길지 정할 수 있다 */
const KIND_LOOKS: Record<CustomerKind, KindLook> = {
  normal: { peopleCount: 1, color: null, accessory: null },
  hasty: { peopleCount: 1, color: 0xe0604a, accessory: SWEAT },
  group: { peopleCount: 2, color: null, accessory: null },
  vip: { peopleCount: 1, color: 0x4a3458, accessory: CROWN },
};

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
const SPOTLIGHT_THICKNESS = 2;
const HAND_PIXELS = {
  outline: [
    '...XX......',
    '..X..X.....',
    '..X..X.....',
    '..X..XXX...',
    '..X..X..XX.',
    'XXX..X..X.X',
    'X.X.......X',
    'X.........X',
    '.X........X',
    '..X......X.',
    '..XXXXXXXX.',
  ],
  skin: [
    '...........',
    '...XX......',
    '...XX......',
    '...XX......',
    '...XX.XX...',
    '...XX.XX.X.',
    '.X.XXXXXXX.',
    '.XXXXXXXXX.',
    '..XXXXXXXX.',
    '...XXXXXX..',
    '...........',
  ],
} as const;
/** tipX는 손가락 끝이 그림 왼쪽에서 몇 칸째인지, inset은 짚는 점이 모서리에서 안쪽으로 들어간 거리 */
const HAND = { tipX: 4, inset: 14, pixelSize: 2 } as const;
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
  const cakeCenters = spreadAround(centerX, customer.orders.length, BUBBLE.cakeStep);
  const bubbleWidth = BUBBLE.width + (customer.orders.length - 1) * BUBBLE.cakeStep;
  const bubble: Rect = { ...BUBBLE, width: bubbleWidth, left: centerX - bubbleWidth / 2 };
  fillRect(g, bubble, COLORS.bubble);
  frameRect(g, bubble, UI_COLORS.border);
  g.fillStyle(UI_COLORS.border);
  g.fillRect(
    centerX - BUBBLE_TAIL.width / 2,
    bubble.top + bubble.height,
    BUBBLE_TAIL.width,
    BUBBLE_TAIL.height,
  );
  const cakeBottom = bubble.top + bubble.height - BUBBLE_CAKE_MARGIN;
  customer.orders.forEach((cake, i) => drawCake(g, cake, cakeCenters[i] ?? centerX, cakeBottom));

  drawBodies(g, customer, centerX);

  const rowWidth = maxHearts * HEART_WIDTH + (maxHearts - 1) * HEARTS.gap;
  const rowLeft = Math.round(centerX - rowWidth / 2);
  for (let i = 0; i < maxHearts; i++) {
    const color = i < hearts ? COLORS.heartFull : COLORS.heartEmpty;
    drawHeart(g, rowLeft + i * (HEART_WIDTH + HEARTS.gap), HEARTS.top, color);
  }
}

function drawBodies(g: Graphics, { id, kind }: Customer, centerX: number): void {
  const { peopleCount, color, accessory } = KIND_LOOKS[kind];
  const people = spreadAround(centerX, peopleCount, GROUP_STEP);
  people.forEach((personX, i) => drawPerson(g, personX, color ?? customerColor(id + i)));

  if (accessory) {
    const { pixels, pixelSize, color: accessoryColor, offsetX, top } = accessory;
    drawPixelPattern(g, pixels, centerX + offsetX, top, accessoryColor, pixelSize);
  }
}

function drawPerson(g: Graphics, centerX: number, color: number): void {
  g.fillStyle(SKIN_COLOR);
  g.fillRect(centerX - HEAD.size / 2, HEAD.top, HEAD.size, HEAD.size);
  g.fillStyle(color);
  g.fillRect(centerX - BODY.width / 2, BODY.top, BODY.width, BODY.height);
}

/** 접시와 그 위 케이크. selection이 있으면 그 영역에 고른 테두리를 두른다 */
export function drawPlate(
  g: Graphics,
  plate: Plate,
  centerX: number,
  selection: Rect | null,
): void {
  if (selection) {
    drawThickFrame(g, selection, SELECTION_THICKNESS, COLORS.selection);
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

/** 오븐, 창 안의 시트, 굽기 진행 막대. isWarning이면 타기 직전이라는 뜻으로 몸통을 붉게 그린다 */
export function drawOven(g: Graphics, rect: Rect, oven: Oven, isWarning: boolean): void {
  fillRect(g, rect, isWarning ? COLORS.ovenWarning : COLORS.oven);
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

/** 재료 버튼. 왼쪽에 재료 색 칸을 그린다 */
export function drawStationButton(
  g: Graphics,
  rect: Rect,
  enabled: boolean,
  swatchColor: number,
): void {
  drawPanel(g, rect, enabled);
  const alpha = enabled ? 1 : DISABLED_ALPHA;
  const swatch: Rect = {
    left: rect.left + SWATCH.inset,
    top: rect.top + SWATCH.inset,
    width: SWATCH.size,
    height: SWATCH.size,
  };
  fillRect(g, swatch, swatchColor, alpha);
  // 생크림처럼 밝은 색도 버튼 바탕에 묻히지 않게 테두리를 두른다
  frameRect(g, swatch, UI_COLORS.border, alpha);
}

/** 튜토리얼이 짚는 곳을 두르는 테두리. 원래 테두리를 가리지 않게 바깥에 그린다 */
export function drawSpotlight(g: Graphics, rect: Rect): void {
  const outer = expandRect(rect, {
    horizontal: SPOTLIGHT_THICKNESS,
    vertical: SPOTLIGHT_THICKNESS,
  });
  drawThickFrame(g, outer, SPOTLIGHT_THICKNESS, COLORS.spotlight);
}

/** 짚는 손. 글자와 케이크를 가리지 않게 오른쪽 아래 모서리 안쪽을 짚는다. offsetY만큼 내려 그린다 */
export function drawPointingHand(g: Graphics, target: Rect, offsetY: number): void {
  const { tipX, inset, pixelSize } = HAND;
  const left = target.left + target.width - inset - tipX * pixelSize;
  const top = target.top + target.height - inset + offsetY;
  drawPixelPattern(g, HAND_PIXELS.skin, left, top, SKIN_COLOR, pixelSize);
  drawPixelPattern(g, HAND_PIXELS.outline, left, top, COLORS.handOutline, pixelSize);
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

function drawHeart(g: Graphics, left: number, top: number, color: number): void {
  drawPixelPattern(g, HEART_PIXELS, left, top, color, 1);
}

/** 가운데를 기준으로 똑같은 간격으로 늘어놓은 x 좌표들 */
function spreadAround(centerX: number, count: number, step: number): number[] {
  const firstX = centerX - ((count - 1) * step) / 2;
  return Array.from({ length: count }, (_, i) => firstX + i * step);
}

function customerColor(customerId: number): number {
  return CUSTOMER_COLORS[customerId % CUSTOMER_COLORS.length] ?? CUSTOMER_COLORS[0];
}

/** 네모 안쪽으로 thickness만큼 두꺼운 테두리를 그린다 */
function drawThickFrame(g: Graphics, rect: Rect, thickness: number, color: number): void {
  for (let i = 0; i < thickness; i++) frameRect(g, insetRect(rect, i), color);
}

function insetRect(rect: Rect, by: number): Rect {
  return {
    left: rect.left + by,
    top: rect.top + by,
    width: rect.width - by * 2,
    height: rect.height - by * 2,
  };
}
