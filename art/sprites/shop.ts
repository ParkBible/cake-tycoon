import { GAME_HEIGHT, GAME_WIDTH } from '../../src/config.ts';
import { PixelCanvas } from '../canvas.ts';
import { HEART_MOTIF } from '../motifs.ts';
import { flipRows, mirrorRows, outlined, type SpriteSource } from '../sprite.ts';

// 가게 안. 벽과 주방은 화면 너비를 다 채우는 배경이라 테두리가 없고, 꾸미기로 사는 물건은 배경 앞에 놓인다

// ── 벽 (화면 맨 위부터 카운터까지) ──

const WALL_HEIGHT = 130;
/** 위쪽 글자(돈, 시간)가 읽히게 무늬 없이 비워 두는 천장 띠 */
const VALANCE_HEIGHT = 32;
const WAINSCOT_TOP = 104;

const CABINET = { left: 12, top: 44, width: 88 } as const;

const WALLPAPER_HEART = ['.P.P.', '.PPP.', '..P..'];
const WALLPAPER_CROWN = ['P.P.P', 'PPPPP', 'PPPPP'];
/** 천장 띠 아래에 늘어진 프릴 한 칸 */
const VALANCE_FRILL = mirrorRows([
  'vvvvvvvvvv',
  'PPPPPPPPPP',
  'PPPPPPPPPP',
  'pPPPPPPPPP',
  '.pPPPPPPPP',
  '..pPPPPPPP',
  '...ppPPPPP',
  '.....ppppp',
]);

/** 분홍 줄무늬 벽지에 작은 하트와 왕관, 아래에는 크림색 나무판 */
function drawWallpaper(canvas: PixelCanvas): void {
  const stripe = 20;
  const patternRows = [46, 62, 78, 94];
  for (let x = 0; x < GAME_WIDTH; x += stripe * 2) {
    canvas.rect(x, 0, stripe, WAINSCOT_TOP, 'C');
    // 진열장 성벽과 색이 같아서 겹치면 돌 사이가 메워져 보인다
    if (x + stripe < CABINET.left + CABINET.width) continue;
    patternRows.forEach((y, row) => {
      const isHeart = (x / (stripe * 2) + row) % 2 === 0;
      canvas.stamp(isHeart ? WALLPAPER_HEART : WALLPAPER_CROWN, x + stripe + 7, y);
    });
  }

  canvas.rect(0, 0, GAME_WIDTH, VALANCE_HEIGHT, 'C');
  for (let x = 0; x < GAME_WIDTH; x += stripe) canvas.stamp(VALANCE_FRILL, x, VALANCE_HEIGHT);

  const panel = 32;
  canvas
    .rect(0, WAINSCOT_TOP, GAME_WIDTH, WALL_HEIGHT - WAINSCOT_TOP, 'C')
    .rect(0, WAINSCOT_TOP, GAME_WIDTH, 1, 'P')
    .rect(0, WAINSCOT_TOP + 3, GAME_WIDTH, 1, 'c');
  for (let x = 0; x < GAME_WIDTH; x += panel) {
    canvas
      .rect(x + 4, WAINSCOT_TOP + 7, panel - 8, 16, 'c')
      .rect(x + 5, WAINSCOT_TOP + 8, panel - 10, 14, 'C');
  }
}

/** 진열장 안의 작은 케이크들 */
const DISPLAY_CAKES = [
  ['....Q....', '..CCCCC..', '.CCCCCCC.', '.VVVVVVV.', '.VVVVVVV.', 'AAAAAAAAA'],
  ['...Q.Q...', '.ppppppp.', '.ppppppp.', '.DDDDDDD.', '.DDDDDDD.', 'AAAAAAAAA'],
  ['....u....', '..CCCCC..', '.CCCCCCC.', '.FFFFFFF.', '.FFFFFFF.', 'AAAAAAAAA'],
] as const;

/** 뾰족지붕 탑. centerX는 짝수 너비 탑의 오른쪽 가운데 칸 */
function drawTower(canvas: PixelCanvas, centerX: number, top: number, halfWidth: number): void {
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
    .rect(centerX - halfWidth, bodyTop, halfWidth * 2, WALL_HEIGHT - bodyTop, 'P')
    .rect(centerX + halfWidth - 3, bodyTop, 3, WALL_HEIGHT - bodyTop, 'p')
    .arch(centerX - 3, bodyTop + 6, 6, 10, 'y');
}

