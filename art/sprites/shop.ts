import { SCREEN_SIZES, type ScreenShape } from '../../src/config.ts';
import { PixelCanvas } from '../canvas.ts';
import { HEART_MOTIF } from '../motifs.ts';
import { flipRows, mirrorRows, outlined, type SpriteSource } from '../sprite.ts';
import { drawTiles, drawWallpaper, type WallLayout } from './shopWalls.ts';

// 가게 안. 벽과 주방은 화면 너비를 다 채우는 배경이라 테두리가 없고, 꾸미기로 사는 물건은 배경 앞에 놓인다

// ── 벽 (화면 맨 위부터 카운터까지) ──

/**
 * bottom은 카운터가 시작하는 높이. 천장 띠의 높이와 함께 src/scenes/game/layout.ts와 맞춘다.
 * 천장 띠에는 글자(돈, 시간)가 놓인다. 세로 화면은 두 줄이라 더 높다
 */
const WALLS = {
  wide: {
    valanceHeight: 32,
    wainscotTop: 104,
    bottom: 130,
    // 벽지 무늬가 진열장 성벽과 색이 같아서 겹치면 돌 사이가 메워져 보인다
    plainUntil: 100,
  },
  tall: { valanceHeight: 40, wainscotTop: 196, bottom: 222 },
} as const satisfies Record<ScreenShape, WallLayout>;

/** 가로 화면 왼쪽 끝에 바닥까지 세워 둔다 */
const CABINET = { left: 12, top: 44, bottom: WALLS.wide.bottom } as const;

/** 진열장 안의 작은 케이크들 */
const DISPLAY_CAKES = [
  ['....Q....', '..CCCCC..', '.CCCCCCC.', '.VVVVVVV.', '.VVVVVVV.', 'AAAAAAAAA'],
  ['...Q.Q...', '.ppppppp.', '.ppppppp.', '.DDDDDDD.', '.DDDDDDD.', 'AAAAAAAAA'],
  ['....u....', '..CCCCC..', '.CCCCCCC.', '.FFFFFFF.', '.FFFFFFF.', 'AAAAAAAAA'],
] as const;

/** 뾰족지붕 탑. centerX는 짝수 너비 탑의 오른쪽 가운데 칸 */
function drawTower(
  canvas: PixelCanvas,
  centerX: number,
  top: number,
  halfWidth: number,
  bottom: number,
): void {
  const roofHeight = halfWidth * 2;
  canvas.rect(centerX - 1, top, 2, 3, 'V');
  for (let row = 0; row < roofHeight; row++) {
    const half = Math.min(halfWidth + 2, 1 + Math.floor((row * (halfWidth + 2)) / roofHeight));
    canvas
      .rect(centerX - half, top + 3 + row, half * 2, 1, 'p')
      .rect(centerX + Math.ceil(half / 2), top + 3 + row, Math.floor(half / 2), 1, 'O');
  }
  const bodyTop = top + 3 + roofHeight;
  canvas
    .rect(centerX - halfWidth, bodyTop, halfWidth * 2, bottom - bodyTop, 'P')
    .rect(centerX + halfWidth - 3, bodyTop, 3, bottom - bodyTop, 'p')
    .arch(centerX - 3, bodyTop + 6, 6, 10, 'y');
}

