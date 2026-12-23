import type { Rect } from '../../../src/ui/rect.ts';
import { arch, box, ellipse, polygon, union, type Mask } from '../../mask.ts';
import { SMALL_HEART } from '../../motifs.ts';
import { Painter } from '../../painter.ts';
import { tone, type Material, type Tone } from '../../ramps.ts';
import {
  SCENE_COLORS,
  castShadow,
  drawCloud,
  drawFoliage,
  drawPaving,
  raised,
  scatter,
} from '../../scenery.ts';
import type { SpriteSource } from '../../sprite.ts';
import { STAGE_BOTTOM, STAGE_TOP, STAGE_WIDTH, createStagePainter } from './size.ts';

// 타이틀 배경. 다온이 꿈꾸던 공주님 성이 커다란 케이크로 서 있다. 사람과 로고는 화면에서 얹는다

const CENTER_X = STAGE_WIDTH / 2;
/** 풀밭이 시작하는 높이와 성이 땅에 닿는 높이 */
const HORIZON = 104;
const CASTLE = { width: 154, height: 82, bottom: 126 } as const;

// ── 케이크 성 ──

interface Tier extends Rect {
  readonly material: Material;
}

/** 케이크 한 층. 위에서 크림이 흘러내리고 아래에 크림 방울을 두른다 */
function drawTier(p: Painter, { material, ...rect }: Tier): void {
  const { left, top, width, height } = rect;
  p.cel(box(left, top, width, height), material, {
    line: 1,
    light: box(left + 1, top, 4, height),
    shade: box(left + width - 9, top, 9, height),
  });
  // 윗면과 흘러내린 크림
  p.rect(left + 1, top - 2, width - 2, 2, tone('cream', 4)).rect(
    left,
    top,
    width,
    4,
    tone('cream', 4),
  );
  const drips = [6, 3, 5, 2, 7, 4] as const;
  for (let x = 0, i = 0; x < width; x += 6, i++) {
    const length = drips[i % drips.length] ?? 4;
    const dripWidth = Math.min(5, width - x);
    p.rect(left + x, top + 4, dripWidth, length - 1, tone('cream', 4))
      .rect(left + x + 1, top + 3 + length, dripWidth - 2, 1, tone('cream', 4))
      .rect(left + x + 1, top + 4 + length, dripWidth - 2, 1, tone(material, 1))
      .rect(left + x + dripWidth - 1, top + 4, 1, length - 1, tone('cream', 3))
      .rect(left + x + dripWidth, top + 3, 1, 1, tone('cream', 2));
  }
  // 색색의 설탕 가루
  const sprinkles = ['red', 'gold', 'sage', 'lilac'] as const satisfies readonly Material[];
  for (let i = 0; i < width / 7; i++) {
    const x = left + 4 + Math.floor(scatter(i, top, 3) * (width - 10));
    const y = top + 12 + Math.floor(scatter(i, top, 5) * Math.max(1, height - 18));
    const sprinkle = sprinkles[i % sprinkles.length] ?? 'gold';
    if (p.get(x, y) === tone(material, 3)) p.rect(x, y, 2, 1, tone(sprinkle, 2));
  }
  for (let x = 0; x + 4 <= width; x += 4) {
    p.rect(left + x, top + height - 4, 4, 3, tone('cream', 4))
      .rect(left + x + 3, top + height - 4, 1, 3, tone('cream', 2))
      .set(left + x, top + height - 4, tone(material, 2))
      .rect(left + x, top + height - 1, 4, 1, tone('cream', 1));
  }
}

const TOWER = { half: 9, roofHeight: 22 } as const;

