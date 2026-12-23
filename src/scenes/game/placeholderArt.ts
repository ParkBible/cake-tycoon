import type Phaser from 'phaser';
import { GAME_WIDTH } from '../../config';
import type { Customer } from '../../core/customer';
import type { CustomerKind } from '../../data/customers';
import { expandRect, spreadAround, type Rect } from '../../ui/rect';
import {
  CROWN_PIXELS,
  HEART_PIXELS,
  drawPixelPattern,
  drawThickFrame,
  fillRect,
  frameRect,
} from '../../ui/shapes';
import { SKIN_COLOR, UI_COLORS } from '../../ui/theme';
import { BODY, BUBBLE, COUNTER, GROUP_STEP, HEAD, HEARTS, WORKTABLE } from './layout';

// 아직 진짜 그림이 없는 손님·카운터의 임시 그림. 네모와 색만으로 그리고, M5에서 픽셀 아트로 바꾼다.
// 화면 어디에 놓을지는 layout.ts가, 그 안을 어떻게 그릴지는 이 파일이 정한다.

type Graphics = Phaser.GameObjects.Graphics;

const COLORS = {
  counter: 0xb07850,
  counterEdge: 0x8a5a3a,
  worktable: 0xf6e7d8,
  bubble: 0xfbe8f0,
  heartFull: 0xe8344e,
  heartEmpty: 0xe6c3cc,
  spotlight: 0xffa800,
  handOutline: 0x5a3a48,
} as const;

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

export function drawBackdrop(g: Graphics): void {
  g.fillStyle(COLORS.worktable);
  g.fillRect(0, WORKTABLE.top, GAME_WIDTH, WORKTABLE.height);
  g.fillStyle(COLORS.counter);
  g.fillRect(0, COUNTER.top, GAME_WIDTH, COUNTER.height);
  g.fillStyle(COLORS.counterEdge);
  g.fillRect(0, COUNTER.top + COUNTER.height - 2, GAME_WIDTH, 2);
}

/** 빈 말풍선, 손님, 인내심 하트. 말풍선 속 케이크는 SeatView가 얹는다 */
export function drawCustomer(
  g: Graphics,
  customer: Customer,
  centerX: number,
  hearts: number,
  maxHearts: number,
): void {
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

function drawHeart(g: Graphics, left: number, top: number, color: number): void {
  drawPixelPattern(g, HEART_PIXELS, left, top, color, 1);
}

function customerColor(customerId: number): number {
  return CUSTOMER_COLORS[customerId % CUSTOMER_COLORS.length] ?? CUSTOMER_COLORS[0];
}
