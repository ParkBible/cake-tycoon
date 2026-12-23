import { PixelCanvas } from '../../canvas.ts';
import { HEART_MOTIF } from '../../motifs.ts';
import { flipRows, mirrorRows, type SpriteSource } from '../../sprite.ts';
import { FLOOR_TOP, STAGE_HEIGHT, STAGE_WIDTH } from './size.ts';

// 새로 문을 연 가게 앞. 평범한 회색 건물 사이에 분홍 성 하나가 서 있다

const CENTER_X = STAGE_WIDTH / 2;
const SHOP = { left: 76, top: 12, width: 168 } as const;
/** 글자가 들어갈 빈 간판. src/scenes/story/stageLayout.ts의 SIGN_BOARD와 맞춘다 */
const SIGN = { left: 88, top: 17, width: 144, height: 15 } as const;

const CLOUD = [
  '.....CCCCC.......',
  '...CCCCCCCCC.CC..',
  '.CCCCCCCCCCCCCCC.',
  'CCCCCCCCCCCCCCCCC',
  '.ccccccccccccccc.',
];
const CROWN = mirrorRows([
  '........V',
  'V......VV',
  'VV....VVV',
  'VVV..VVVV',
  'VVVVVVVVp',
  'VVVVVVVVp',
  'vvvvvvvvv',
]);

function drawNeighbour(canvas: PixelCanvas, left: number, top: number, width: number): void {
  canvas
    .rect(left, top, width, FLOOR_TOP - top, 'A')
    .rect(left, top, width, 3, 'a')
    .rect(left, FLOOR_TOP - 3, width, 3, 'a');
  for (let y = top + 9; y + 12 < FLOOR_TOP - 6; y += 18) {
    for (let x = left + 7; x + 10 < left + width - 3; x += 18) {
      canvas
        .rect(x, y, 10, 11, 'a')
        .rect(x + 1, y + 1, 8, 9, 'B')
        .rect(x + 1, y + 5, 8, 1, 'a');
    }
  }
}

/** 가게 양 끝의 뾰족지붕 탑 */
function drawTower(canvas: PixelCanvas, centerX: number): void {
  const half = 13;
  const roofBottom = 26;
  canvas.rect(centerX, 1, 1, 5, 'a').rect(centerX + 1, 1, 5, 3, 'Q');
  for (let y = 5; y < roofBottom; y++) {
    const roofHalf = Math.round(((y - 4) / (roofBottom - 4)) * (half + 3));
    canvas
      .rect(centerX - roofHalf, y, roofHalf * 2 + 1, 1, 'p')
      .rect(centerX + Math.ceil(roofHalf / 2), y, Math.floor(roofHalf / 2) + 1, 1, 'O');
  }
  canvas
    .rect(centerX - half, roofBottom, half * 2 + 1, FLOOR_TOP - roofBottom, 'P')
    .rect(centerX + half - 3, roofBottom, 4, FLOOR_TOP - roofBottom, 'p')
    .rect(centerX - half - 1, roofBottom, half * 2 + 3, 2, 'C')
    .arch(centerX - 5, roofBottom + 9, 10, 18, 'C')
    .arch(centerX - 4, roofBottom + 10, 8, 16, 'N')
    .stamp(HEART_MOTIF, centerX - 4, roofBottom + 34);
}

const AWNING = { top: 36, height: 12, stripe: 8 } as const;

function drawAwning(canvas: PixelCanvas, left: number, width: number): void {
  const { top, height, stripe } = AWNING;
  for (let x = 0; x < width; x += stripe) {
    const isPink = (x / stripe) % 2 === 0;
    canvas
      .rect(left + x, top, stripe, height - 3, isPink ? 'p' : 'C')
      .rect(left + x + 1, top + height - 3, stripe - 2, 3, isPink ? 'p' : 'C')
      .rect(left + x + 1, top + height - 1, stripe - 2, 1, isPink ? 'O' : 'c');
  }
  canvas.rect(left, top, width, 1, 'O');
}

const DISPLAY_CAKES = [
  ['....QQ....', '..CCCCCC..', '.CCCCCCCC.', '.VVVVVVVV.', '.VVVVVVVV.'],
  ['...Q..Q...', '.pppppppp.', '.pppppppp.', '.DDDDDDDD.', '.DDDDDDDD.'],
];