/** 아이스크림콘을 엎어 놓은 지붕을 얹은 탑 */
function drawTower(p: Painter, centerX: number, roofTop: number, bottom: number): void {
  const { half, roofHeight } = TOWER;
  const wallTop = roofTop + roofHeight;
  for (let dx = -half; dx <= half; dx++) {
    const face: Tone = dx < 3 ? 4 : dx < 6 ? 3 : 2;
    p.rect(centerX + dx, wallTop, 1, bottom - wallTop, tone('cream', face));
  }
  for (const x of [centerX - half, centerX + half]) {
    p.rect(x, wallTop, 1, bottom - wallTop, tone('cream', 1));
  }
  const cone = polygon(
    [centerX + 0.5, roofTop - 1],
    [centerX + half + 4, wallTop],
    [centerX - half - 3, wallTop],
  );
  drawWaffle(p, cone, centerX);
  // 콘 끝에서 흘러내린 딸기 크림
  p.cel(
    union(
      polygon([centerX + 0.5, roofTop - 3], [centerX + 6, roofTop + 9], [centerX - 5, roofTop + 9]),
      ellipse(centerX - 3, roofTop + 9, 2, 3),
      ellipse(centerX + 1, roofTop + 9, 2, 4),
      ellipse(centerX + 5, roofTop + 9, 1.6, 2.6),
    ),
    'rose',
    { base: 3, line: 1, light: box(centerX - 2, roofTop, 2, 6) },
  );
  raised(p, { left: centerX - half - 3, top: wallTop, width: half * 2 + 7, height: 3 }, 'rose', 3);
  castShadow(p, { left: centerX - half + 1, top: wallTop + 3, width: half * 2 - 1, height: 2 });

  p.fill(arch(centerX - 5, wallTop + 8, 11, 14), tone('rose', 2));
  p.fill(arch(centerX - 4, wallTop + 9, 9, 12), tone('gold', 1));
  p.fill(arch(centerX - 3, wallTop + 10, 7, 11), tone('gold', 3));
  p.rect(centerX, wallTop + 10, 1, 11, tone('gold', 1)).rect(
    centerX - 6,
    wallTop + 21,
    13,
    2,
    tone('rose', 2),
  );

  p.rect(centerX, roofTop - 11, 1, 9, tone('gold', 1)).stamp(
    ['rrrr..', 'rrrrrr', 'RrrrR.', 'RR....'],
    centerX + 1,
    roofTop - 11,
    SCENE_COLORS,
  );
}

/** 와플 무늬 고깔 */
function drawWaffle(p: Painter, cone: Mask, centerX: number): void {
  p.cel(cone, 'caramel', { base: 3, line: 0, shade: box(centerX + 3, -20, 20, 80) });
  const { left, top, right, bottom } = cone.bounds;
  for (let y = Math.floor(top) + 2; y < bottom - 1; y++) {
    for (let x = Math.floor(left) + 2; x < right - 2; x++) {
      const isInside = cone.has(x - 1, y) && cone.has(x + 1, y) && cone.has(x, y + 1);
      const isGroove = (x + y) % 5 === 0 || (((x - y) % 5) + 5) % 5 === 0;
      if (isInside && isGroove) p.tint(box(x, y, 1, 1), -1);
    }
  }
}

const STRAWBERRY = ['..lLl..', '.rlLrr.', 'rwrrrrR', 'rrrwrrR', 'rrrrrRR', '.rrwrR.', '..rRR..'];

function drawCastle(): Painter {
  const { width, height } = CASTLE;
  const p = new Painter(width, height);
  const center = width / 2;
  const base = height;
  drawTower(p, center - 54, 12, base - 21);
  drawTower(p, center + 53, 12, base - 21);
  drawTier(p, { left: center - 24, top: 23, width: 48, height: 19, material: 'rose' });
  drawTier(p, { left: center - 41, top: 42, width: 82, height: 19, material: 'gold' });
  drawTier(p, { left: center - 73, top: 59, width: 146, height: 23, material: 'rose' });
  for (const x of [-20, -10, 3, 13]) p.stamp(STRAWBERRY, center + x, 15, SCENE_COLORS);
  // 정문
  p.cel(arch(center - 13, base - 22, 26, 22), 'cream', { base: 4, line: 1 });
  p.fill(arch(center - 10, base - 19, 20, 19), tone('gold', 1));
  p.fill(arch(center - 9, base - 18, 18, 18), tone('berry', 2));
  p.rect(center - 1, base - 18, 1, 18, tone('berry', 0))
    .rect(center, base - 18, 1, 18, tone('berry', 3))
    .rect(center - 4, base - 9, 2, 3, tone('gold', 3))
    .rect(center + 3, base - 9, 2, 3, tone('gold', 3));
  p.fill(arch(center - 6, base - 14, 4, 5), tone('gold', 4)).fill(
    arch(center + 3, base - 14, 4, 5),
    tone('gold', 4),
  );
  for (const x of [-52, -32, 27, 47]) p.stamp(SMALL_HEART, center + x, base - 12, SCENE_COLORS);
  return p;
}

// ── 풀밭 ──

function drawTree(p: Painter, centerX: number, bottom: number, size: number): void {
  castShadow(p, { left: centerX - size + 2, top: bottom - 1, width: size * 2, height: 2 });
  p.rect(centerX - 1, bottom - 8, 3, 8, tone('choco', 2)).rect(
    centerX + 1,
    bottom - 8,
    1,
    8,
    tone('choco', 1),
  );
  drawFoliage(p, [
    [centerX - size * 0.45, bottom - 6 - size * 0.8, size * 0.7],
    [centerX + size * 0.5, bottom - 6 - size * 0.75, size * 0.66],
    [centerX, bottom - 7 - size * 1.5, size * 0.76],
  ]);
}

