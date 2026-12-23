import type { PixelCanvas } from '../../canvas.ts';
import { CASTLE_DRAWING, HEART_MOTIF, SMALL_CLOUD } from '../../motifs.ts';
import { flipRows, recolor, type SpriteSource } from '../../sprite.ts';
import { FLOOR_TOP, STAGE_BOTTOM, STAGE_TOP, STAGE_WIDTH, createStageCanvas } from './size.ts';

// 두 사람이 함께 지낸 병실. 침대를 발치에서 본다. 이불과 발치 난간은 앉은 사람 그림(art/mini.ts의 bedFoot)에 있다.
// 왼쪽은 말하는 사람의 큰 그림이 서는 자리라 비워 둔다

const WAINSCOT_TOP = 58;
const WINDOW = { left: 178, top: 12, width: 48, height: 38 } as const;
/** 침대가 놓이는 가운데. src/scenes/story/stageLayout.ts의 left-bed, right-bed와 맞춘다 */
const BED_CENTER_XS = [148, 256] as const;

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
  const left = 185;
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

/** 벽이 끝나고 천장이 시작하는 높이 */
const CEILING_BOTTOM = -62;

/** 천장과 형광등. 세로 화면에서만 보인다 */
function drawCeiling(canvas: PixelCanvas): void {
  canvas
    .rect(0, STAGE_TOP, STAGE_WIDTH, CEILING_BOTTOM - STAGE_TOP, 'c')
    .rect(0, CEILING_BOTTOM, STAGE_WIDTH, 2, 'A');
  for (const centerX of [100, 220]) {
    // 가까운 위쪽이 넓어 보인다
    for (let y = -90; y < -72; y++) {
      const half = 34 - Math.round((y + 90) / 3);
      canvas
        .rect(centerX - half - 2, y, half * 2 + 4, 1, 'A')
        .rect(centerX - half, y, half * 2, 1, y === -73 ? 'A' : 'C');
    }
  }
}

const PAPER_STAR = ['...V...', '..VVV..', 'VVVVVVV', '.VVVVV.', '.VV.VV.'];
const PAPER_HEART = recolor(HEART_MOTIF, { Q: 'p' });
/** 다온이 오래 지내며 접어 매단 종이 장식. papers는 위에 매단 것부터 적는다 */
const PAPER_CHAINS = [
  { x: 84, papers: [PAPER_HEART, PAPER_STAR] },
  { x: 112, papers: [PAPER_STAR] },
  { x: 140, papers: [PAPER_HEART] },
  { x: 204, papers: [PAPER_STAR] },
  { x: 232, papers: [PAPER_HEART, PAPER_STAR] },
] as const;

function drawPaperChains(canvas: PixelCanvas): void {
  const string = 12;
  const step = string + HEART_MOTIF.length;
  for (const { x, papers } of PAPER_CHAINS) {
    papers.forEach((paper, i) => {
      const top = CEILING_BOTTOM + 2 + i * step;
      canvas.rect(x, top, 1, string, 'A').stamp(paper, x - 3, top + string);
    });
  }
}

export function drawWard(): SpriteSource {
  const canvas = createStageCanvas('C');
  drawCeiling(canvas);
  drawPaperChains(canvas);
  canvas
    .rect(0, WAINSCOT_TOP, STAGE_WIDTH, FLOOR_TOP - WAINSCOT_TOP, 'M')
    .rect(0, WAINSCOT_TOP, STAGE_WIDTH, 2, 'm')
    .rect(0, FLOOR_TOP - 3, STAGE_WIDTH, 3, 'C')
    .rect(0, FLOOR_TOP, STAGE_WIDTH, STAGE_BOTTOM - FLOOR_TOP, 'c');
  for (const y of [90, 99, 112, 130, 154, 186]) canvas.rect(0, y, STAGE_WIDTH, 1, 'C');
  drawWindow(canvas);
  // 벽시계
  canvas
    .roundRect(98, 16, 16, 16, 'a', 4)
    .roundRect(99, 17, 14, 14, 'C', 4)
    .rect(105, 20, 1, 5, 'K')
    .rect(105, 24, 4, 1, 'K');
  drawDripStand(canvas, 294);
  for (const centerX of BED_CENTER_XS) drawHeadboard(canvas, centerX);
  canvas.rect(248, 26, 22, 12, 'A').stamp(CASTLE_DRAWING, 249, 27).rect(258, 25, 2, 2, 'Q');
  drawBedsideTable(canvas);
  return { name: 'stage-ward', outline: false, rows: canvas.toRows() };
}
