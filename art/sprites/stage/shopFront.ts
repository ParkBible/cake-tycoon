import type { Rect } from '../../../src/ui/rect.ts';
import { arch, box, ellipse, polygon, union, type Mask } from '../../mask.ts';
import { SMALL_CROWN, SMALL_HEART } from '../../motifs.ts';
import type { Painter } from '../../painter.ts';
import { tone, type Material, type Tone } from '../../ramps.ts';
import {
  SCENE_COLORS,
  castShadow,
  drawCloud,
  drawFoliage,
  drawGlint,
  drawPaving,
  drawRoofTiles,
  raised,
  sunken,
} from '../../scenery.ts';
import type { SpriteSource } from '../../sprite.ts';
import { CUPCAKES, WINDOW_CAKES } from '../smallCakes.ts';
import { FLOOR_TOP, STAGE_WIDTH, createStagePainter } from './size.ts';

// 새로 문을 연 가게 앞. 차분한 골목 집들 사이에 분홍 성 하나가 서 있다.
// 눈길이 가게로 가게 둘레의 집은 흐린 색 두세 단계로만 그린다

const CENTER_X = STAGE_WIDTH / 2;
const SHOP = { left: 76, top: 13, width: 168 } as const;
/** 글자가 들어갈 빈 간판. src/scenes/story/stageLayout.ts의 SIGN_BOARD와 맞춘다 */
const SIGN: Rect = { left: 88, top: 17, width: 144, height: 15 };

// ── 하늘과 이웃집 ──

const CLOUDS = [
  [78, -72, 13],
  [150, -52, 10],
  [222, -78, 14],
  [30, -44, 11],
  [262, -36, 9],
  [6, 14, 9],
  [120, -14, 8],
  [286, 6, 8],
] as const;

/** 문 여는 날 날려 보낸 하트 풍선. 세로 화면에서만 보인다 */
const BALLOONS = [
  { x: 92, y: -24, material: 'red' },
  { x: 108, y: -46, material: 'rose' },
  { x: 124, y: -30, material: 'gold' },
  { x: 206, y: -34, material: 'rose' },
  { x: 222, y: -56, material: 'red' },
] as const;
const BALLOON = ['.33.33.', '3433332', '3333332', '3333322', '.33322.', '..322..', '...2...'];

function drawBalloons(p: Painter): void {
  for (const { x, y, material } of BALLOONS) {
    p.stroke(tone('cream', 4), [x + 3, y + 7], [x + 3, y + 10], [x + 4, y + 13], [x + 3, y + 16]);
    p.stamp(BALLOON, x, y, {
      2: tone(material, 1),
      3: tone(material, 2),
      4: tone(material, 4),
    });
  }
}

interface House {
  readonly left: number;
  readonly width: number;
  readonly eaves: number;
  readonly roofHeight: number;
  readonly wall: Material;
}
/** 화면 끝에 걸친 집은 도화지 밖까지 이어진다 */
const HOUSES: readonly House[] = [
  { left: -14, width: 44, eaves: 36, roofHeight: 20, wall: 'stone' },
  { left: 26, width: 34, eaves: 46, roofHeight: 16, wall: 'haze' },
  { left: 262, width: 36, eaves: 40, roofHeight: 18, wall: 'haze' },
  { left: 296, width: 44, eaves: 32, roofHeight: 20, wall: 'stone' },
];

function drawHouse(p: Painter, { left, width, eaves, roofHeight, wall }: House): void {
  const center = left + width / 2;
  p.rect(left + width - 12, eaves - roofHeight - 1, 5, 12, tone('haze', 2))
    .rect(left + width - 13, eaves - roofHeight - 3, 7, 2, tone('haze', 1))
    .rect(left, eaves, width, FLOOR_TOP - eaves, tone(wall, 3))
    .rect(left + width - 3, eaves, 3, FLOOR_TOP - eaves, tone(wall, 2));
  const roof = polygon(
    [center - 5, eaves - roofHeight],
    [center + 5, eaves - roofHeight],
    [left + width + 4, eaves],
    [left - 4, eaves],
  );
  const ridge = eaves - roofHeight;
  drawRoofTiles(p, roof, 'haze', (x, y) => (x < center + 2 + (y - ridge) * 0.45 ? 2 : 1));
  p.rect(left - 4, eaves, width + 8, 2, tone('haze', 3));
  castShadow(p, { left, top: eaves + 2, width, height: 2 });
  for (let y = eaves + 8; y + 12 < FLOOR_TOP - 4; y += 18) {
    for (const x of [left + 7, left + width - 16]) {
      p.rect(x - 1, y - 1, 11, 13, tone(wall, 4))
        .rect(x, y, 9, 10, tone('sky', 2))
        .rect(x, y, 9, 2, tone('sky', 1))
        .rect(x + 4, y, 1, 10, tone(wall, 4))
        .rect(x, y + 5, 9, 1, tone(wall, 4))
        .rect(x - 2, y + 12, 13, 1, tone(wall, 2));
    }
  }
}

