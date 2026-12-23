import { SCREEN_SIZES, type ScreenShape } from '../../src/config.ts';
import type { Rect } from '../../src/ui/rect.ts';
import { box } from '../mask.ts';
import { Painter } from '../painter.ts';
import { tone } from '../ramps.ts';
import { castShadow, raised, sunken } from '../scenery.ts';
import type { SpriteSource } from '../sprite.ts';
import {
  drawCakeShelf,
  drawCastleCabinet,
  drawCastleWindow,
  drawCupboardDoor,
} from './shopFurniture.ts';
import { drawTiles, drawWallpaper, type WallLayout } from './shopWalls.ts';

// 가게 안. 벽과 주방은 화면 너비를 다 채우는 배경이라 테두리가 없고, 꾸미기로 사는 물건은 배경 앞에 놓인다

// ── 벽 (화면 맨 위부터 카운터까지) ──

/**
 * bottom은 카운터가 시작하는 높이. 천장 띠의 높이와 함께 src/scenes/game/layout.ts와 맞춘다.
 * 천장 띠에는 글자(돈, 시간)가 놓인다. 세로 화면은 두 줄이라 더 높다
 */
const WALLS = {
  wide: { valanceHeight: 32, wainscotTop: 104, bottom: 130 },
  tall: { valanceHeight: 40, wainscotTop: 196, bottom: 222 },
} as const satisfies Record<ScreenShape, WallLayout>;

/** 벽 앞의 가구. 손님과 말풍선에 가리지 않는 곳에 놓는다 */
const FURNITURE: Readonly<Record<ScreenShape, (p: Painter) => void>> = {
  wide: (p) => {
    drawCastleCabinet(p, 12, 45, WALLS.wide.bottom);
    drawCastleWindow(p, 548, 48);
  },
  tall: (p) => {
    drawCastleWindow(p, 148, 60);
    for (const centerX of [60, 300]) {
      drawCakeShelf(p, centerX, 78);
      drawCakeShelf(p, centerX, 108);
    }
  },
};

function shopWall(shape: ScreenShape): SpriteSource {
  const wall = WALLS[shape];
  const p = new Painter(SCREEN_SIZES[shape].width, wall.bottom);
  drawWallpaper(p, wall);
  FURNITURE[shape](p);
  return p.toSprite(`shop-wall-${shape}`);
}

// ── 주방 (카운터부터 화면 맨 아래까지). 좌표는 카운터 위쪽 끝에서 잰다 ──

const COUNTER_HEIGHT = 12;
/** 접시 바닥이 앞으로 늘어진 단에 걸리지 않게 식탁보를 접시보다 앞까지 덮는다 */
const TABLE = { top: 36, height: 46, clothHeight: 40 } as const;

interface KitchenPlan {
  /** 접시를 올려 두는 작업대. 접시 자리는 src/scenes/game/layout.ts의 plateRow와 맞춘다 */
  readonly table: { readonly left: number; readonly width: number };
  /** 맨 앞의 붙박이장이 시작하는 높이. 재료 버튼과 그 위의 이름이 이 앞에 놓인다 */
  readonly cupboardTop: number;
  /**
   * 재료 버튼 뒤의 서랍장. 버튼 하나마다 서랍 하나라, 아직 안 파는 재료의 자리에는 서랍이 보인다.
   * src/scenes/game/layout.ts의 ingredients와 맞춘다
   */
  readonly drawers: {
    readonly lefts: readonly number[];
    readonly top: number;
    readonly width: number;
    readonly height: number;
    readonly gap: number;
  };
  readonly doors: readonly Rect[];
  /** 오븐 아래 상태 글자가 놓이는 이름표 */
  readonly labels: readonly Rect[];
}

const DRAWER_ROWS = 3;

const PLANS: Readonly<Record<ScreenShape, KitchenPlan>> = {
  wide: {
    table: { left: 120, width: 288 },
    cupboardTop: 78,
    drawers: { lefts: [212, 320, 428], top: 98, width: 100, height: 40, gap: 4 },
    // 두 번째 오븐은 상점에서 사야 놓인다. 그 전에는 자리에 찬장 문이 보인다
    doors: [
      { left: 12, top: 98, width: 88, height: 84 },
      { left: 108, top: 98, width: 88, height: 84 },
      { left: 12, top: 203, width: 88, height: 24 },
      { left: 108, top: 203, width: 88, height: 24 },
      { left: 540, top: 98, width: 88, height: 80 },
      { left: 540, top: 186, width: 42, height: 40 },
      { left: 586, top: 186, width: 42, height: 40 },
    ],
    labels: [
      { left: 10, top: 184, width: 92, height: 16 },
      { left: 106, top: 184, width: 92, height: 16 },
    ],
  },
  tall: {
    table: { left: 12, width: 336 },
    cupboardTop: 196,
    drawers: { lefts: [12, 126, 240], top: 217, width: 108, height: 44, gap: 4 },
    doors: [
      { left: 12, top: 370, width: 156, height: 40 },
      { left: 176, top: 370, width: 84, height: 40 },
      { left: 264, top: 370, width: 84, height: 40 },
    ],
    labels: [],
  },
};

