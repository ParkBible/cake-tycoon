import { box, ellipse, polygon, union, type Mask } from '../../mask.ts';
import { SMALL_HEART } from '../../motifs.ts';
import type { Painter } from '../../painter.ts';
import { tone, type Material } from '../../ramps.ts';
import { SCENE_COLORS, castShadow, raised, sunken } from '../../scenery.ts';
import type { SpriteSource } from '../../sprite.ts';
import { FLOOR_TOP, STAGE_BOTTOM, STAGE_TOP, STAGE_WIDTH, createStagePainter } from './size.ts';

// 격투기 경기장. 관중석은 어둡게 두고 링만 밝게 비춘다

const CENTER_X = STAGE_WIDTH / 2;
const LAMP_BOTTOM = 14;

/** 천장 조명에서 링으로 내려오는 빛줄기가 지나는 자리 */
const beam = (lampX: number, targetX: number): Mask =>
  polygon(
    [lampX - 5, LAMP_BOTTOM],
    [lampX + 5, LAMP_BOTTOM],
    [targetX + 34, FLOOR_TOP],
    [targetX - 34, FLOOR_TOP],
  );
const SPOTLIGHTS = [
  { x: 60, target: CENTER_X - 22 },
  { x: 260, target: CENTER_X + 22 },
] as const;

function drawLamp(p: Painter, x: number): void {
  p.rect(x - 1, 0, 2, 5, tone('night', 0));
  raised(p, { left: x - 7, top: 4, width: 14, height: 7 }, 'silver', 1);
  p.rect(x - 5, 11, 10, 2, tone('gold', 3)).rect(x - 4, 13, 8, 1, tone('gold', 4));
}

const FAN = [
  '...lll....',
  '..l####...',
  '..l#####..',
  '..######..',
  '...####...',
  '..l.##....',
  '.lll####..',
  'l########.',
  'l#########',
  '##########',
  '##########',
  '##########',
];
const CHEERING_FAN = [
  'l#........',
  'l#.lll....',
  'l#l####...',
  '###l####..',
  '########..',
  '##.####...',
  '##..##....',
  '###llll##.',
  '.#########',
  '..########',
  '..########',
  '..########',
  '..########',
];
const LIGHT_STICKS = ['gold', 'rose', 'sky'] as const satisfies readonly Material[];
/** 앞줄일수록 밝은 링을 등져서 어둡다. 그래야 로프 뒤에서 링보다 튀지 않는다 */
const CROWD_ROWS = [
  { bottom: 50, body: tone('navy', 1), rim: tone('navy', 2) },
  { bottom: 62, body: tone('navy', 0), rim: tone('navy', 1) },
  { bottom: 76, body: tone('night', 0), rim: tone('night', 2) },
] as const;

/** 관중석. 몇 명은 손을 들고 응원봉을 흔든다 */
function drawCrowd(p: Painter): void {
  const seatWidth = 12;
  for (const [row, { bottom, body, rim }] of CROWD_ROWS.entries()) {
    for (let seat = -1; seat * seatWidth < STAGE_WIDTH; seat++) {
      const x = seat * seatWidth + (row % 2) * 6;
      const isCheering = (((seat * 5 + row * 3) % 7) + 7) % 7 === 0;
      const rows = isCheering ? CHEERING_FAN : FAN;
      const top = bottom - rows.length;
      p.stamp(rows, x, top, { '#': body, l: rim });
      if (isCheering) {
        const stick = LIGHT_STICKS[(seat + row) % LIGHT_STICKS.length] ?? 'gold';
        p.rect(x, top - 6, 2, 6, tone(stick, 3)).rect(x, top - 6, 1, 6, tone(stick, 4));
      }
    }
  }
}