// ── 가게 몸통 ──

function drawWall(p: Painter): void {
  const { left, top, width } = SHOP;
  p.rect(left, top, width, FLOOR_TOP - top, tone('rose', 3));
  // 드문드문 드러난 벽돌
  for (const [x, y] of [
    [138, 52],
    [178, 58],
    [134, 66],
    [181, 72],
    [84, 60],
    [234, 66],
    [83, 72],
  ] as const) {
    p.rect(x, y, 6, 1, tone('rose', 2)).rect(x + 3, y + 3, 5, 1, tone('rose', 2));
  }
  // 돌로 쌓은 밑단
  for (let x = left; x < left + width; x += 12) {
    raised(p, { left: x, top: FLOOR_TOP - 6, width: 12, height: 6 }, 'cream', 3);
  }

  const roof = polygon([92, 0], [228, 0], [246, SHOP.top], [74, SHOP.top]);
  drawRoofTiles(p, roof, 'berry', (x, y) => (x < 214 + y * 0.8 ? 3 : 2));
  raised(p, { left: 72, top: SHOP.top - 1, width: 176, height: 4 }, 'cream');
  castShadow(p, { left: left, top: SHOP.top + 3, width, height: 2 });
}

function drawSign(p: Painter): void {
  const { left, top, width, height } = SIGN;
  castShadow(p, { left: left - 2, top: top + height + 3, width: width + 7, height: 2 });
  raised(p, { left: left - 3, top: top - 3, width: width + 6, height: height + 6 }, 'gold', 2);
  sunken(p, { left: left - 1, top: top - 1, width: width + 2, height: height + 2 }, 'gold', 1);
  p.rect(left, top, width, height, tone('cream', 4));
  for (const x of [left - 5, left + width + 1]) {
    for (const y of [top - 5, top + height + 1]) {
      p.cel(ellipse(x + 2, y + 2, 2.6), 'gold', { line: 1 });
    }
  }
  p.stamp(SMALL_CROWN, CENTER_X - 7, top - 11, SCENE_COLORS);
}

const AWNING = { left: 80, right: 240, top: 37, height: 8, stripe: 8 } as const;

/** 앞으로 기운 줄무늬 차양. 끝은 둥글게 말려 있고 벽에 그림자를 드리운다 */
function drawAwning(p: Painter): void {
  const { left, right, top, height, stripe } = AWNING;
  castShadow(p, { left: left + 1, top: top + height + 3, width: right - left, height: 4 });
  for (let x = left; x < right; x += stripe) {
    const isPink = ((x - left) / stripe) % 2 === 0;
    const material: Material = isPink ? 'rose' : 'cream';
    const base: Tone = isPink ? 2 : 4;
    const shade: Tone = isPink ? 1 : 2;
    p.rect(x, top, stripe, height, tone(material, base));
    if (isPink) p.rect(x, top + 1, stripe, 2, tone('rose', 3));
    p.rect(x, top + height - 1, stripe, 1, tone(material, isPink ? 1 : 3))
      .rect(x, top + height, stripe, 2, tone(material, base))
      .rect(x + 1, top + height + 2, stripe - 2, 1, tone(material, base))
      .rect(x + 2, top + height + 3, stripe - 4, 1, tone(material, shade))
      .set(x, top + height + 1, tone(material, shade))
      .set(x + stripe - 1, top + height + 1, tone(material, shade))
      .set(x + 1, top + height + 2, tone(material, shade))
      .set(x + stripe - 2, top + height + 2, tone(material, shade));
  }
  raised(p, { left: left - 1, top: top - 1, width: right - left + 2, height: 2 }, 'gold', 2);
}

// ── 진열창 ──