function drawCounter(p: Painter): void {
  const { width } = p;
  castShadow(p, { left: 0, top: COUNTER_HEIGHT, width, height: 4 });
  // 대리석 상판
  p.rect(0, 0, width, 3, tone('cream', 4));
  for (let x = 9; x < width; x += 37) p.rect(x, 1, 5, 1, tone('cream', 2));
  p.rect(0, 3, width, 1, tone('gold', 2))
    .rect(0, 4, width, 1, tone('rose', 1))
    .rect(0, 5, width, COUNTER_HEIGHT - 6, tone('rose', 2))
    .rect(0, COUNTER_HEIGHT - 1, width, 1, tone('rose', 0));
  for (let x = 0; x < width; x += 8) {
    p.rect(x, 4, 8, 2, tone('cream', 4))
      .rect(x + 1, 6, 6, 1, tone('cream', 4))
      .rect(x + 2, 7, 4, 1, tone('cream', 2))
      .rect(x + 3, 5, 2, 1, tone('rose', 3));
  }
}

const CHECK = 8;

/** 체크무늬 식탁보를 깐 나무 작업대 */
function drawTable(p: Painter, { left, width }: KitchenPlan['table']): void {
  const { top, height, clothHeight } = TABLE;
  const bottom = top + height;
  const clothBottom = top + clothHeight;
  castShadow(p, {
    left: left + 3,
    top: clothBottom,
    width: width + 1,
    height: bottom - clothBottom + 2,
  });
  for (const x of [left + 5, left + width - 11]) {
    raised(p, { left: x, top: clothBottom, width: 6, height: bottom - clothBottom }, 'caramel', 2);
  }
  raised(p, { left: left + 2, top: clothBottom - 2, width: width - 4, height: 6 }, 'caramel', 2);

  const cloth = box(left, top, width, clothHeight, 3);
  p.fill(cloth, tone('cream', 4));
  for (let y = top; y < clothBottom; y++) {
    for (let x = left; x < left + width; x++) {
      if (!cloth.has(x, y)) continue;
      const isStripe = Math.floor((x - left) / CHECK) % 2 === 1;
      const isBand = Math.floor((y - top) / CHECK) % 2 === 1;
      if (isStripe && isBand) p.set(x, y, tone('rose', 4));
      else if (isStripe || isBand) p.set(x, y, tone('cream', 3));
    }
  }
  p.rect(left + 3, top - 1, width - 6, 1, tone('rose', 1))
    .rect(left + 1, top, width - 2, 1, tone('rose', 2))
    .rect(left, top + 1, 1, clothHeight, tone('rose', 1))
    .rect(left + 1, top + 1, 1, clothHeight, tone('rose', 3))
    .rect(left + width - 1, top + 1, 1, clothHeight, tone('rose', 1))
    .rect(left + width - 2, top + 1, 1, clothHeight, tone('rose', 2));

  // 앞으로 늘어진 분홍 단과 레이스
  p.rect(left, clothBottom - 3, width, 1, tone('rose', 3)).rect(
    left,
    clothBottom - 2,
    width,
    4,
    tone('rose', 2),
  );
  for (let x = left; x < left + width; x += 8) {
    p.rect(x, clothBottom + 1, 8, 2, tone('cream', 4))
      .rect(x + 1, clothBottom + 3, 6, 1, tone('cream', 4))
      .rect(x + 2, clothBottom + 4, 4, 1, tone('cream', 2))
      .rect(x + 3, clothBottom + 1, 2, 1, tone('rose', 3));
  }
}

/** 화면 맨 앞을 가로지르는 세이지색 붙박이장 */
function drawCupboard(p: Painter, { cupboardTop, drawers, doors, labels }: KitchenPlan): void {
  const { width, height } = p;
  p.rect(0, cupboardTop, width, height - cupboardTop, tone('sage', 3))
    .rect(0, cupboardTop, width, 1, tone('caramel', 4))
    .rect(0, cupboardTop + 1, width, 1, tone('caramel', 3))
    .rect(0, cupboardTop + 2, width, 1, tone('caramel', 1));
  const { lefts, top, width: drawerWidth, height: drawerHeight, gap } = drawers;
  for (const left of lefts) {
    const frameHeight = DRAWER_ROWS * (drawerHeight + gap) - gap;
    const frame = { left: left - 3, top: top - 3, width: drawerWidth + 6, height: frameHeight + 6 };
    sunken(p, frame, 'sage', 2);
    for (let row = 0; row < DRAWER_ROWS; row++) {
      const y = top + row * (drawerHeight + gap);
      drawCupboardDoor(p, { left, top: y, width: drawerWidth, height: drawerHeight });
    }
  }
  for (const door of doors) drawCupboardDoor(p, door);
  for (const label of labels) raised(p, label, 'cream');
  p.rect(0, height - 1, width, 1, tone('sage', 1));
}

function shopKitchen(shape: ScreenShape): SpriteSource {
  const screen = SCREEN_SIZES[shape];
  const p = new Painter(screen.width, screen.height - WALLS[shape].bottom);
  const plan = PLANS[shape];
  drawTiles(p, COUNTER_HEIGHT, plan.cupboardTop);
  drawCounter(p);
  drawTable(p, plan.table);
  drawCupboard(p, plan);
  return p.toSprite(`shop-kitchen-${shape}`);
}

export const SHOP_BACKDROPS: readonly SpriteSource[] = [
  shopWall('wide'),
  shopWall('tall'),
  shopKitchen('wide'),
  shopKitchen('tall'),
];