/** 관객이 든 응원 팻말 */
function drawBanner(p: Painter, left: number, top: number): void {
  for (const x of [left + 3, left + 20]) p.rect(x, top + 11, 2, 6, tone('choco', 1));
  p.cel(box(left, top, 25, 12), 'cream', { base: 4, line: 1 });
  for (const x of [left + 2, left + 18]) p.stamp(SMALL_HEART, x, top + 4, SCENE_COLORS);
  // 불끈 쥔 주먹
  p.stamp(
    ['.rrrr.', 'rRrRrR', 'rrrrrR', 'rrrrrR', '.RRRR.', '.gggG.'],
    left + 9,
    top + 3,
    SCENE_COLORS,
  );
}

const POST = { width: 9, top: 42 } as const;
const ROPE_TOPS = [49, 60, 71] as const;
/** 링 바닥은 앞으로 올수록 넓어진다 */
const RING = { backLeft: 34, frontTop: 112 } as const;

function drawRing(p: Painter): void {
  const { backLeft, frontTop } = RING;
  const canvas = union(
    polygon(
      [backLeft, FLOOR_TOP],
      [STAGE_WIDTH - backLeft, FLOOR_TOP],
      [STAGE_WIDTH, frontTop],
      [0, frontTop],
    ),
    box(0, frontTop, STAGE_WIDTH, STAGE_BOTTOM - frontTop),
  );
  p.fill(canvas, tone('stone', 3));
  // 조명이 모이는 가운데. 두 불빛이 겹친 자리가 가장 밝다
  p.fill(ellipse(CENTER_X - 26, 108, 88, 19), tone('stone', 4))
    .fill(ellipse(CENTER_X + 26, 108, 88, 19), tone('stone', 4))
    .fill(ellipse(CENTER_X, 109, 62, 14), tone('cream', 4));
  // 바닥 천을 이은 자리와 쓸린 자국
  for (const y of [94, 128, 164]) p.tint(box(0, y, STAGE_WIDTH, 1), -1);
  for (const [x, y, width] of [
    [70, 120, 9],
    [228, 101, 7],
    [120, 138, 12],
    [252, 134, 10],
    [96, 98, 6],
  ] as const) {
    p.tint(box(x, y, width, 1), -1).tint(box(x + 2, y + 1, width, 1), -1);
  }
  p.stroke(tone('red', 1), [backLeft, FLOOR_TOP], [0, frontTop]).stroke(
    tone('blueberry', 1),
    [STAGE_WIDTH - backLeft - 1, FLOOR_TOP],
    [STAGE_WIDTH - 1, frontTop],
  );
  castShadow(p, { left: backLeft, top: FLOOR_TOP, width: STAGE_WIDTH - backLeft * 2, height: 3 });

  ROPE_TOPS.forEach((top, i) => {
    const material: Material = i === 1 ? 'cream' : 'red';
    p.rect(backLeft, top, STAGE_WIDTH - backLeft * 2, 1, tone(material, 4))
      .rect(backLeft, top + 1, STAGE_WIDTH - backLeft * 2, 1, tone(material, 2))
      .rect(backLeft, top + 2, STAGE_WIDTH - backLeft * 2, 1, tone('night', 0));
  });
  for (const x of [CENTER_X - 62, CENTER_X + 60]) {
    p.rect(x, ROPE_TOPS[0], 2, ROPE_TOPS[2] - ROPE_TOPS[0] + 2, tone('silver', 2));
  }
  drawPost(p, backLeft - 5, 'red');
  drawPost(p, STAGE_WIDTH - backLeft - 4, 'blueberry');
}

/** 모서리 기둥과 푹신한 덮개 */
function drawPost(p: Painter, left: number, material: Material): void {
  const { width, top } = POST;
  p.cel(box(left, top, width, FLOOR_TOP + 4 - top, 2), material, {
    base: 2,
    line: 0,
    light: box(left + 1, top + 4, 2, 40),
    shade: box(left + width - 3, top, 3, 50),
  });
  for (const y of ROPE_TOPS) p.rect(left + 1, y + 5, width - 2, 1, tone(material, 1));
  raised(p, { left: left - 1, top: top - 2, width: width + 2, height: 4 }, 'silver', 2);
}

const TRUSS = { top: -16, bottom: 0 } as const;