function drawDisplayWindow(canvas: PixelCanvas, left: number): void {
  const width = 36;
  const top = 52;
  const height = 24;
  canvas
    .rect(left - 2, top - 2, width + 4, height + 4, 'v')
    .rect(left - 1, top - 1, width + 2, height + 2, 'V')
    .rect(left, top, width, height, 'I')
    .rect(left, top + height - 4, width, 4, 'C');
  DISPLAY_CAKES.forEach((cake, i) => {
    const x = left + 5 + i * 16;
    canvas.stamp(cake, x, top + height - 9).rect(x + 1, top + height - 4, 8, 1, 'A');
  });
  canvas.rect(left + 3, top + 3, 1, 8, 'C').rect(left + 5, top + 3, 1, 4, 'C');
}

function drawDoor(canvas: PixelCanvas): void {
  const width = 30;
  const left = CENTER_X - width / 2;
  const top = 50;
  canvas
    .arch(left - 3, top - 2, width + 6, FLOOR_TOP - top + 2, 'V')
    .arch(left, top, width, FLOOR_TOP - top, 'O')
    .arch(left + 5, top + 4, width - 10, 18, 'I')
    .rect(CENTER_X - 1, top, 2, FLOOR_TOP - top, 'O')
    .rect(left + 5, top + 25, 7, 7, 'p')
    .rect(left + 18, top + 25, 7, 7, 'p')
    .rect(CENTER_X + 3, top + 21, 2, 3, 'V');
}

const FLOWER_POT = [
  '..p..Q..p..',
  '.pVpQVQpVp.',
  '..pfFQFfp..',
  '.FFFfFfFFF.',
  '..FFFFFFF..',
  '.CCCCCCCCC.',
  '.cCCCCCCCc.',
  '..PPPPPPP..',
  '..PPPPPPP..',
  '...PPPPP...',
  '...ppppp...',
];

export function drawShopFront(): SpriteSource {
  const canvas = new PixelCanvas(STAGE_WIDTH, STAGE_HEIGHT, 'B');
  canvas.stamp(CLOUD, 22, 6).stamp(flipRows(CLOUD), 272, 10);
  drawNeighbour(canvas, 0, 30, 62);
  drawNeighbour(canvas, 258, 24, 62);
  canvas
    .rect(SHOP.left, SHOP.top, SHOP.width, FLOOR_TOP - SHOP.top, 'P')
    .rect(SHOP.left, FLOOR_TOP - 5, SHOP.width, 5, 'C');
  // 간판
  canvas
    .rect(SIGN.left - 3, SIGN.top - 3, SIGN.width + 6, SIGN.height + 6, 'v')
    .rect(SIGN.left - 2, SIGN.top - 2, SIGN.width + 4, SIGN.height + 4, 'V')
    .rect(SIGN.left, SIGN.top, SIGN.width, SIGN.height, 'C')
    .stamp(CROWN, CENTER_X - 9, SIGN.top - 10);
  drawAwning(canvas, SHOP.left + 4, SHOP.width - 8);
  drawDisplayWindow(canvas, 92);
  drawDisplayWindow(canvas, 192);
  drawDoor(canvas);
  drawTower(canvas, SHOP.left - 8);
  drawTower(canvas, SHOP.left + SHOP.width + 8);
  // 보도블록
  canvas
    .rect(0, FLOOR_TOP, STAGE_WIDTH, STAGE_HEIGHT - FLOOR_TOP, 'c')
    .rect(0, FLOOR_TOP, STAGE_WIDTH, 2, 'A');
  for (const [row, y] of [94, 106, 122].entries()) {
    canvas.rect(0, y, STAGE_WIDTH, 1, 'A');
    for (let x = (row % 2) * 20 + 8; x < STAGE_WIDTH; x += 40) canvas.rect(x, y - 8, 1, 8, 'A');
  }
  canvas.stamp(FLOWER_POT, 128, 78).stamp(FLOWER_POT, 181, 78);
  return { name: 'stage-shop-front', outline: false, rows: canvas.toRows() };
}
