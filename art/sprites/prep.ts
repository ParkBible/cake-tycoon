import {
  CUTS,
  DIRECTIONS,
  LEMON_SHADES,
  WHISK,
  ZEST,
  type Cut,
  type Direction,
  type LemonShade,
} from '../../src/data/alley/prep.ts';
import { blob, both, box, ellipse, polygon, shifted, union, without, type Mask } from '../mask.ts';
import { Painter } from '../painter.ts';
import { tone } from '../ramps.ts';
import { scatter } from '../scenery.ts';
import type { SpriteSource } from '../sprite.ts';

// 문 열기 전에 재료를 손질하는 놀이의 그림. 놀이판 위에 원래 크기로 놓는다

// ── 크림 젓기 ──

const BOWL = { width: 132, height: 92, centerX: 66, rimY: 32 } as const;

/** 저은 자국. 묽을 때는 잔물결이 군데군데 끊기고, 되직해질수록 골이 이어지고 깊어진다 */
function drawSwirl(p: Painter, cream: Mask, thickness: number): void {
  const { centerX: x, rimY: y } = BOWL;
  [45, 33, 21, 9].forEach((rx, i) => {
    const ry = rx * 0.36;
    const depth = Math.max(1, thickness);
    const ring = without(ellipse(x, y, rx, ry), ellipse(x, y - 0.5, rx - 1.3 * depth, ry - depth));
    const isSeen = (px: number): boolean => thickness > 0 || scatter(px >> 3, i) > 0.5;
    if (thickness > 1) p.fill(both(shifted(ring, 0, 2), cream), tone('silver', 4));
    const groove = thickness > 0 ? tone('cream', 2) : tone('cream', 3);
    p.fill({ ...ring, has: (px, py) => ring.has(px, py) && isSeen(px) }, groove);
  });
}

/** 다 저은 크림. 가운데에 뾰족한 뿔이 섰다 */
function drawPeak(p: Painter): void {
  const { centerX: x, rimY: y } = BOWL;
  const mound = blob(
    [x - 40, y + 2],
    [x - 28, y - 9],
    [x - 14, y - 13],
    [x - 5, y - 22],
    [x + 4, y - 31],
    [x + 5, y - 24],
    [x + 13, y - 13],
    [x + 28, y - 9],
    [x + 40, y + 2],
    [x + 20, y + 11],
    [x - 20, y + 11],
  );
  p.cel(mound, 'cream', {
    base: 4,
    line: 2,
    shade: polygon([x + 6, y - 30], [x + 60, y - 10], [x + 60, y + 20], [x + 4, y + 14]),
  });
  for (const [dx, dy, width] of [
    [-24, -1, 40],
    [-14, -9, 24],
    [-20, 6, 34],
  ] as const) {
    p.stroke(
      tone('cream', 2),
      [x + dx, y + dy],
      [x + dx + width / 2, y + dy + 3],
      [x + dx + width, y + dy - 1],
    );
  }
}

/** 위에서 비스듬히 내려다본 볼. thickness는 크림이 몇 단계나 되직해졌는지 */
function drawBowl(thickness: number): SpriteSource {
  const { width, height, centerX: x, rimY: y } = BOWL;
  const p = new Painter(width, height);
  const body = polygon(
    [x - 60, y],
    [x + 60, y],
    [x + 55, y + 22],
    [x + 42, y + 42],
    [x + 26, y + 53],
    [x - 26, y + 53],
    [x - 42, y + 42],
    [x - 55, y + 22],
  );
  p.cel(box(x - 24, y + 50, 48, 7, 2), 'sage', { base: 2, line: 0 });
  p.cel(body, 'sage', {
    base: 3,
    line: 0,
    shade: polygon([x + 26, y], [x + 70, y], [x + 70, y + 60], [x - 6, y + 60]),
  });
  p.fill(both(body, box(0, y + 24, width, 3)), tone('gold', 2));
  p.fill(both(body, box(x - 44, y + 8, 3, 26)), tone('sage', 4));
  p.cel(ellipse(x, y, 61, 25), 'sage', { base: 4, line: 0 });
  p.fill(ellipse(x, y, 57, 21.5), tone('sage', 2));
  const cream = ellipse(x, y + 1.5, 54, 19);
  p.fill(cream, tone('cream', 4));
  p.fill(without(cream, ellipse(x - 1, y, 52, 17.5)), tone('cream', 2));
  drawSwirl(p, cream, thickness);
  if (thickness === WHISK.paces.length) drawPeak(p);
  return p.toSprite(`prep-bowl-${thickness}`);
}

const WHISK_SIZE = { width: 27, height: 56 } as const;

