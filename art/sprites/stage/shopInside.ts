import type { Rect } from '../../../src/ui/rect.ts';
import type { PixelCanvas } from '../../canvas.ts';
import { CASTLE_DRAWING, GOLD_CROWN, HEART_MOTIF, SMALL_CLOUD } from '../../motifs.ts';
import { flipRows, mirrorRows, recolor, type SpriteSource } from '../../sprite.ts';
import { drawRain } from './rain.ts';
import { FLOOR_TOP, STAGE_BOTTOM, STAGE_TOP, STAGE_WIDTH, createStageCanvas } from './size.ts';

// 가게 안쪽 창가 자리와 문. 낮, 비 오는 밤, 따뜻한 밤은 창밖과 불빛만 다르다

const VALANCE_HEIGHT = 8;
const WAINSCOT_TOP = 62;
const CENTER_X = STAGE_WIDTH / 2;

const HEART = ['.P.P.', 'PPPPP', 'PPPPP', '.PPP.', '..P..'];
const FRILL = mirrorRows(['vvvvvvvv', 'PPPPPPPP', 'pPPPPPPP', '.pPPPPPP', '...ppppp']);

const STRIPE_WIDTH = 16;

/** 줄무늬 벽지와 그 위쪽에 두른 프릴 띠 */
function drawWallpaper(canvas: PixelCanvas, top: number, height: number, bandHeight: number): void {
  for (let x = 0; x < STAGE_WIDTH; x += STRIPE_WIDTH * 2) {
    canvas.rect(x, top, STRIPE_WIDTH, height, 'C');
  }
  canvas.rect(0, top, STAGE_WIDTH, bandHeight, 'C');
  for (let x = 0; x < STAGE_WIDTH; x += STRIPE_WIDTH) canvas.stamp(FRILL, x, top + bandHeight);
}

/** 금색 테를 두른 아치 창틀과 창밖 하늘 */
function drawArchWindow(
  canvas: PixelCanvas,
  { left, top, width, height }: Rect,
  sky: string,
): void {
  canvas
    .arch(left - 4, top - 4, width + 8, height + 4, 'v')
    .arch(left - 3, top - 3, width + 6, height + 3, 'C')
    .arch(left, top, width, height, sky);
}

function drawWall(canvas: PixelCanvas): void {
  drawWallpaper(canvas, 0, WAINSCOT_TOP, VALANCE_HEIGHT);
  for (let x = STRIPE_WIDTH; x < STAGE_WIDTH; x += STRIPE_WIDTH * 2) {
    for (const y of [22, 40]) canvas.stamp(HEART, x + 5, y);
  }
  canvas
    .rect(0, WAINSCOT_TOP, STAGE_WIDTH, FLOOR_TOP - WAINSCOT_TOP, 'C')
    .rect(0, WAINSCOT_TOP, STAGE_WIDTH, 1, 'P');
  for (let x = 0; x < STAGE_WIDTH; x += 32) {
    canvas.rect(x + 4, WAINSCOT_TOP + 4, 24, 14, 'c').rect(x + 5, WAINSCOT_TOP + 5, 22, 12, 'C');
  }
  canvas.rect(0, FLOOR_TOP - 2, STAGE_WIDTH, 2, 'c');
}

const UPSTAIRS_WINDOW = { top: -78, width: 30, height: 46 } as const;
const RAILING = { top: -24, postGap: 10 } as const;

/** 천장 띠 위에 보이는 2층 복도. 성처럼 난간이 둘러 있다. 세로 화면에서만 보인다 */
function drawUpstairs(canvas: PixelCanvas, sky: string): void {
  drawWallpaper(canvas, STAGE_TOP, -STAGE_TOP, 5);

  const { top, width, height } = UPSTAIRS_WINDOW;
  for (const centerX of [78, 242]) {
    const left = centerX - width / 2;
    drawArchWindow(canvas, { left, top, width, height }, sky);
    canvas.rect(centerX - 1, top, 2, height, 'C').rect(left, top + 20, width, 1, 'C');
  }
  canvas.stamp(GOLD_CROWN, CENTER_X - 9, -66).stamp(HEART_MOTIF, CENTER_X - 4, -54);

  canvas
    .rect(0, RAILING.top, STAGE_WIDTH, -RAILING.top, 'P')
    .rect(0, RAILING.top, STAGE_WIDTH, 3, 'V')
    .rect(0, RAILING.top + 3, STAGE_WIDTH, 1, 'v');
  for (let x = RAILING.postGap / 2; x < STAGE_WIDTH; x += RAILING.postGap) {
    canvas
      .rect(x - 1, RAILING.top + 4, 3, -RAILING.top - 4, 'C')
      .rect(x + 1, RAILING.top + 4, 1, -RAILING.top - 4, 'c')
      .rect(x - 2, RAILING.top + 10, 5, 5, 'C')
      .rect(x + 2, RAILING.top + 10, 1, 5, 'c');
  }
  canvas.rect(0, -2, STAGE_WIDTH, 2, 'c');
}