function drawDisplayWindow(p: Painter, left: number): void {
  const glass: Rect = { left, top: 53, width: 36, height: 23 };
  const { top, width, height } = glass;
  raised(p, { left: left - 4, top: top - 4, width: width + 8, height: height + 8 }, 'cream');
  sunken(p, { left: left - 1, top: top - 1, width: width + 2, height: height + 2 }, 'gold', 2);
  p.rect(left, top, width, height, tone('gold', 4))
    .rect(left, top, width, 3, tone('cream', 2))
    .rect(left, top, 2, height, tone('cream', 2));
  // 위 칸에는 컵케이크, 아래 칸에는 홀케이크
  p.rect(left, top + 9, width, 1, tone('caramel', 3)).rect(
    left,
    top + 10,
    width,
    1,
    tone('caramel', 2),
  );
  CUPCAKES.forEach((cake, i) =>
    p.stamp(cake, left + 2 + i * 8 + (i > 1 ? 1 : 0), top + 4, SCENE_COLORS),
  );
  p.rect(left, top + height - 2, width, 2, tone('cream', 4));
  WINDOW_CAKES.forEach((cake, i) => {
    const x = left + 4 + i * 16;
    p.stamp(cake, x, top + height - 2 - cake.length, SCENE_COLORS)
      .rect(x, top + height - 2, 12, 1, tone('silver', 3))
      .rect(x + 1, top + height - 1, 10, 1, tone('silver', 2));
  });
  // 창 위쪽에 늘어뜨린 레이스
  for (let x = left; x < left + width; x += 4) {
    p.rect(x, top, 4, 2, tone('cream', 4)).rect(x + 1, top + 2, 2, 1, tone('cream', 4));
  }
  drawGlint(p, glass, left + 15);
  raised(p, { left: left - 6, top: top + height + 3, width: width + 12, height: 3 }, 'cream');
  castShadow(p, { left: left - 5, top: top + height + 6, width: width + 11, height: 1 });
}

function drawDoor(p: Painter): void {
  const width = 30;
  const left = CENTER_X - width / 2;
  const top = 51;
  const height = FLOOR_TOP - top;
  p.cel(arch(left - 5, top - 3, width + 10, height + 9), 'cream', { line: 1 });
  p.fill(arch(left - 2, top, width + 4, height + 3), tone('gold', 1));
  const door = arch(left, top + 1, width, height + 2);
  p.fill(door, tone('berry', 2));
  // 두 짝 문. 왼쪽 짝이 빛을 더 받는다
  const glass = arch(left + 4, top + 5, width - 8, 21);
  p.fill(glass, tone('gold', 4));
  p.fill(arch(left + 5, top + 6, width - 10, 5), tone('cream', 2));
  p.stamp(SMALL_HEART, CENTER_X - 9, top + 14, SCENE_COLORS);
  p.stamp(SMALL_HEART, CENTER_X + 4, top + 14, SCENE_COLORS);
  drawGlint(p, { left: left + 4, top: top + 9, width: width - 8, height: 14 }, left + 14);
  p.rect(left + 4, top + 25, width - 8, 1, tone('gold', 1));
  for (const x of [left + 4, left + 17]) {
    sunken(p, { left: x, top: top + 28, width: 9, height: 5 }, 'berry', 2);
  }
  p.rect(CENTER_X - 1, top + 1, 1, height + 2, tone('berry', 1))
    .rect(CENTER_X, top + 1, 1, height + 2, tone('berry', 3))
    .rect(CENTER_X - 4, top + 23, 2, 4, tone('gold', 3))
    .rect(CENTER_X + 2, top + 23, 2, 4, tone('gold', 3));
  // 문 앞 계단 두 칸
  raised(p, { left: left - 7, top: FLOOR_TOP, width: width + 14, height: 4 }, 'cream');
  raised(p, { left: left - 11, top: FLOOR_TOP + 4, width: width + 22, height: 4 }, 'cream');
  p.rect(left - 6, FLOOR_TOP + 1, width + 12, 1, tone('cream', 4)).rect(
    left - 10,
    FLOOR_TOP + 5,
    width + 20,
    1,
    tone('cream', 4),
  );
}

/** 문 옆의 작은 벽등 */
const WALL_LAMP = ['..B..', '.BGB.', 'BgygB', 'BgycB', 'BgygB', '.BGB.', '..B..'];

// ── 양 끝의 탑 ──

const FLOWER_BOX = [
  '..p...r...p..',
  '.pwp.rwr.pwp.',
  '.lpLlLrlLlpL.',
  'lLlflLlLflLlf',
  'nnnnnnnnnnnnN',
  'nNNNNNNNNNNNB',
  '.BBBBBBBBBBB.',
];

