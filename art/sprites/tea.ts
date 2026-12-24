import { TEA_SHADE_ENDS } from '../../src/data/alley/brewing.ts';
import { GLASS_STEPS } from '../../src/data/glass.ts';
import { both, box, ellipse, polygon } from '../mask.ts';
import { Painter } from '../painter.ts';
import { tone } from '../ramps.ts';
import { outlined, recolor, type SpriteSource } from '../sprite.ts';

// 찻집에서 우리는 차와, 가게에서 파는 냉차

/** 맹물부터 너무 우린 찻물까지. TEA_SHADE_ENDS와 차례가 같다 */
const SHADES = [
  tone('sky', 4),
  tone('gold', 4),
  tone('gold', 3),
  tone('gold', 2),
  tone('caramel', 2),
  tone('caramel', 1),
  tone('choco', 1),
] as const satisfies { readonly length: (typeof TEA_SHADE_ENDS)['length'] };

// ── 찻집 놀이 ──

const CUP = { width: 88, height: 60, centerX: 44, rimY: 18 } as const;
/** 물에 뜬 찻잎이 놓인 자리와 기울기 */
const LEAVES = [
  [28, 16, 1],
  [37, 21, -1],
  [48, 15, 1],
  [58, 19, -1],
  [44, 23, 1],
] as const;

/** 가까이서 내려다본 찻잔. 찻물 빛깔이 곧 놀이의 답이라 물을 넓게 보여 준다 */
function drawCup(shade: string, index: number): SpriteSource {
  const { width, height, centerX: x, rimY } = CUP;
  const p = new Painter(width, height);
  p.cel(ellipse(x, height - 7, 34, 6), 'caramel', { base: 3, line: 1 });
  p.fill(ellipse(x - 2, height - 8, 27, 3.4), tone('caramel', 4));
  p.cel(box(x - 11, height - 14, 22, 6, 1), 'cream', { base: 2, line: 0 });
  const body = polygon(
    [x - 34, rimY],
    [x + 34, rimY],
    [x + 29, rimY + 16],
    [x + 17, rimY + 29],
    [x - 17, rimY + 29],
    [x - 29, rimY + 16],
  );
  p.cel(body, 'cream', {
    base: 4,
    line: 0,
    shade: polygon([x + 14, 0], [88, 0], [88, 60], [x, 60]),
  });
  p.fill(both(body, box(0, rimY + 14, width, 4)), tone('sage', 2));
  p.cel(ellipse(x, rimY, 35, 12.5), 'cream', { base: 4, line: 0 });
  const water = ellipse(x, rimY + 1, 30.5, 9);
  p.fill(ellipse(x, rimY, 31.5, 10), tone('cream', 2));
  p.fill(water, shade);
  for (const [left, top, slope] of LEAVES) {
    p.stroke(tone('leaf', 1), [left, top], [left + 4, top + slope]);
    p.set(left + 1, top - 1, tone('leaf', 2)).set(left + 2, top - 1, tone('leaf', 2));
  }
  p.rect(x - 20, rimY - 5, 9, 1, tone('silver', 4)).rect(x - 9, rimY - 6, 4, 1, tone('silver', 4));
  return p.toSprite(`tea-cup-${index}`);
}

const STRIP = { width: 240, height: 16 } as const;

/** 옅은 물에서 진한 물까지 늘어놓은 색 견본. 빛깔마다의 폭이 그 빛깔로 머무는 시간이다 */
function drawStrip(): SpriteSource {
  const { width, height } = STRIP;
  const p = new Painter(width, height);
  SHADES.forEach((shade, i) => {
    const left = Math.round(width * (TEA_SHADE_ENDS[i - 1] ?? 0));
    p.rect(left, 0, width - left, height, shade);
  });
  return p.toSprite('tea-strip');
}

// ── 가게의 냉차 ──

/** 말풍선 속에 뜨는 냉차. 얼음과 빨대가 있어야 뜨거운 차로 보이지 않는다 */
const ICED_TEA = [
  '......................',
  '..............rr......',
  '.............rr.......',
  '............rr........',
  '...ggggggggrrggggg....',
  '...gtttttttrttttsg....',
  '...gtiiitttrttttsg....',
  '...gtiwittrriiitsg....',
  '...gtiiittrtiwitsg....',
  '...gttttttttiiitsg....',
  '...gtttiiittttttsg....',
  '....gttiwittttttg.....',
  '....gttiiitttttsg.....',
  '....gtttttttttTsg.....',
  '....gttttttttTTsg.....',
  '....gTTTTTTTTTTsg.....',
  '.....gTTTTTTTTsg......',
  '.....gggggggggg.......',
  '......................',
];
const ICED_TEA_COLORS = {
  g: tone('sky', 3),
  s: tone('caramel', 2),
  t: tone('gold', 2),
  T: tone('caramel', 2),
  i: tone('sky', 4),
  w: tone('silver', 4),
  r: tone('rose', 2),
} as const;