/** 성 모양 케이크 진열장 */
function drawCastleCabinet(canvas: PixelCanvas): void {
  const { left, top, bottom } = CABINET;
  drawTower(canvas, left + 11, top, 9, bottom);
  drawTower(canvas, left + 77, top, 9, bottom);
  const bodyLeft = left + 20;
  const bodyTop = top + 22;
  // 성벽 위 울퉁불퉁한 돌
  for (let x = bodyLeft; x < bodyLeft + 48; x += 12) canvas.rect(x + 3, bodyTop - 5, 6, 5, 'P');
  canvas
    .rect(bodyLeft, bodyTop, 48, bottom - bodyTop, 'P')
    .rect(bodyLeft, bodyTop + 11, 48, 1, 'p')
    .stamp(HEART_MOTIF, bodyLeft + 20, bodyTop + 3);
  // 유리 안쪽 선반 세 칸. 케이크를 한 칸씩 밀어 놓아 줄마다 다르게 보인다
  const shelf = { left: bodyLeft + 4, width: 40, height: 14, count: 3 };
  canvas
    .rect(shelf.left - 1, bodyTop + 14, shelf.width + 2, shelf.height * shelf.count + 1, 'v')
    .rect(shelf.left, bodyTop + 15, shelf.width, shelf.height * shelf.count - 1, 'I');
  DISPLAY_CAKES.forEach((cake, row) => {
    const next = DISPLAY_CAKES[(row + 1) % DISPLAY_CAKES.length] ?? cake;
    const shelfY = bodyTop + 14 + (row + 1) * shelf.height;
    canvas
      .rect(shelf.left, shelfY, shelf.width, 1, 'v')
      .stamp(cake, shelf.left + 6, shelfY - cake.length)
      .stamp(next, shelf.left + 25, shelfY - next.length);
  });
}

/** 폭이 좁은 세로 화면에서 진열장 대신 벽에 다는 케이크 선반 */
function drawCakeShelf(canvas: PixelCanvas, centerX: number, boardY: number): void {
  const width = 60;
  const left = centerX - width / 2;
  canvas
    .rect(left, boardY, width, 2, 'C')
    .rect(left, boardY + 2, width, 1, 'v')
    .rect(left + 6, boardY + 3, 3, 3, 'v')
    .rect(left + width - 9, boardY + 3, 3, 3, 'v');
  DISPLAY_CAKES.forEach((cake, i) => {
    canvas.stamp(cake, left + 5 + i * 20, boardY - cake.length);
  });
}

const WINDOW = { width: 64, height: 54 } as const;
const CLOUD = ['...CCC....', '.CCCCCCC..', 'CCCCCCCCCC', '.CCCCCCCC.'];
const FAR_CASTLE = [
  '....O........O....',
  '...OOO......OOO...',
  '..OOOOO....OOOOO..',
  '...III..O...III...',
  '...III.OOO..III...',
  '...IIIOOOOO.III...',
  '...IIIIIIIIIIII...',
  '...IIIIIIIIIIII...',
  '...IIIIIyyIIIII...',
];
const CURTAIN = [
  'PPPpPPPpPPPp',
  'PPPpPPPpPPP.',
  'PPPpPPPpPP..',
  'PPPpPPPpPP..',
  'PPPpPPPpP...',
  'PPPpPPPp....',
  'PPPpPPP.....',
  'PPpPPP......',
  'VVVVV.......',
  'PPpPP.......',
  'PPpPPP......',
  'PPPpPPP.....',
  'PPPpPPP.....',
  'PPPpPPPp....',
];

/** 멀리 성이 보이는 아치 창 */
function drawCastleWindow(canvas: PixelCanvas, left: number, top: number): void {
  const { width, height } = WINDOW;
  canvas
    .arch(left - 5, top - 5, width + 10, height + 5, 'v')
    .arch(left - 4, top - 4, width + 8, height + 4, 'C')
    .arch(left, top, width, height, 'B')
    .stamp(CLOUD, left + 12, top + 14)
    .stamp(CLOUD, left + 40, top + 18)
    .rect(left, top + 42, width, 12, 'M')
    .rect(left, top + 48, width, 6, 'm')
    .stamp(FAR_CASTLE, left + 33, top + 33);
  // 창살과 창턱
  canvas
    .rect(left + width / 2 - 1, top, 2, height, 'C')
    .rect(left, top + 28, width, 2, 'C')
    .rect(left - 8, top + height, width + 16, 3, 'C')
    .rect(left - 8, top + height + 3, width + 16, 1, 'c');
  canvas.stamp(CURTAIN, left, top + 26).stamp(flipRows(CURTAIN), left + width - 12, top + 26);
}

