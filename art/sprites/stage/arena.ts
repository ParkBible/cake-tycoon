import { PixelCanvas } from '../../canvas.ts';
import { recolor, type SpriteSource } from '../../sprite.ts';
import { FLOOR_TOP, STAGE_HEIGHT, STAGE_WIDTH } from './size.ts';

// 격투기 경기장. 관중석은 어둡게 두고 링만 밝게 비춘다

const CENTER_X = STAGE_WIDTH / 2;

/** 천장에 매달린 조명 하나와 링으로 내려오는 빛줄기 */
function drawSpotlight(canvas: PixelCanvas, lampX: number, targetX: number): void {
  const lampBottom = 12;
  for (let y = lampBottom; y < FLOOR_TOP; y++) {
    const progress = (y - lampBottom) / (FLOOR_TOP - lampBottom);
    const centerX = Math.round(lampX + (targetX - lampX) * progress);
    const half = Math.round(4 + 26 * progress);
    canvas.rect(centerX - half, y, half * 2, 1, 'G');
  }
  canvas
    .rect(lampX - 5, 4, 10, 6, 'a')
    .rect(lampX - 5, 4, 10, 1, 'A')
    .rect(lampX - 4, 10, 8, 2, 'V');
}

const FAN = [
  '...####...',
  '..######..',
  '..######..',
  '..######..',
  '...####...',
  '....##....',
  '.########.',
  '##########',
  '##########',
  '##########',
  '##########',
  '##########',
];
const CHEERING_FAN = [
  '##........',
  '##.####...',
  '########..',
  '########..',
  '########..',
  '##.####...',
  '##..##....',
  '#########.',
  '.#########',
  '..########',
  '..########',
  '..########',
  '..########',
];
const LIGHT_STICKS = ['V', 'p', 'B'] as const;
/** 앞줄일수록 밝은 링을 등져서 어둡다. 그래야 로프 뒤에서 링보다 튀지 않는다 */
const CROWD_ROWS = [
  { bottom: 50, pixel: 'N' },
  { bottom: 62, pixel: 'n' },
  { bottom: 76, pixel: 'K' },
] as const;

/** 관중석. 몇 명은 손을 들고 응원봉을 흔든다 */
function drawCrowd(canvas: PixelCanvas): void {
  const seatWidth = 12;
  for (const [row, { bottom, pixel }] of CROWD_ROWS.entries()) {
    for (let seat = 0; (seat + 1) * seatWidth <= STAGE_WIDTH; seat++) {
      const x = Math.min(seat * seatWidth + (row % 2) * 6, STAGE_WIDTH - seatWidth);
      const isCheering = (seat * 5 + row * 3) % 7 === 0;
      const rows = recolor(isCheering ? CHEERING_FAN : FAN, { '#': pixel });
      const top = bottom - rows.length;
      canvas.stamp(rows, x, top);
      if (isCheering) {
        canvas.rect(x, top - 5, 1, 5, LIGHT_STICKS[(seat + row) % LIGHT_STICKS.length] ?? 'V');
      }
    }
  }
}

/** 관객이 든 응원 팻말 */
const BANNER = [
  'CCCCCCCCCCCCCCCCCCCCC',
  'CCQQCQQCCCCCCCQQCQQCC',
  'CQQQQQQQCCQCCQQQQQQQC',
  'CQQQQQQQCQQQCQQQQQQQC',
  'CCQQQQQCCQQQCCQQQQQCC',
  'CCCQQQCCCQQQCCCQQQCCC',
  'CCCCQCCCCCCCCCCCQCCCC',
  'CCCCCCCCCQQQCCCCCCCCC',
  'CCCCCCCCCCCCCCCCCCCCC',
];

const POST = { width: 8, top: 44 } as const;
const ROPE_TOPS = [50, 60, 70] as const;
/** 링 바닥은 앞으로 올수록 넓어진다 */
const RING = { backLeft: 34, frontLeft: 0, frontTop: 112 } as const;

function drawRing(canvas: PixelCanvas): void {
  for (let y = FLOOR_TOP; y < STAGE_HEIGHT; y++) {
    const progress = Math.min(1, (y - FLOOR_TOP) / (RING.frontTop - FLOOR_TOP));
    const left = Math.round(RING.backLeft + (RING.frontLeft - RING.backLeft) * progress);
    canvas.rect(left, y, STAGE_WIDTH - left * 2, 1, 'c');
  }
  // 조명이 모이는 가운데
  for (let y = 92; y < 122; y++) {
    const fromCenter = (y - 107) / 15;
    const half = Math.round(92 * Math.sqrt(Math.max(0, 1 - fromCenter ** 2)));
    canvas.rect(CENTER_X - half, y, half * 2, 1, 'C');
  }
  const ropeLeft = RING.backLeft;
  const ropeWidth = STAGE_WIDTH - RING.backLeft * 2;
  ROPE_TOPS.forEach((top, i) => {
    canvas.rect(ropeLeft, top, ropeWidth, 2, i === 1 ? 'C' : 'Q');
    canvas.rect(ropeLeft, top + 2, ropeWidth, 1, 'K');
  });
  const posts = [
    { left: ropeLeft - 4, pad: 'Q', shade: 'q' },
    { left: STAGE_WIDTH - ropeLeft - 4, pad: 'N', shade: 'n' },
  ];
  for (const { left, pad, shade } of posts) {
    canvas
      .rect(left - 1, POST.top - 1, POST.width + 2, FLOOR_TOP + 3 - POST.top, 'K')
      .rect(left, POST.top, POST.width, FLOOR_TOP + 1 - POST.top, pad)
      .rect(left + POST.width - 2, POST.top, 2, FLOOR_TOP + 1 - POST.top, shade)
      .rect(left, POST.top, POST.width, 2, 'A');
  }
}

export function drawArena(): SpriteSource {
  const canvas = new PixelCanvas(STAGE_WIDTH, STAGE_HEIGHT, 'H');
  canvas.rect(0, 0, STAGE_WIDTH, 4, 'K').rect(0, 6, STAGE_WIDTH, 1, 'K');
  drawSpotlight(canvas, 60, CENTER_X - 20);
  drawSpotlight(canvas, 260, CENTER_X + 20);
  drawCrowd(canvas);
  canvas.stamp(BANNER, 78, 28).stamp(BANNER, 214, 31);
  canvas.rect(0, FLOOR_TOP - 8, STAGE_WIDTH, STAGE_HEIGHT - FLOOR_TOP + 8, 'K');
  drawRing(canvas);
  return { name: 'stage-arena', outline: false, rows: canvas.toRows() };
}