function drawTower(p: Painter, centerX: number): void {
  const half = 13;
  const eaves = 27;
  // 둥근 기둥. 왼쪽 앞이 가장 밝다
  for (let dx = -half; dx <= half; dx++) {
    const face: Tone = dx < -9 ? 3 : dx < 3 ? 4 : dx < 9 ? 3 : 2;
    p.rect(centerX + dx, eaves, 1, FLOOR_TOP - eaves, tone('rose', face));
  }
  for (let y = FLOOR_TOP - 6; y < FLOOR_TOP; y++) {
    for (let dx = -half - 1; dx <= half + 1; dx++) {
      p.set(centerX + dx, y, tone('cream', y === FLOOR_TOP - 6 ? 4 : dx < 6 ? 3 : 2));
    }
  }
  castShadow(p, { left: centerX - half, top: eaves + 3, width: half * 2 + 1, height: 2 });

  // 끝이 살짝 들린 고깔 지붕
  const roofTop = 4;
  const roof = {
    bounds: { left: centerX - 17, top: roofTop, right: centerX + 18, bottom: eaves },
    has: (x: number, y: number) =>
      y >= roofTop &&
      y < eaves &&
      Math.abs(x - centerX) <= ((y - roofTop) / (eaves - roofTop)) ** 1.25 * 16 + 0.5,
  };
  drawRoofTiles(p, roof, 'berry', (x) => (x < centerX - 3 ? 3 : x < centerX + 5 ? 2 : 1));
  raised(p, { left: centerX - 17, top: eaves, width: 35, height: 3 }, 'cream');
  p.rect(centerX, -1, 1, 6, tone('gold', 1)).stamp(
    ['PPPp..', 'PPPPPp', 'oPPP..', 'oo....'],
    centerX + 1,
    -1,
    SCENE_COLORS,
  );

  p.cel(arch(centerX - 7, eaves + 8, 15, 21), 'cream', { line: 2 });
  p.fill(arch(centerX - 4, eaves + 11, 9, 17), tone('sky', 1));
  p.fill(arch(centerX - 3, eaves + 13, 7, 14), tone('sky', 2));
  drawGlint(p, { left: centerX - 3, top: eaves + 14, width: 7, height: 13 }, centerX + 4);
  p.rect(centerX, eaves + 11, 1, 17, tone('cream', 4)).rect(
    centerX - 4,
    eaves + 19,
    9,
    1,
    tone('cream', 4),
  );
  p.stamp(FLOWER_BOX, centerX - 6, eaves + 24, SCENE_COLORS);
  castShadow(p, { left: centerX - 5, top: eaves + 31, width: 12, height: 2 });
  p.stamp(SMALL_HEART, centerX - 2, eaves + 38, SCENE_COLORS);
}

// ── 골목의 소품 ──

/** 동그랗게 다듬은 나무 화분 */
function drawTopiary(p: Painter, centerX: number, bottom: number): void {
  castShadow(p, { left: centerX - 4, top: bottom - 1, width: 13, height: 2 });
  p.rect(centerX - 1, bottom - 17, 2, 9, tone('choco', 2));
  drawFoliage(p, [[centerX, bottom - 13, 5.4]]);
  drawFoliage(p, [[centerX, bottom - 22, 4.2]]);
  p.stamp(['p.', 'pP'], centerX - 3, bottom - 14, SCENE_COLORS).stamp(
    ['p'],
    centerX + 2,
    bottom - 16,
    SCENE_COLORS,
  );
  p.cel(
    polygon(
      [centerX - 5, bottom - 9],
      [centerX + 5, bottom - 9],
      [centerX + 4, bottom],
      [centerX - 4, bottom],
    ),
    'rose',
    {
      line: 1,
      shade: box(centerX + 1, bottom - 9, 5, 9),
    },
  );
  raised(p, { left: centerX - 6, top: bottom - 10, width: 12, height: 3 }, 'cream');
}

/** 분필로 오늘의 케이크를 그려 둔 입간판 */
const STANDING_SIGN = [
  '....................',
  '..kkkkkkkkkkkkkkkk..',
  '..khhhhhhhhhhhhhhK..',
  '..khffffffffffffhK..',
  '..khfffffpffffffhK..',
  '..khffffcccfffffhK..',
  '..khfffcccccffffhK..',
  '..khfffggcggffffhK..',
  '..khfffgggggffffhK..',
  '..khffffffffffffhK..',
  '..khffcccfccccffhK..',
  '..khffffffffffffhK..',
  '..khffccccfcccffhK..',
  '..khffffffffffffhK..',
  '..khhhhhhhhhhhhhhK..',
  '..kKKKKKKKKKKKKKKK..',
  '.kk..............KK.',
  '.kk..............KK.',
];