/** 벽 앞의 가구. 손님과 말풍선에 가리지 않는 곳에 놓는다 */
const FURNITURE: Readonly<Record<ScreenShape, (canvas: PixelCanvas) => void>> = {
  wide: (canvas) => {
    drawCastleCabinet(canvas);
    drawCastleWindow(canvas, 548, 46);
  },
  tall: (canvas) => {
    drawCastleWindow(canvas, 148, 54);
    for (const centerX of [60, 300]) {
      drawCakeShelf(canvas, centerX, 76);
      drawCakeShelf(canvas, centerX, 102);
    }
  },
};

function shopWall(shape: ScreenShape): SpriteSource {
  const wall = WALLS[shape];
  const canvas = new PixelCanvas(SCREEN_SIZES[shape].width, wall.bottom, 'I');
  drawWallpaper(canvas, wall);
  FURNITURE[shape](canvas);
  return { name: `shop-wall-${shape}`, outline: false, rows: canvas.toRows() };
}

// ── 주방 (카운터부터 화면 맨 아래까지). 좌표는 카운터 위쪽 끝에서 잰다 ──

const COUNTER_HEIGHT = 12;
const TABLE = { top: 36, height: 46, drape: 8 } as const;
/** 접시를 올려 두는 작업대가 차지하는 폭. 접시 자리는 src/scenes/game/layout.ts의 plateRow와 맞춘다 */
const TABLE_SPANS: Readonly<
  Record<ScreenShape, { readonly left: number; readonly width: number }>
> = {
  wide: { left: 120, width: 288 },
  tall: { left: 12, width: 336 },
};

const COUNTER_LACE = ['CCCCCCCC', 'CCCCCCCC', '.CCCCCC.', '..CCCC..'];
const TABLE_LACE = ['CCCCCCCC', 'CCcCCcCC', 'cCCCCCCc', '.cCCCCc.', '..cccc..'];

function shopKitchen(shape: ScreenShape): SpriteSource {
  const screen = SCREEN_SIZES[shape];
  const kitchenHeight = screen.height - WALLS[shape].bottom;
  const canvas = new PixelCanvas(screen.width, kitchenHeight, 'I');
  drawTiles(canvas, COUNTER_HEIGHT, kitchenHeight);

  // 카운터: 크림색 상판, 분홍 앞판에 흰 레이스
  canvas
    .rect(0, 0, screen.width, 3, 'C')
    .rect(0, 3, screen.width, 1, 'c')
    .rect(0, 4, screen.width, 7, 'p')
    .rect(0, 11, screen.width, 1, 'O');
  for (let x = 0; x < screen.width; x += 8) canvas.stamp(COUNTER_LACE, x, 4);

  // 작업대: 위에서 본 크림색 상판에 분홍 식탁보가 앞으로 늘어진다
  const { left, width } = TABLE_SPANS[shape];
  const { top, height, drape } = TABLE;
  const drapeTop = top + height - drape;
  canvas
    .roundRect(left, top, width, height, 'p', 3)
    .roundRect(left + 2, top + 2, width - 4, height - drape - 2, 'C', 2)
    .rect(left + 1, drapeTop, width - 2, drape - 3, 'P');
  for (let x = left; x < left + width; x += 8) {
    canvas.rect(x + 3, drapeTop + 1, 1, drape - 5, 'p').stamp(TABLE_LACE, x, top + height - 5);
  }
  return { name: `shop-kitchen-${shape}`, outline: false, rows: canvas.toRows() };
}

export const SHOP_BACKDROPS: readonly SpriteSource[] = [
  shopWall('wide'),
  shopWall('tall'),
  shopKitchen('wide'),
  shopKitchen('tall'),
];

// ── 꾸미기 ──