/** 멀리 갈수록 좁아지는 분홍 바둑판 바닥 */
function drawFloor(canvas: PixelCanvas): void {
  const horizon = 40;
  for (let y = FLOOR_TOP; y < STAGE_BOTTOM; y++) {
    const depth = y - horizon;
    const row = Math.floor(1600 / depth);
    const tileWidth = depth * 0.55;
    for (let x = 0; x < STAGE_WIDTH; x++) {
      const column = Math.floor((x + 0.5 - CENTER_X) / tileWidth);
      canvas.rect(x, y, 1, 1, (((row >> 2) + column) & 1) === 0 ? 'P' : 'I');
    }
  }
}

type DrawSky = (canvas: PixelCanvas) => void;
const WINDOW = { left: 38, top: 24, width: 80, height: 48 } as const;

const drawDaySky: DrawSky = (canvas) => {
  const { left, top, width, height } = WINDOW;
  canvas
    .stamp(SMALL_CLOUD, left + 22, top + 15)
    .stamp(SMALL_CLOUD, left + 48, top + 22)
    .rect(left, top + height - 14, width, 14, 'F')
    .rect(left, top + height - 6, width, 6, 'f');
};

const MOON = ['..VVV.', '.VVV..', 'VVV...', 'VVV...', '.VVV..', '..VVV.'];
const drawStars: DrawSky = (canvas) => {
  const { left, top } = WINDOW;
  canvas.stamp(MOON, left + 50, top + 13);
  for (const [x, y] of [
    [22, 14],
    [30, 24],
    [36, 12],
    [46, 30],
    [58, 26],
    [26, 36],
  ] as const) {
    canvas.rect(left + x, top + y, 1, 1, 'C');
  }
  // 비가 갠 마을의 창문 불빛
  for (const x of [20, 34, 52]) {
    canvas.rect(left + x, top + 42, 12, 8, 'H').rect(left + x + 3, top + 45, 2, 2, 'V');
  }
};

/** 비는 움직이는 그림으로 따로 얹으니(rain.ts) 어두운 하늘만 남긴다 */
const drawRainySky: DrawSky = () => {};

/** 가운데를 금색 끈으로 묶은 긴 커튼. 창 바깥쪽에 걸린다 */
const CURTAIN = [
  ...Array<string>(12).fill('PPPpPPPPpPPPPpPPP'),
  'PPPpPPPPpPPPPpPP.',
  'PPPpPPPPpPPPPpPP.',
  'PPPpPPPPpPPPPpP..',
  'PPPpPPPPpPPPPpP..',
  'PPPpPPPPpPPPPp...',
  'PPPpPPPPpPPPPp...',
  'PPPpPPPPpPPPP....',
  'PPPpPPPPpPPP.....',
  'PPPpPPPPpPPP.....',
  'PPPpPPPpPPP......',
  'PPPpPPPpPP.......',
  'PPpPPPpPP........',
  'PPpPPpPP.........',
  'VVVVVVVV.........',
  'VVVVVVVV.........',
  'vvvvvvvv.........',
  'PPpPPpPP.........',
  'PPpPPPpPP........',
  'PPPpPPPpPP.......',
  'PPPpPPPpPPP......',
  'PPPpPPPPpPP......',
  'PPPpPPPPpPPP.....',
  'PPPpPPPPpPPP.....',
  ...Array<string>(18).fill('PPPpPPPPpPPPP....'),
];
const CURTAIN_ROD = { left: WINDOW.left - 16, top: 16, width: WINDOW.width + 32 } as const;

/** 창가 자리 뒤의 커다란 아치 창 */
function drawWindow(canvas: PixelCanvas, sky: string, drawSky: DrawSky): void {
  const { left, top, width, height } = WINDOW;
  drawArchWindow(canvas, WINDOW, sky);
  drawSky(canvas);
  canvas
    .rect(left + width / 2 - 1, top, 2, height, 'C')
    .rect(left, top + 32, width, 1, 'C')
    .rect(left - 6, top + height, width + 12, 3, 'C')
    .rect(left - 6, top + height + 3, width + 12, 1, 'c')
    .stamp(CURTAIN, left - 14, CURTAIN_ROD.top + 1)
    .stamp(flipRows(CURTAIN), left + width - 3, CURTAIN_ROD.top + 1)
    .rect(CURTAIN_ROD.left, CURTAIN_ROD.top, CURTAIN_ROD.width, 1, 'V')
    .rect(CURTAIN_ROD.left, CURTAIN_ROD.top + 1, CURTAIN_ROD.width, 1, 'v')
    .rect(CURTAIN_ROD.left - 2, CURTAIN_ROD.top - 1, 3, 4, 'V')
    .rect(CURTAIN_ROD.left + CURTAIN_ROD.width - 1, CURTAIN_ROD.top - 1, 3, 4, 'V');
}