/** 크림에 담근 거품기. 철사 사이로 크림이 비치고, 끝은 크림에 잠겨 보이지 않는다 */
function drawWhisk(): SpriteSource {
  const { width, height } = WHISK_SIZE;
  const p = new Painter(width, height);
  const x = 13;
  const balloon = (rx: number): Mask =>
    union(
      ellipse(x + 0.5, 50, rx, 13),
      polygon([x - rx * 0.6, 44], [x, 29], [x + 1, 29], [x + 1 + rx * 0.6, 44]),
    );
  const dip = ellipse(x + 0.5, 50, 13, 4);
  const dry = union(box(0, 0, width, 50, 0), dip);
  p.fill(without(ellipse(x + 0.5, 51, 13.5, 4.5), box(0, 0, width, 50, 0)), tone('cream', 2));
  p.fill(without(dip, box(0, 0, width, 50, 0)), tone('cream', 4));
  for (const rx of [12, 7, 2.5]) {
    const wire = without(balloon(rx), balloon(rx - 1.4));
    p.fill(both(wire, dry), tone('silver', rx === 12 ? 1 : 2));
  }
  p.stroke(tone('silver', 4), [x - 10, 46], [x - 10, 53]);
  p.cel(box(x - 3, 0, 7, 27, 3), 'berry', { base: 3, line: 1 });
  p.rect(x - 1, 3, 1, 19, tone('berry', 4));
  p.cel(box(x - 4, 23, 9, 6, 1), 'gold', { base: 3, line: 1 });
  return p.toSprite('prep-whisk');
}

/** 너무 빨리 저어서 튄 크림 */
function drawSpatter(): SpriteSource {
  const p = new Painter(176, 76);
  for (const [x, y, r] of [
    [14, 34, 6],
    [30, 12, 4],
    [6, 58, 3],
    [62, 8, 3],
    [112, 7, 4],
    [146, 18, 6],
    [162, 44, 5],
    [170, 64, 3],
    [40, 30, 2.5],
    [134, 38, 2.5],
  ] as const) {
    p.cel(ellipse(x, y, r, r * 0.86), 'cream', { base: 4, line: 1 });
  }
  return p.toSprite('prep-spatter');
}

// ── 레몬 껍질 갈기 ──

const GRATER = { width: 224, height: 52 } as const;

/** 눕혀 놓은 긴 강판. 레몬이 옆으로 오간다 */
function drawGrater(): SpriteSource {
  const { width, height } = GRATER;
  const p = new Painter(width, height);
  p.cel(box(0, 16, 40, 20, 8), 'berry', { base: 3, line: 1 });
  p.rect(7, 19, 26, 2, tone('berry', 4));
  p.cel(box(32, 4, width - 32, 44, 5), 'silver', {
    base: 3,
    line: 0,
    shade: box(32, 40, width, 10),
  });
  p.rect(38, 7, width - 46, 1, tone('silver', 4));
  for (let row = 0; row < 4; row++) {
    for (let x = 44 + (row % 2) * 5; x < width - 12; x += 10) {
      const y = 12 + row * 8;
      p.rect(x, y, 5, 3, tone('silver', 1))
        .rect(x, y, 5, 1, tone('silver', 0))
        .rect(x, y + 3, 5, 1, tone('silver', 4));
    }
  }
  return p.toSprite('prep-grater');
}

const LEMON = { width: 64, height: 50 } as const;
const LEMON_BODY = blob(
  [1, 25],
  [8, 18],
  [20, 6],
  [36, 4],
  [50, 11],
  [57, 20],
  [63, 25],
  [57, 31],
  [49, 40],
  [34, 46],
  [18, 43],
  [8, 32],
);
/** 강판에 닿아 갈리는 면 */
const LEMON_FACE = ellipse(31, 26, 19, 14);

