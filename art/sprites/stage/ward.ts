import { PixelCanvas } from '../../canvas.ts';
import { CASTLE_DRAWING, SMALL_CLOUD } from '../../motifs.ts';
import { flipRows, type SpriteSource } from '../../sprite.ts';
import { FLOOR_TOP, STAGE_HEIGHT, STAGE_WIDTH } from './size.ts';

// 두 사람이 함께 지낸 병실. 침대를 발치에서 본다. 이불과 발치 난간은 앉은 사람 그림(bed.ts)에 있다

const WAINSCOT_TOP = 58;
const WINDOW = { left: 148, top: 12, width: 48, height: 38 } as const;
/** 침대가 놓이는 가운데. src/scenes/story/stageLayout.ts의 left-bed, right-bed와 맞춘다 */
const BED_CENTER_XS = [118, 226] as const;

const CURTAIN = [
  ...Array<string>(28).fill('MMmMMMmMM'),
  'MMmMMMmM.',
  'MMmMMMmM.',
  'MMmMMMm..',
  'MMmMMMm..',
  'MMMMMM...',
  'CCCCCC...',
  'MMmMMM...',
  'MMmMMMm..',
  'MMmMMMmM.',
  'MMmMMMmM.',
];

function drawWindow(canvas: PixelCanvas): void {
  const { left, top, width, height } = WINDOW;
  canvas
    .rect(left - 3, top - 3, width + 6, height + 6, 'c')
    .rect(left - 2, top - 2, width + 4, height + 4, 'C')
    .rect(left, top, width, height, 'B')
    .stamp(SMALL_CLOUD, left + 11, top + 10)
    .stamp(SMALL_CLOUD, left + 30, top + 19)
    .rect(left, top + height - 8, width, 8, 'F')
    .rect(left, top + height - 3, width, 3, 'f')
    .rect(left + width / 2 - 1, top, 2, height, 'C')
    .rect(left - 5, top + height + 2, width + 10, 2, 'C')
    .rect(left - 5, top + height + 4, width + 10, 1, 'c');
  canvas.rect(left - 6, top - 5, width + 12, 2, 'A');
  canvas.stamp(CURTAIN, left - 5, top - 3).stamp(flipRows(CURTAIN), left + width - 4, top - 3);
}

/** 머리맡 난간과 베개 */
function drawHeadboard(canvas: PixelCanvas, centerX: number): void {
  const width = 46;
  const left = centerX - width / 2;
  canvas
    .roundRect(left, 52, width, 52, 'A', 2)
    .roundRect(left + 2, 54, width - 4, 50, 'C', 1)
    .rect(left + 2, 60, width - 4, 1, 'A')
    .rect(left + width - 2, 54, 2, 50, 'a')
    .roundRect(centerX - 17, 64, 34, 22, 'B', 2)
    .roundRect(centerX - 17, 64, 34, 20, 'I', 2);
}

/** 침대 사이 협탁. 케이크를 여기에 올린다. 옮기면 stageLayout.ts의 병실 cakePlace도 같이 옮긴다 */
function drawBedsideTable(canvas: PixelCanvas): void {
  const left = 155;
  const top = 82;
  canvas
    .rect(left - 1, top - 1, 36, 32, 'K')
    .rect(left, top, 34, 4, 'L')
    .rect(left, top + 4, 34, 26, 'Y')
    .rect(left + 3, top + 7, 28, 9, 'L')
    .rect(left + 3, top + 19, 28, 9, 'L')
    .rect(left + 15, top + 11, 4, 2, 'y')
    .rect(left + 15, top + 23, 4, 2, 'y')
    .rect(left + 32, top + 4, 2, 26, 'y');
}

/** 링거 걸이 */
function drawDripStand(canvas: PixelCanvas, x: number): void {
  canvas
    .rect(x, 38, 1, 62, 'a')
    .rect(x - 5, 38, 11, 1, 'a')
    .rect(x - 7, 40, 6, 10, 'C')
    .rect(x - 7, 44, 6, 6, 'B')
    .rect(x - 4, 50, 1, 14, 'A')
    .rect(x - 5, 100, 11, 2, 'a');
}

export function drawWard(): SpriteSource {
  const canvas = new PixelCanvas(STAGE_WIDTH, STAGE_HEIGHT, 'C');
  canvas
    .rect(0, WAINSCOT_TOP, STAGE_WIDTH, FLOOR_TOP - WAINSCOT_TOP, 'M')
    .rect(0, WAINSCOT_TOP, STAGE_WIDTH, 2, 'm')
    .rect(0, FLOOR_TOP - 3, STAGE_WIDTH, 3, 'C')
    .rect(0, FLOOR_TOP, STAGE_WIDTH, STAGE_HEIGHT - FLOOR_TOP, 'c');
  for (const y of [90, 99, 112, 130]) canvas.rect(0, y, STAGE_WIDTH, 1, 'C');
  drawWindow(canvas);
  // 벽시계
  canvas
    .roundRect(48, 16, 16, 16, 'a', 4)
    .roundRect(49, 17, 14, 14, 'C', 4)
    .rect(55, 20, 1, 5, 'K')
    .rect(55, 24, 4, 1, 'K');
  drawDripStand(canvas, 88);
  for (const centerX of BED_CENTER_XS) drawHeadboard(canvas, centerX);
  canvas.rect(215, 26, 22, 12, 'A').stamp(CASTLE_DRAWING, 216, 27).rect(225, 25, 2, 2, 'Q');
  drawBedsideTable(canvas);
  return { name: 'stage-ward', outline: false, rows: canvas.toRows() };
}