/** 성 모양 케이크 진열장 */
function drawCastleCabinet(canvas: PixelCanvas): void {
  const { left, top } = CABINET;
  drawTower(canvas, left + 11, top, 9);
  drawTower(canvas, left + 77, top, 9);
  const bodyLeft = left + 20;
  const bodyTop = top + 22;
  // 성벽 위 울퉁불퉁한 돌
  for (let x = bodyLeft; x < bodyLeft + 48; x += 12) canvas.rect(x + 3, bodyTop - 5, 6, 5, 'P');
  canvas
    .rect(bodyLeft, bodyTop, 48, WALL_HEIGHT - bodyTop, 'P')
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

const WINDOW = { left: 548, top: 46, width: 64, height: 54 } as const;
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
function drawCastleWindow(canvas: PixelCanvas): void {
  const { left, top, width, height } = WINDOW;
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

function drawWall(): string[] {
  const canvas = new PixelCanvas(GAME_WIDTH, WALL_HEIGHT, 'I');
  drawWallpaper(canvas);
  drawCastleCabinet(canvas);
  drawCastleWindow(canvas);
  return canvas.toRows();
}

// ── 주방 (카운터부터 화면 맨 아래까지). 좌표는 카운터 위쪽 끝에서 잰다 ──

const KITCHEN_HEIGHT = GAME_HEIGHT - WALL_HEIGHT;
const COUNTER_HEIGHT = 12;
const TILE = 20;
/** 접시를 올려 두는 작업대. 접시 자리는 src/scenes/game/layout.ts의 PLATE_ROW와 맞춘다 */
const TABLE = { left: 120, top: 36, width: 288, height: 46, drape: 8 } as const;

const COUNTER_LACE = ['CCCCCCCC', 'CCCCCCCC', '.CCCCCC.', '..CCCC..'];
const TABLE_LACE = ['CCCCCCCC', 'CCcCCcCC', 'cCCCCCCc', '.cCCCCc.', '..cccc..'];

function drawKitchen(): string[] {
  const canvas = new PixelCanvas(GAME_WIDTH, KITCHEN_HEIGHT, 'I');
  for (let y = COUNTER_HEIGHT; y < KITCHEN_HEIGHT; y += TILE) {
    const isOddRow = ((y - COUNTER_HEIGHT) / TILE) % 2 === 1;
    for (let x = isOddRow ? TILE : 0; x < GAME_WIDTH; x += TILE * 2) {
      canvas.rect(x, y, TILE, Math.min(TILE, KITCHEN_HEIGHT - y), 'C');
    }
  }

  // 카운터: 크림색 상판, 분홍 앞판에 흰 레이스
  canvas
    .rect(0, 0, GAME_WIDTH, 3, 'C')
    .rect(0, 3, GAME_WIDTH, 1, 'c')
    .rect(0, 4, GAME_WIDTH, 7, 'p')
    .rect(0, 11, GAME_WIDTH, 1, 'O');
  for (let x = 0; x < GAME_WIDTH; x += 8) canvas.stamp(COUNTER_LACE, x, 4);

  // 작업대: 위에서 본 크림색 상판에 분홍 식탁보가 앞으로 늘어진다
  const { left, top, width, height, drape } = TABLE;
  const drapeTop = top + height - drape;
  canvas
    .roundRect(left, top, width, height, 'p', 3)
    .roundRect(left + 2, top + 2, width - 4, height - drape - 2, 'C', 2)
    .rect(left + 1, drapeTop, width - 2, drape - 3, 'P');
  for (let x = left; x < left + width; x += 8) {
    canvas.rect(x + 3, drapeTop + 1, 1, drape - 5, 'p').stamp(TABLE_LACE, x, top + height - 5);
  }
  return canvas.toRows();
}

export const SHOP_WALL: SpriteSource = { name: 'shop-wall', outline: false, rows: drawWall() };
export const SHOP_KITCHEN: SpriteSource = {
  name: 'shop-kitchen',
  outline: false,
  rows: drawKitchen(),
};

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