/** 갈수록 노란 껍질이 벗겨지는 레몬. 가운데 면의 빛깔이 곧 놀이의 답이다 */
function drawLemon(shade: LemonShade): SpriteSource {
  const { width, height } = LEMON;
  const p = new Painter(width, height);
  p.cel(LEMON_BODY, 'gold', {
    base: 3,
    line: 0,
    shade: polygon([34, 50], [64, 50], [64, 14], [52, 22], [44, 36]),
  });
  for (let y = 8; y < 44; y += 4) {
    for (let x = 10 + ((y >> 2) % 2) * 3; x < 56; x += 6) {
      if (both(LEMON_BODY, shifted(LEMON_BODY, -2, -2)).has(x, y)) p.set(x, y, tone('gold', 2));
    }
  }
  p.fill(ellipse(18, 14, 5, 2.4), tone('gold', 4));
  if (shade === 'yellow') return p.toSprite('prep-lemon-yellow');
  if (shade === 'fading') {
    // 껍질이 얇아지면서 밝은 줄이 생긴다
    for (let y = 15; y < 38; y += 3) {
      const row = both(LEMON_FACE, box(14 + (y % 4), y, 32, 1));
      p.fill(row, tone('gold', 4));
    }
    return p.toSprite('prep-lemon-fading');
  }
  p.fill(LEMON_FACE, tone('gold', shade === 'ready' ? 4 : 2));
  if (shade === 'ready') {
    p.fill(without(LEMON_FACE, ellipse(31, 25, 18, 13)), tone('gold', 2));
    for (const [x, y] of [
      [22, 21],
      [34, 18],
      [40, 27],
      [28, 31],
      [36, 35],
    ] as const) {
      p.rect(x, y, 4, 1, tone('cream', 4));
    }
    return p.toSprite('prep-lemon-ready');
  }
  p.fill(ellipse(31, 26, 18, 13), tone('silver', 4));
  for (const [x, y, w] of [
    [20, 21, 9],
    [33, 18, 8],
    [24, 28, 14],
    [36, 33, 7],
    [22, 34, 6],
  ] as const) {
    p.rect(x, y, w, 1, tone('silver', 2));
  }
  return p.toSprite('prep-lemon-pith');
}

const PILE = { width: 72, height: 24 } as const;

/** 강판 아래 쌓이는 레몬 껍질 가루. faces는 다 간 면의 수 */
function drawPile(faces: number): SpriteSource {
  const { width, height } = PILE;
  const p = new Painter(width, height);
  p.cel(ellipse(width / 2, 19, 35, 4.6), 'cream', { base: 4, line: 1 });
  const rise = faces * 5;
  if (faces > 0) {
    const halfWidth = 12 + faces * 5;
    const heap = polygon(
      [36 - halfWidth, 19],
      [36 - halfWidth / 2, 19 - rise * 0.7],
      [36, 19 - rise],
      [36 + halfWidth / 2, 19 - rise * 0.6],
      [36 + halfWidth, 19],
      [36, 21],
    );
    p.cel(heap, 'gold', { base: 3, line: 1 });
    for (let y = 19 - rise; y < 20; y++) {
      for (let x = 36 - halfWidth; x < 36 + halfWidth; x++) {
        if (heap.has(x - 1, y) && heap.has(x + 1, y) && heap.has(x, y - 1)) {
          const speck = scatter(x, y, 3);
          if (speck < 0.16) p.set(x, y, tone('gold', 4));
          else if (speck > 0.86) p.set(x, y, tone('gold', 2));
        }
      }
    }
  }
  return p.toSprite(`prep-zest-${faces}`);
}

// ── 딸기 썰기 ──

const BOARD = { width: 188, height: 104 } as const;

/** 나무 도마. 오른쪽에 칼이 놓여 있다 */
function drawBoard(): SpriteSource {
  const { width, height } = BOARD;
  const p = new Painter(width, height);
  const plank = box(0, 0, width - 16, height, 9);
  p.cel(plank, 'caramel', { base: 3, line: 0, shade: box(0, height - 7, width, 7) });
  p.fill(both(plank, box(4, 2, width - 26, 1)), tone('caramel', 4));
  for (const [x, y, length] of [
    [14, 14, 60],
    [96, 18, 52],
    [8, 38, 30],
    [118, 46, 40],
    [16, 66, 44],
    [70, 84, 72],
    [10, 90, 34],
  ] as const) {
    p.rect(x, y, length, 1, tone('caramel', 2));
  }
  // 도마에 오려 낸 하트 구멍
  p.stamp(['.kk.kk.', 'kkkkkkk', 'kkkkkkk', '.kkkkk.', '..kkk..', '...k...'], 9, 74, {
    k: tone('caramel', 1),
  });
  p.cel(polygon([176, 14], [184, 20], [186, 62], [176, 62]), 'silver', { base: 4, line: 1 });
  p.rect(183, 26, 1, 34, tone('silver', 2));
  p.cel(box(175, 61, 12, 34, 4), 'berry', { base: 2, line: 0 });
  p.rect(178, 66, 2, 22, tone('berry', 4));
  return p.toSprite('prep-board');
}

const BERRY_SIZE = 56;
const HALF = BERRY_SIZE / 2;