const GLASS = { width: 26, height: 34, floor: 30, ceiling: 6 } as const;

/** 잔 바닥부터 step번째 높이까지 냉차가 찬 잔. 얼음은 물 위에 뜬다 */
function drawGlass(step: number): SpriteSource {
  const { width, height, floor, ceiling } = GLASS;
  const p = new Painter(width, height);
  const inside = polygon([4, 3], [22, 3], [20, floor], [6, floor]);
  p.fill(polygon([2, 2], [24, 2], [21, floor + 2], [5, floor + 2]), tone('sky', 1));
  p.fill(inside, tone('sky', 4));
  const surface = Math.round(floor - ((floor - ceiling) * step) / GLASS_STEPS);
  if (step > 0) {
    p.fill(both(inside, box(0, surface, width, floor - surface)), tone('gold', 2));
    p.fill(both(inside, box(0, Math.max(surface, floor - 5), width, 5)), tone('caramel', 2));
    p.fill(both(inside, box(0, surface, width, 1)), tone('gold', 4));
  }
  const iceTop = Math.min(surface - 2, floor - 7);
  for (const [dx, dy] of [
    [7, 0],
    [13, 1],
  ] as const) {
    p.rect(dx, iceTop + dy, 6, 6, tone('sky', 3))
      .rect(dx, iceTop + dy, 6, 1, tone('silver', 4))
      .rect(dx, iceTop + dy, 1, 6, tone('silver', 4));
  }
  p.rect(5, 5, 1, floor - 9, tone('silver', 4));
  return p.toSprite(`tea-glass-${step}`);
}

/** 넘쳐서 옆으로 쓰러진 잔. 눌러서 치운다 */
function drawSpilledGlass(): SpriteSource {
  const { width, height } = GLASS;
  const p = new Painter(width, height);
  p.fill(ellipse(11, 30, 11, 3.4), tone('gold', 2)).fill(ellipse(9, 29, 7, 1.8), tone('gold', 4));
  p.fill(polygon([3, 12], [25, 15], [25, 28], [3, 31]), tone('sky', 1));
  p.fill(polygon([3, 14], [23, 17], [23, 26], [3, 29]), tone('sky', 4));
  p.fill(polygon([3, 23], [23, 23], [23, 26], [3, 29]), tone('gold', 2));
  p.rect(9, 17, 10, 1, tone('silver', 4));
  for (const [x, y] of [
    [0, 26],
    [8, 22],
  ] as const) {
    p.rect(x, y, 5, 5, tone('sky', 3)).rect(x, y, 5, 1, tone('silver', 4));
  }
  return p.toSprite('tea-glass-spilled');
}

const FLASK = { width: 30, height: 48 } as const;

/** 찻집에서 받아 온 통. 꼭지를 누르면 잔에 냉차가 떨어진다 */
function drawFlask(): SpriteSource {
  const { width, height } = FLASK;
  const p = new Painter(width, height);
  const body = box(3, 11, 20, 34, 3);
  p.cel(body, 'sage', { base: 3, line: 0, shade: box(17, 11, 6, 34) });
  p.rect(6, 14, 2, 26, tone('sage', 4));
  p.cel(box(6, 3, 14, 9, 2), 'sage', { base: 2, line: 0 });
  p.cel(box(9, 1, 8, 3, 1), 'caramel', { base: 3, line: 0 });
  p.rect(4, 21, 18, 13, tone('cream', 4)).rect(4, 33, 18, 1, tone('cream', 2));
  p.stamp(['.c..c...', '..c..c..', 'cccccc..', 'ccccccc.', 'cccccc..', '.cccc...'], 9, 24, {
    c: tone('sage', 1),
  });
  // 꼭지
  p.cel(box(22, 34, 6, 5, 1), 'gold', { base: 2, line: 0 });
  p.rect(25, 39, 2, 2, tone('gold', 1));
  return p.toSprite('tea-flask');
}

export const TEA_SPRITES: readonly SpriteSource[] = [
  ...SHADES.map(drawCup),
  drawStrip(),
  outlined('iced-tea', recolor(ICED_TEA, ICED_TEA_COLORS)),
  ...Array.from({ length: GLASS_STEPS + 1 }, (_, step) => drawGlass(step)),
  drawSpilledGlass(),
  drawFlask(),
];