const FLOWERS = [
  {
    rows: ['.w.', 'wyw', '.w.'],
    places: [
      [8, 134],
      [58, 144],
      [262, 148],
      [306, 154],
      [30, 206],
    ],
  },
  {
    rows: ['.p.', 'pyp', '.P.'],
    places: [
      [34, 126],
      [72, 119],
      [284, 130],
      [246, 120],
      [292, 202],
    ],
  },
  {
    rows: ['r.r', 'rrr', '.L.'],
    places: [
      [24, 160],
      [292, 170],
      [10, 184],
      [312, 188],
    ],
  },
] as const;

function drawMeadow(p: Painter): void {
  // 멀리 보이는 언덕과 덤불. 뒤쪽일수록 흐리다
  p.fill(ellipse(60, 122, 110, 44), tone('sage', 4)).fill(
    ellipse(264, 122, 120, 48),
    tone('sage', 4),
  );
  for (let x = -4; x < STAGE_WIDTH + 8; x += 13) {
    const size = 5 + scatter(x, 0, 29) * 5;
    drawFoliage(p, [[x, HORIZON + 1, size]], 'sage');
  }
  p.rect(0, HORIZON + 2, STAGE_WIDTH, STAGE_BOTTOM - HORIZON - 2, tone('sage', 3)).rect(
    0,
    HORIZON + 2,
    STAGE_WIDTH,
    1,
    tone('sage', 2),
  );
  // 풀이 자란 자리
  for (let y = HORIZON + 4; y < STAGE_BOTTOM; y += 5) {
    for (let x = 3; x < STAGE_WIDTH; x += 9) {
      const chance = scatter(x, y, 23);
      const at = x + Math.floor(chance * 20);
      const down = Math.floor(scatter(x, y, 31) * 5);
      if (chance < 0.22) p.stamp(['l.l', '.l.'], at, y + down, { l: tone('sage', 2) });
      else if (chance > 0.86) p.rect(at, y + down, 4, 1, tone('sage', 4));
    }
  }
}

const PATH_ROWS = [126, 131, 137, 145, 155, 168, 184, 203, 226] as const;

const path = (extra: number): Mask =>
  polygon(
    [CENTER_X - 13 - extra, CASTLE.bottom],
    [CENTER_X + 13 + extra, CASTLE.bottom],
    [CENTER_X + 158 + extra * 3, STAGE_BOTTOM],
    [CENTER_X - 158 - extra * 3, STAGE_BOTTOM],
  );

/** 정문에서 앞으로 넓어지는 돌길. 가장자리에 분홍 돌을 둘렀다 */
function drawPath(p: Painter): void {
  const stones = createStagePainter(tone('cream', 3));
  drawPaving(stones, { left: 0, right: STAGE_WIDTH, rows: PATH_ROWS, material: 'cream' });
  const [edge, inside] = [path(3), path(0)];
  for (let y = CASTLE.bottom; y < STAGE_BOTTOM; y++) {
    for (let x = 0; x < STAGE_WIDTH; x++) {
      if (inside.has(x, y)) p.set(x, y, stones.get(x, y));
      else if (edge.has(x, y)) p.set(x, y, tone('rose', (x + y) % 9 < 1 ? 1 : 2));
    }
  }
  castShadow(p, {
    left: CENTER_X - CASTLE.width / 2 + 4,
    top: CASTLE.bottom,
    width: CASTLE.width,
    height: 3,
  });
}

const CLOUDS = [
  [60, -4, 14],
  [222, -26, 13],
  [190, 0, 8],
  [76, -80, 10],
  [226, -66, 9],
  [6, 66, 14],
  [272, 58, 15],
  [54, 78, 8],
  [238, 82, 7],
] as const;

function drawTitleBackdrop(): SpriteSource {
  const p = createStagePainter(tone('sky', 2));
  p.rect(0, STAGE_TOP, STAGE_WIDTH, 60, tone('sky', 2)).fill(
    union(ellipse(40, 96, 120, 60), ellipse(170, 96, 120, 74), ellipse(300, 96, 110, 56)),
    tone('sky', 3),
  );
  for (const [left, bottom, size] of CLOUDS) drawCloud(p, left, bottom, size);
  drawMeadow(p);
  drawTree(p, 15, 114, 9);
  drawTree(p, 42, 109, 7);
  drawTree(p, 274, 109, 7);
  drawTree(p, 303, 114, 9);
  drawPath(p);
  for (const { rows, places } of FLOWERS) {
    for (const [x, y] of places) p.stamp(rows, x, y, SCENE_COLORS);
  }
  p.draw(drawCastle(), CENTER_X - CASTLE.width / 2, CASTLE.bottom - CASTLE.height);
  // 성 앞에 동그랗게 깎아 심은 나무
  for (const x of [CENTER_X - 26, CENTER_X + 26]) {
    drawFoliage(p, [[x, CASTLE.bottom - 3, 5]]);
  }
  return p.toSprite('title-backdrop');
}

export const TITLE_BACKDROP: SpriteSource = drawTitleBackdrop();