/** 뾰족한 끝이 아래로 간 모양을 그 방향으로 돌린다. 빛은 돌린 뒤에 칠해서 늘 왼쪽 위에서 온다 */
function pointing(direction: Direction, mask: Mask): Mask {
  const toDown = {
    down: (x: number, y: number) => [x, y],
    up: (x: number, y: number) => [x, BERRY_SIZE - 1 - y],
    right: (x: number, y: number) => [y, x],
    left: (x: number, y: number) => [y, BERRY_SIZE - 1 - x],
  } as const satisfies Record<Direction, (x: number, y: number) => readonly [number, number]>;
  return {
    bounds: { left: 0, top: 0, right: BERRY_SIZE, bottom: BERRY_SIZE },
    has: (x, y) => mask.has(...toDown[direction](x, y)),
  };
}

const BERRY_BODY = blob(
  [HALF, 12],
  [15, 12],
  [10, 21],
  [14, 34],
  [21, 45],
  [HALF, 51],
  [35, 45],
  [42, 34],
  [46, 21],
  [41, 12],
);
const BERRY_LEAVES = union(
  polygon([HALF - 2, 5], [HALF + 2, 5], [HALF + 3, 13], [HALF - 3, 13]),
  polygon([12, 11], [23, 8], [HALF, 15], [19, 18]),
  polygon([44, 11], [33, 8], [HALF, 15], [37, 18]),
  polygon([22, 10], [34, 10], [HALF, 22]),
);
const BERRY_SEEDS = [
  [18, 23],
  [28, 26],
  [38, 23],
  [22, 32],
  [34, 32],
  [28, 39],
] as const;

function paintBerry(p: Painter, tip: Direction): void {
  const body = pointing(tip, BERRY_BODY);
  p.cel(body, 'red', { base: 2, line: 0, shade: without(body, shifted(body, -5, -5)) });
  p.fill(both(ellipse(20, 23, 3.4, 6), shifted(body, 3, 3)), tone('red', 3));
  for (const [x, y] of BERRY_SEEDS) {
    p.fill(pointing(tip, box(x, y, 2, 2)), tone('gold', 4));
  }
  p.cel(pointing(tip, BERRY_LEAVES), 'leaf', { base: 2, line: 0 });
}

/** 갈라진 두 조각이 벌어지는 정도. 삐뚤게 썰면 한쪽만 크고 어긋난다 */
const CUT_SHAPES = {
  sliced: { splitX: HALF, gap: 5, slip: 0 },
  crooked: { splitX: HALF - 8, gap: 5, slip: 6 },
} as const satisfies Record<Cut, { splitX: number; gap: number; slip: number }>;

/** 썰린 딸기. 단면에 하얀 심이 보인다 */
function drawCutBerry(tip: Direction, cut: Cut): SpriteSource {
  const { splitX, gap, slip } = CUT_SHAPES[cut];
  const p = new Painter(BERRY_SIZE, BERRY_SIZE);
  for (const side of [-1, 1] as const) {
    const part = box(side < 0 ? 0 : splitX, 0, side < 0 ? splitX : BERRY_SIZE, BERRY_SIZE);
    const [dx, dy] = [side * gap, side * slip * 0.5];
    const flesh = shifted(both(BERRY_BODY, part), dx, dy);
    const core = shifted(
      both(blob([HALF, 17], [20, 22], [23, 34], [HALF, 42], [33, 34], [36, 22]), part),
      dx,
      dy,
    );
    const leaves = shifted(both(BERRY_LEAVES, part), dx, dy);
    p.cel(pointing(tip, flesh), 'red', { base: 3, line: 0 });
    p.fill(pointing(tip, core), tone('rose', 4));
    p.fill(pointing(tip, both(core, shifted(core, side * -3, 0))), tone('cream', 4));
    p.cel(pointing(tip, leaves), 'leaf', { base: 2, line: 0 });
  }
  return p.toSprite(`prep-berry-${tip}-${cut}`);
}

function drawBerry(tip: Direction): SpriteSource {
  const p = new Painter(BERRY_SIZE, BERRY_SIZE);
  paintBerry(p, tip);
  return p.toSprite(`prep-berry-${tip}-whole`);
}

export const PREP_SPRITES: readonly SpriteSource[] = [
  ...Array.from({ length: WHISK.paces.length + 1 }, (_, thickness) => drawBowl(thickness)),
  drawWhisk(),
  drawSpatter(),
  drawGrater(),
  ...LEMON_SHADES.map(drawLemon),
  ...Array.from({ length: ZEST.faces.length + 1 }, (_, faces) => drawPile(faces)),
  drawBoard(),
  ...DIRECTIONS.flatMap((tip) => [drawBerry(tip), ...CUTS.map((cut) => drawCutBerry(tip, cut))]),
];