/**
 * 창가 자리 의자. 하트 모양 등받이만 탁자 위로 보인다.
 * 옮기면 src/scenes/story/stageLayout.ts의 window-seat도 같이 옮긴다
 */
const CHAIR_BACK = mirrorRows([
  '....KKKKKK......',
  '..KKVVVVVVKK....',
  '.KVVppppppVVKK..',
  'KVVppppppppVVVKK',
  'KVppppppppppVVVV',
  'KVppppppppppppVV',
  'KVpppppppppppppp',
  'KVpppppppppppppp',
  'KVpppppppppppppp',
  '.KVppppppppppppp',
  '.KVppppppppppppp',
  '..KVpppppppppppp',
  '..KVpppppppppppp',
  '...KVppppppppppp',
  '....KVpppppppppp',
  '.....KVVpppppppp',
  '......KVVppppppp',
  '......KVVppppppp',
  '......KVVppppppp',
  '......KVVppppppp',
]);

/** 종이 달린 가게 문 */
function drawDoor(canvas: PixelCanvas, glass: string): void {
  const width = 40;
  const left = 254;
  const top = 26;
  const height = FLOOR_TOP - top;
  canvas
    .arch(left - 5, top - 5, width + 10, height + 5, 'v')
    .arch(left - 4, top - 4, width + 8, height + 4, 'C')
    .arch(left, top, width, height, 'O')
    .arch(left + 6, top + 6, width - 12, 28, 'V')
    .arch(left + 7, top + 7, width - 14, 26, glass)
    .rect(left + width / 2 - 1, top + 7, 2, 26, 'V')
    .rect(left + 6, top + 40, width - 12, 12, 'q')
    .rect(left + 7, top + 41, width - 14, 10, 'p')
    .rect(left + 3, top + 34, 3, 4, 'V');
  canvas
    .rect(left + width / 2, top - 4, 1, 4, 'v')
    .rect(left + width / 2 - 1, top, 3, 2, 'V')
    .rect(left + width / 2 - 2, top + 2, 5, 2, 'V')
    .rect(left + width / 2, top + 4, 1, 1, 'v');
}

const FRAME = { left: 172, top: 28, width: 28, height: 18 } as const;

function drawFrame(canvas: PixelCanvas): void {
  const { left, top, width, height } = FRAME;
  canvas
    .rect(left - 2, top - 2, width + 4, height + 4, 'v')
    .rect(left - 1, top - 1, width + 2, height + 2, 'V')
    .rect(left, top, width, height, 'C')
    .stamp(CASTLE_DRAWING, left + 4, top + 4)
    .stamp(GOLD_CROWN, left + 5, top - 9);
}

function drawInside(sky: string, drawSky: DrawSky): string[] {
  const canvas = createStageCanvas('I');
  drawUpstairs(canvas, sky);
  drawWall(canvas);
  drawFloor(canvas);
  drawWindow(canvas, sky, drawSky);
  drawFrame(canvas);
  drawDoor(canvas, sky);
  canvas.stamp(CHAIR_BACK, 62, 66);
  return canvas.toRows();
}

/** 등불을 켠 밤. 벽과 바닥이 노르스름해진다 */
const LAMP_LIT = { I: 'S' } as const;

const insideSprite = (name: string, rows: readonly string[]): SpriteSource => ({
  name: `stage-${name}`,
  outline: false,
  rows,
});

const NIGHT_SKY = 'n';
const RAINY_NIGHT = drawInside(NIGHT_SKY, drawRainySky);

export const SHOP_INSIDES: readonly SpriteSource[] = [
  insideSprite('shop', drawInside('B', drawDaySky)),
  // 색은 화면 전체에서 한꺼번에 뺀다 (src/scenes/story/ColorDrain.ts)
  insideSprite('rainy-night', RAINY_NIGHT),
  insideSprite('warm-night', recolor(drawInside(NIGHT_SKY, drawStars), LAMP_LIT)),
];

/** 비 오는 밤 배경 위에 겹쳐서 차례로 보여 주는 비 */
export const RAIN = drawRain(RAINY_NIGHT, NIGHT_SKY);