/** 조명을 매다는 철골. 세로 화면에서만 보인다 */
function drawTruss(p: Painter): void {
  const { top, bottom } = TRUSS;
  p.rect(0, STAGE_TOP, STAGE_WIDTH, top - STAGE_TOP, tone('night', 0));
  const height = bottom - top;
  for (let x = -height; x < STAGE_WIDTH; x += height * 2) {
    p.stroke(tone('night', 2), [x, bottom], [x + height, top], [x + height * 2, bottom]);
    p.stroke(
      tone('night', 3),
      [x, bottom - 1],
      [x + height, top - 1],
      [x + height * 2, bottom - 1],
    );
  }
  for (const y of [top, bottom - 3]) {
    p.rect(0, y, STAGE_WIDTH, 1, tone('night', 4))
      .rect(0, y + 1, STAGE_WIDTH, 1, tone('night', 3))
      .rect(0, y + 2, STAGE_WIDTH, 1, tone('night', 1));
  }
}

/** '1:03'. 마지막 라운드의 남은 시간 */
const CLOCK = [
  '..g.....ggg.ggg',
  '.gg..g..g.g...g',
  '..g.....g.g.ggg',
  '..g..g..g.g...g',
  '.ggg....ggg.ggg',
];
const SCOREBOARD = { left: CENTER_X - 40, top: -80, width: 80, height: 46 } as const;

/** 천장에 매달린 전광판. 두 선수의 남은 힘이 비슷하게 닳아 있다 */
function drawScoreboard(p: Painter): void {
  const { left, top, width, height } = SCOREBOARD;
  for (const x of [left + 8, left + width - 10]) {
    p.rect(x, STAGE_TOP, 2, TRUSS.top - STAGE_TOP, tone('night', 2));
  }
  raised(p, { left: left - 4, top: top - 4, width: width + 8, height: height + 8 }, 'silver', 1);
  sunken(p, { left: left - 1, top: top - 1, width: width + 2, height: height + 2 }, 'silver', 0);
  p.rect(left, top, width, height, tone('navy', 0))
    .stamp(SMALL_HEART, left + 9, top + 8, SCENE_COLORS)
    .stamp(SMALL_HEART, left + width - 14, top + 8, { r: tone('sky', 2), R: tone('sky', 1) })
    .stamp(CLOCK, CENTER_X - 7, top + 8, SCENE_COLORS);
  const bar = { width: 28, height: 6, top: top + 20 } as const;
  const rightBar = left + width - 8 - bar.width;
  p.rect(left + 8, bar.top, bar.width, bar.height, tone('night', 0))
    .rect(left + 8, bar.top, 11, bar.height, tone('red', 2))
    .rect(left + 8, bar.top, 11, 2, tone('red', 3))
    .rect(rightBar, bar.top, bar.width, bar.height, tone('night', 0))
    .rect(rightBar + bar.width - 9, bar.top, 9, bar.height, tone('sky', 1))
    .rect(rightBar + bar.width - 9, bar.top, 9, 2, tone('sky', 2));
  // 지나온 라운드 수만큼 켜진 불
  for (let round = 0; round < 5; round++) {
    p.rect(CENTER_X - 18 + round * 8, top + 34, 4, 4, tone('gold', 2)).rect(
      CENTER_X - 18 + round * 8,
      top + 34,
      3,
      3,
      tone('gold', 4),
    );
  }
}

export function drawArena(): SpriteSource {
  const p = createStagePainter(tone('night', 1));
  drawTruss(p);
  drawScoreboard(p);
  p.rect(0, 0, STAGE_WIDTH, 4, tone('night', 0));
  drawCrowd(p);
  drawBanner(p, 76, 24);
  drawBanner(p, 212, 27);
  const beams = SPOTLIGHTS.map(({ x, target }) => beam(x, target));
  p.rect(0, FLOOR_TOP - 8, STAGE_WIDTH, STAGE_BOTTOM - FLOOR_TOP + 8, tone('night', 0));
  p.tint(union(...beams), 1);
  for (const { x } of SPOTLIGHTS) drawLamp(p, x);
  drawRing(p);
  return p.toSprite('stage-arena');
}