/** 등받이가 있는 나무 벤치 */
function drawBench(p: Painter, left: number, bottom: number): void {
  const width = 42;
  castShadow(p, { left: left + 1, top: bottom - 2, width: width + 3, height: 3 });
  for (const x of [left + 3, left + width - 6]) {
    p.rect(x, bottom - 20, 3, 20, tone('night', 2)).rect(x, bottom - 20, 1, 20, tone('night', 3));
  }
  for (const y of [bottom - 20, bottom - 15]) {
    raised(p, { left, top: y, width, height: 4 }, 'caramel');
  }
  raised(p, { left: left - 1, top: bottom - 9, width: width + 2, height: 3 }, 'caramel');
  p.rect(left - 1, bottom - 6, width + 2, 2, tone('caramel', 1));
}

function drawStreetLamp(p: Painter, centerX: number, bottom: number): void {
  castShadow(p, { left: centerX - 3, top: bottom - 1, width: 11, height: 2 });
  p.rect(centerX - 1, bottom - 60, 3, 58, tone('night', 2))
    .rect(centerX - 1, bottom - 60, 1, 58, tone('night', 3))
    .rect(centerX - 3, bottom - 4, 7, 4, tone('night', 2))
    .rect(centerX - 2, bottom - 30, 5, 2, tone('night', 3));
  const glass = polygon(
    [centerX - 5, bottom - 73],
    [centerX + 6, bottom - 73],
    [centerX + 4, bottom - 61],
    [centerX - 3, bottom - 61],
  );
  p.cel(glass, 'gold', { base: 4, line: 1, shade: box(centerX + 2, bottom - 74, 6, 14) });
  p.rect(centerX - 6, bottom - 75, 13, 2, tone('night', 2))
    .rect(centerX - 4, bottom - 77, 9, 2, tone('night', 3))
    .rect(centerX - 1, bottom - 79, 3, 2, tone('night', 2));
}

/** 줄 사이가 앞으로 올수록 넓어진다 */
const PAVING_ROWS = [84, 89, 95, 102, 110, 120, 132, 146, 163, 183, 206, 232] as const;

const pathMask = (halfAtDoor: number, halfAtFront: number): Mask =>
  polygon(
    [CENTER_X - halfAtDoor, FLOOR_TOP],
    [CENTER_X + halfAtDoor, FLOOR_TOP],
    [CENTER_X + halfAtFront, PAVING_ROWS[PAVING_ROWS.length - 1] ?? FLOOR_TOP],
    [CENTER_X - halfAtFront, PAVING_ROWS[PAVING_ROWS.length - 1] ?? FLOOR_TOP],
  );

function drawStreet(p: Painter): void {
  drawPaving(p, { left: 0, right: STAGE_WIDTH, rows: PAVING_ROWS, material: 'stone' });
  // 문에서 앞으로 넓어지는 크림색 돌길. 양옆에 분홍 돌을 둘렀다
  p.repaint(pathMask(26, 98), 'stone', 'rose').repaint(pathMask(22, 82), 'rose', 'cream');
  p.rect(0, FLOOR_TOP, STAGE_WIDTH, 1, tone('stone', 1));
  castShadow(p, { left: SHOP.left - 22, top: FLOOR_TOP + 1, width: SHOP.width + 44, height: 3 });
}

export function drawShopFront(): SpriteSource {
  const p = createStagePainter(tone('sky', 2));
  p.fill(
    union(ellipse(40, 60, 90, 34), ellipse(170, 60, 90, 44), ellipse(300, 60, 80, 36)),
    tone('sky', 3),
  );
  for (const [left, bottom, size] of CLOUDS) drawCloud(p, left, bottom, size);
  drawBalloons(p);
  for (const house of HOUSES) drawHouse(p, house);
  drawStreet(p);

  drawFoliage(
    p,
    [
      [52, 70, 9],
      [44, 76, 9],
      [58, 78, 7],
    ],
    'sage',
  );
  drawFoliage(
    p,
    [
      [266, 74, 8],
      [272, 79, 7],
    ],
    'sage',
  );
  drawWall(p);
  drawAwning(p);
  drawSign(p);
  drawDisplayWindow(p, 92);
  drawDisplayWindow(p, 192);
  drawDoor(p);
  for (const x of [134, 181]) p.stamp(WALL_LAMP, x, 53, SCENE_COLORS);
  drawTower(p, SHOP.left - 8);
  drawTower(p, SHOP.left + SHOP.width + 8);

  drawStreetLamp(p, 38, 100);
  drawBench(p, 268, 104);
  drawStreetLamp(p, 312, 106);
  drawTopiary(p, 130, 93);
  drawTopiary(p, 190, 93);
  castShadow(p, { left: 104, top: 101, width: 20, height: 2 });
  p.stamp(STANDING_SIGN, 101, 85, SCENE_COLORS);
  return p.toSprite('stage-shop-front');
}
