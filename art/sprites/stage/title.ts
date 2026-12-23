import { PixelCanvas } from '../../canvas.ts';
import { HEART_MOTIF, SMALL_CLOUD } from '../../motifs.ts';
import { drawOutline, flipRows, type SpriteSource } from '../../sprite.ts';
import { drawConeRoof } from './roof.ts';
import { STAGE_BOTTOM, STAGE_WIDTH, createStageCanvas } from './size.ts';

// 타이틀 배경. 다온이 꿈꾸던 공주님 성이 커다란 케이크로 서 있다. 사람과 로고는 화면에서 얹는다

const CENTER_X = STAGE_WIDTH / 2;
/** 풀밭이 시작하는 높이와 성이 땅에 닿는 높이 */
const HORIZON = 104;
const CASTLE = { width: 152, height: 76, bottom: 126 } as const;

const CLOUD = [
  '.........CCCCCC...........',
  '......CCCCCCCCCCC.........',
  '...CCCCCCCCCCCCCCCCC......',
  '.CCCCCCCCCCCCCCCCCCCCCCC..',
  'CCCCCCCCCCCCCCCCCCCCCCCCCC',
  '.IIIIIIIIIIIIIIIIIIIIIIII.',
];

/** 케이크 한 층. 위에서 크림이 흘러내리고 아래에 크림 방울을 두른다 */
function drawTier(
  canvas: PixelCanvas,
  tier: { left: number; top: number; width: number; height: number },
  body: string,
  shade: string,
): void {
  const { left, top, width, height } = tier;
  canvas
    .rect(left, top, width, height, body)
    .rect(left + width - 5, top, 5, height, shade)
    .rect(left + 1, top - 2, width - 2, 2, 'C')
    .rect(left, top, width, 3, 'C');
  for (let x = 0; x + 8 <= width; x += 8) {
    const length = (x / 8) % 2 === 0 ? 5 : 3;
    canvas
      .rect(left + x + 1, top + 3, 6, length - 1, 'C')
      .rect(left + x + 2, top + 2 + length, 4, 1, 'C')
      .rect(left + x + 2, top + 3 + length, 4, 1, shade);
  }
  for (let x = 0; x + 4 <= width; x += 4) {
    canvas
      .rect(left + x, top + height - 3, 4, 3, 'C')
      .rect(left + x + 3, top + height - 3, 1, 3, 'c')
      .rect(left + x, top + height - 1, 4, 1, 'c');
  }
}

/** 아이스크림콘을 엎어 놓은 지붕을 얹은 탑 */
function drawTower(canvas: PixelCanvas, centerX: number, roofTop: number, bottom: number): void {
  const half = 9;
  const wallTop = roofTop + 21;
  const wallHeight = bottom - wallTop;
  drawConeRoof(canvas, { centerX, top: roofTop, bottom: wallTop, halfWidth: half + 2 });
  canvas
    .rect(centerX - half, wallTop, half * 2 + 1, wallHeight, 'C')
    .rect(centerX + half - 3, wallTop, 4, wallHeight, 'c')
    .arch(centerX - 4, wallTop + 7, 9, 11, 'v')
    .arch(centerX - 3, wallTop + 8, 7, 10, 'V')
    .rect(centerX, roofTop - 5, 1, 6, 'a')
    .rect(centerX + 1, roofTop - 5, 6, 4, 'Q');
}

const STRAWBERRY = ['..FF..', '.QFFQ.', 'QQQQQq', 'QCQQQq', '.QQQq.', '..Qq..'];

function drawCastle(): string[] {
  const { width, height } = CASTLE;
  const canvas = new PixelCanvas(width, height);
  const center = width / 2;
  const base = height - 1;
  // 탑은 가운데 칸이 있는 홀수 너비라 오른쪽을 한 칸 당겨야 좌우가 똑같다
  drawTower(canvas, center - 54, 7, base - 21);
  drawTower(canvas, center + 53, 7, base - 21);
  drawTier(canvas, { left: center - 24, top: 18, width: 48, height: 18 }, 'P', 'p');
  drawTier(canvas, { left: center - 40, top: 36, width: 80, height: 18 }, 'V', 'v');
  drawTier(canvas, { left: center - 72, top: 53, width: 144, height: 22 }, 'P', 'p');
  for (const x of [-18, -9, 3, 12]) canvas.stamp(STRAWBERRY, center + x, 11);
  // 정문
  canvas
    .arch(center - 11, base - 20, 22, 20, 'C')
    .arch(center - 9, base - 18, 18, 18, 'O')
    .rect(center - 1, base - 18, 2, 18, 'q')
    .rect(center + 3, base - 9, 2, 2, 'V');
  for (const x of [-52, 45]) canvas.stamp(HEART_MOTIF, center + x, base - 12);
  // 배경이지만 타이틀의 주인공이라 테두리를 두른다. 앞에 선 사람보다 튀지 않게 짙은 자주색 대신 장미색으로
  return drawOutline(canvas.toRows(), 'O');
}

function drawTree(canvas: PixelCanvas, centerX: number, bottom: number): void {
  canvas
    .rect(centerX - 1, bottom - 6, 3, 6, 'y')
    .ellipse(centerX - 8, bottom - 22, 17, 18, 'F')
    .ellipse(centerX - 1, bottom - 17, 9, 12, 'f');
}

const FLOWER = ['.C.', 'CVC', '.C.'];
const FLOWERS = [
  [8, 132],
  [34, 124],
  [58, 142],
  [24, 158],
  [70, 118],
  [246, 118],
  [262, 146],
  [284, 128],
  [306, 150],
  [292, 168],
] as const;

function drawTitleBackdrop(): SpriteSource {
  const canvas = createStageCanvas('B');
  canvas
    .stamp(CLOUD, 74, -12)
    .stamp(flipRows(CLOUD), 214, -30)
    .stamp(SMALL_CLOUD, 196, -5)
    .stamp(SMALL_CLOUD, 90, -84)
    .stamp(SMALL_CLOUD, 226, -72)
    .stamp(CLOUD, 14, 62)
    .stamp(flipRows(CLOUD), 280, 56)
    .stamp(SMALL_CLOUD, 62, 74)
    .stamp(SMALL_CLOUD, 244, 80);
  // 멀리 보이는 언덕
  canvas
    .ellipse(0, 90, 150, 60, 'M')
    .ellipse(170, 86, 150, 60, 'M')
    .rect(0, HORIZON, STAGE_WIDTH, STAGE_BOTTOM - HORIZON, 'M');
  for (const [x, bottom] of [
    [16, 112],
    [44, 108],
    [272, 108],
    [302, 113],
  ] as const) {
    drawTree(canvas, x, bottom);
  }
  // 정문에서 앞으로 넓어지는 길
  for (let y = CASTLE.bottom; y < STAGE_BOTTOM; y++) {
    const half = Math.min(11 + (y - CASTLE.bottom) * 2, CENTER_X - 2);
    canvas
      .rect(CENTER_X - half - 2, y, half * 2 + 4, 1, 'm')
      .rect(CENTER_X - half, y, half * 2, 1, 'C');
  }
  for (const [x, y] of FLOWERS) canvas.stamp(FLOWER, x, y);
  canvas.stamp(drawCastle(), CENTER_X - CASTLE.width / 2, CASTLE.bottom - CASTLE.height);
  return { name: 'title-backdrop', outline: false, rows: canvas.toRows() };
}

export const TITLE_BACKDROP: SpriteSource = drawTitleBackdrop();