/** 하트 모양으로 다듬은 나무 화분 */
const HEART_POT = outlined('heart-pot', [
  '........................',
  '....FFFFF......FFFFF....',
  '..FFFFFFFFF..FFFFFFFFF..',
  '.FFFFFFFFFFFFFFFFFFFFFf.',
  '.FFFFpFFFFFFFFFFFFFFFFf.',
  '.FFFpppFFFFFFFFpFFFFFFf.',
  '.FFFFpFFFFFFFFpppFFFFFf.',
  '.FFFFFFFFFFFFFFpFFFFFff.',
  '..FFFFFFFpFFFFFFFFFFFf..',
  '...FFFFFpppFFFFFFFFFf...',
  '....FFFFFpFFFFFFFFff....',
  '.....FFFFFFFFpFFFff.....',
  '......FFFFFFpppFff......',
  '.......fFFFFFpfff.......',
  '.........fffff..........',
  '...........Yy...........',
  '...........Yy...........',
  '......CCCCCCCCCCCc......',
  '......CCCCCCCCCCCc......',
  '.......PPPPPPPPPp.......',
  '.......PPQPQPPPPp.......',
  '.......PPQQQPPPPp.......',
  '........PPQPPPPp........',
  '........PPPPPPPp........',
  '........pppppppp........',
  '........................',
]);

/** 촛불과 하트 구슬이 달린 샹들리에. 줄 끝이 천장 띠에 닿는다 */
const CHANDELIER = outlined(
  'chandelier',
  mirrorRows([
    '........................',
    '.......................V',
    '.......................V',
    '.......................V',
    '.......................V',
    '......................VV',
    '.....................VVV',
    '....C......C.........VVV',
    '...CVC....CVC.........VV',
    '...VVV....VVV..........V',
    '....V......V..........VV',
    '...CCC....CCC........VVV',
    '...CCC....CCC........VVV',
    '...CCc....CCc.......VVVV',
    '..VVVVV..VVVVV......VVVV',
    '...VVV....VVV.......VVVV',
    '....VV....VV.......VVVVV',
    '.....VVVVVVVVVVVVVVVVVVV',
    '......vVVVVVVVVVVVVVVVVV',
    '....B...vvvvvvvvvvvvvvvv',
    '...BCB....B......B....vv',
    '...BBB...BCB....BCB....v',
    '....B....BBB....BBB...pp',
    '..........B......B...ppp',
    '.....................ppp',
    '......................pp',
    '.......................p',
    '........................',
  ]),
);

export const DECOR_SPRITES: readonly SpriteSource[] = [HEART_POT, CHANDELIER];

// ── 간판 (가게 이름 길이에 맞춰 가운데를 늘인다) ──

// 카운터에 붙은 판이고 어떤 길이로든 이어 붙여야 해서, 짙은 테두리 대신 금테를 직접 그린다
const SIGN_HEIGHT = 16;
const SIGN_LEFT_ROWS = [
  '.....vVVVVVV',
  '...vVVCCCCCC',
  '..vVCCCCCCCC',
  '.vVCCCCCCCCC',
  '.VCCCpCpCCCC',
  'vVCCpppppCCC',
  'VCCCpppppCCC',
  'VCCCCpppCCCC',
  'VCCCCCpCCCCC',
  'vVCCCCCCCCCC',
  '.VCCCCCCCCCC',
  '.vVCCCCCCCCC',
  '..vVCCCCCCCC',
  '...vVVCCCCCC',
  '.....vVVVVVV',
  '......vvvvvv',
];
const SIGN_MIDDLE_ROWS = new PixelCanvas(8, SIGN_HEIGHT, 'C')
  .rect(0, 0, 8, 1, 'V')
  .rect(0, SIGN_HEIGHT - 2, 8, 1, 'V')
  .rect(0, SIGN_HEIGHT - 1, 8, 1, 'v')
  .toRows();

export const SIGN_SPRITES: readonly SpriteSource[] = [
  { name: 'shop-sign-end', outline: false, rows: SIGN_LEFT_ROWS },
  { name: 'shop-sign-middle', outline: false, rows: SIGN_MIDDLE_ROWS },
];
