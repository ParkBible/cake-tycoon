import { ALLEY_PLACES, ALLEY_WIDTH } from '../../../src/data/alley/street.ts';
import { arch, box, ellipse, polygon, union } from '../../mask.ts';
import { Painter } from '../../painter.ts';
import { tone } from '../../ramps.ts';
import {
  SCENE_COLORS,
  castShadow,
  drawCloud,
  drawCurtain,
  drawFoliage,
  drawGlint,
  drawRoofTiles,
  raised,
  scatter,
  sunken,
} from '../../scenery.ts';
import { TRANSPARENT, type SpriteSource } from '../../sprite.ts';
import { drawShopBuilding, drawShopPath } from './shopBuilding.ts';
import { FLOOR_TOP, STAGE_BOTTOM, STAGE_TOP } from './size.ts';
import {
  drawBench,
  drawHouse,
  drawStreetFloor,
  drawStreetLamp,
  drawTopiary,
  type House,
} from './street.ts';

// 아침 골목. 왼쪽부터 민구의 가게, 과일 트럭 자리, 찻집, 버스 정류장, 작은 공원, 문 닫은 빵집.
// 움직이거나 바뀌는 것(트럭, 찻집 간판, 깨진 화분)은 art/sprites/alleyProps.ts에 따로 있다

// ── 하늘과 뒤에 선 집들 ──

const CLOUDS = [
  [40, -58, 13],
  [150, -44, 10],
  [262, -70, 14],
  [330, 4, 9],
  [372, -36, 11],
  [470, -62, 12],
  [548, -20, 9],
  [610, -74, 14],
  [676, -40, 11],
  [742, -8, 10],
  [790, -64, 12],
  [880, -40, 10],
  [6, 14, 9],
] as const;

const HOUSES: readonly House[] = [
  { left: -14, width: 44, eaves: 36, roofHeight: 20, wall: 'stone' },
  { left: 26, width: 34, eaves: 46, roofHeight: 16, wall: 'haze' },
  { left: 262, width: 40, eaves: 40, roofHeight: 18, wall: 'haze' },
  { left: 300, width: 52, eaves: 30, roofHeight: 22, wall: 'stone' },
  { left: 350, width: 46, eaves: 44, roofHeight: 18, wall: 'haze' },
  { left: 534, width: 40, eaves: 42, roofHeight: 18, wall: 'haze' },
  { left: 572, width: 52, eaves: 34, roofHeight: 20, wall: 'stone' },
  { left: 622, width: 44, eaves: 46, roofHeight: 16, wall: 'haze' },
  { left: 916, width: 50, eaves: 38, roofHeight: 20, wall: 'stone' },
];

// ── 찻집 ──

const TEAHOUSE = { left: 404, width: 124, eaves: 30 } as const;

/** 가운데가 처지고 양 끝이 살짝 들린 기와지붕 */
function drawTeahouseRoof(p: Painter): void {
  const { left, width, eaves } = TEAHOUSE;
  const right = left + width;
  const roof = polygon(
    [left + 12, 4],
    [right - 12, 4],
    [right - 4, 16],
    [right + 11, eaves - 4],
    [right + 11, eaves],
    [left - 11, eaves],
    [left - 11, eaves - 4],
    [left + 4, 16],
  );
  drawRoofTiles(p, roof, 'sage', (x, y) => (x < right - 26 + y * 0.6 ? 2 : 1));
  raised(p, { left: left + 9, top: 1, width: width - 18, height: 4 }, 'sage', 2);
  for (const x of [left + 7, right - 12]) {
    p.cel(ellipse(x + 2, 3, 3.4), 'sage', { base: 3, line: 1 });
  }
  raised(p, { left: left - 11, top: eaves, width: width + 22, height: 3 }, 'caramel', 2);
}

function drawTeahouse(p: Painter): void {
  const { left, width, eaves } = TEAHOUSE;
  const right = left + width;
  p.rect(left, eaves, width, FLOOR_TOP - eaves, tone('cream', 3));
  // 나무 기둥과 아래쪽 판자벽
  p.rect(left, FLOOR_TOP - 16, width, 16, tone('caramel', 2));
  for (let x = left; x < right; x += 8) {
    p.rect(x, FLOOR_TOP - 16, 1, 16, tone('caramel', 1)).rect(
      x + 1,
      FLOOR_TOP - 16,
      1,
      16,
      tone('caramel', 3),
    );
  }
  p.rect(left, FLOOR_TOP - 17, width, 1, tone('caramel', 3));
  for (const x of [left, left + 56, left + 84, right - 4]) {
    raised(p, { left: x, top: eaves, width: 4, height: FLOOR_TOP - eaves }, 'caramel', 2);
  }
  castShadow(p, { left, top: eaves + 3, width, height: 4 });

  // 둥근 창. 안에서 불빛이 비친다
  const windowX = left + 31;
  p.cel(ellipse(windowX, 53, 16), 'caramel', { base: 2, line: 1 });
  p.fill(ellipse(windowX, 53, 13), tone('gold', 4));
  p.fill(ellipse(windowX + 1, 55, 11, 10), tone('gold', 3));
  p.fill(ellipse(windowX - 1, 52, 11, 11), tone('gold', 4));
  for (const x of [windowX - 7, windowX, windowX + 6]) {
    p.recolor(box(x, 40, 1, 26), tone('gold', 4), tone('caramel', 2));
    p.recolor(box(x, 40, 1, 26), tone('gold', 3), tone('caramel', 2));
  }
  p.rect(windowX - 13, 52, 26, 1, tone('caramel', 2));
  drawGlint(p, { left: windowX - 10, top: 43, width: 20, height: 18 }, windowX + 4);

  // 미닫이문과 짧은 무명천 가림막
  const doorLeft = left + 60;
  raised(p, { left: doorLeft - 1, top: 42, width: 26, height: FLOOR_TOP - 42 }, 'caramel', 2);
  p.rect(doorLeft + 1, 44, 22, FLOOR_TOP - 45, tone('cream', 4));
  for (const x of [doorLeft + 6, doorLeft + 12, doorLeft + 17]) {
    p.rect(x, 44, 1, FLOOR_TOP - 45, tone('caramel', x === doorLeft + 12 ? 1 : 3));
  }
  for (let y = 52; y < FLOOR_TOP - 3; y += 8) p.rect(doorLeft + 1, y, 22, 1, tone('caramel', 3));
  for (const x of [doorLeft, doorLeft + 8, doorLeft + 16]) {
    p.rect(x, 43, 7, 13, tone('sage', 2))
      .rect(x, 43, 1, 13, tone('sage', 3))
      .rect(x + 6, 43, 1, 12, tone('sage', 1));
  }
  // 천에 그린 찻잔
  p.stamp(['.c.c.', '..c..', 'ccccc', 'ccccc', '.ccc.'], doorLeft + 9, 46, SCENE_COLORS);
  p.rect(doorLeft - 2, 42, 28, 2, tone('caramel', 1));

  // 문 앞 디딤돌
  raised(p, { left: doorLeft - 5, top: FLOOR_TOP, width: 34, height: 4 }, 'stone', 3);
  // 처마에 매단 등
  for (const x of [left + 8, right - 14]) {
    p.rect(x + 2, eaves + 3, 1, 3, tone('caramel', 0));
    p.cel(ellipse(x + 2.5, eaves + 11, 4.6, 5.4), 'red', { base: 3, line: 1 });
    p.rect(x, eaves + 5, 5, 1, tone('gold', 1)).rect(x, eaves + 16, 5, 1, tone('gold', 1));
    p.rect(x + 1, eaves + 8, 1, 6, tone('red', 4));
  }
}

/** 장기판이 놓인 낮은 평상 */
function drawJanggiTable(p: Painter, centerX: number, bottom: number): void {
  castShadow(p, { left: centerX - 14, top: bottom - 2, width: 32, height: 3 });
  for (const x of [centerX - 12, centerX + 9]) {
    p.rect(x, bottom - 9, 3, 9, tone('caramel', 1)).rect(x, bottom - 9, 1, 9, tone('caramel', 2));
  }
  raised(p, { left: centerX - 15, top: bottom - 13, width: 30, height: 5 }, 'caramel', 3);
  p.rect(centerX - 9, bottom - 14, 18, 3, tone('gold', 3)).rect(
    centerX - 9,
    bottom - 12,
    18,
    1,
    tone('gold', 1),
  );
  for (const [x, letter] of [
    [-7, 'R'],
    [-3, 'M'],
    [1, 'R'],
    [5, 'M'],
  ] as const) {
    p.stamp([`c${letter}`], centerX + x, bottom - 14, SCENE_COLORS);
  }
}

// ── 버스 정류장 ──

const BUS_STOP = { left: 582, width: 54, bottom: 98 } as const;

function drawBusStop(p: Painter): void {
  const { left, width, bottom } = BUS_STOP;
  const roofTop = 38;
  castShadow(p, { left: left - 2, top: bottom - 2, width: width + 8, height: 3 });
  // 유리 벽
  for (const [x, w] of [
    [left + 4, 22],
    [left + 28, 22],
  ] as const) {
    p.rect(x, roofTop + 8, w, 34, tone('sky', 3)).rect(x, roofTop + 8, w, 2, tone('sky', 2));
    drawGlint(p, { left: x, top: roofTop + 10, width: w, height: 32 }, x + 18);
  }
  for (const x of [left + 1, left + 25, left + width - 5]) {
    raised(p, { left: x, top: roofTop + 5, width: 3, height: bottom - roofTop - 5 }, 'silver', 1);
  }
  p.rect(left + 4, roofTop + 42, width - 9, 2, tone('silver', 1));
  // 노선도
  p.rect(left + 32, roofTop + 13, 13, 18, tone('cream', 4));
  p.stroke(
    tone('red', 2),
    [left + 34, roofTop + 17],
    [left + 38, roofTop + 21],
    [left + 38, roofTop + 27],
  );
  p.stroke(
    tone('sage', 1),
    [left + 42, roofTop + 16],
    [left + 41, roofTop + 24],
    [left + 43, roofTop + 28],
  );
  // 지붕
  raised(p, { left: left - 5, top: roofTop, width: width + 9, height: 5 }, 'sage', 2);
  p.rect(left - 5, roofTop + 5, width + 9, 1, tone('sage', 0));
  castShadow(p, { left: left + 4, top: roofTop + 6, width: width - 9, height: 3 });
}

function drawBusSeat(p: Painter): void {
  const { left, width, bottom } = BUS_STOP;
  raised(p, { left: left + 6, top: bottom - 14, width: width - 14, height: 4 }, 'caramel');
  for (const x of [left + 10, left + width - 14]) p.rect(x, bottom - 10, 2, 9, tone('silver', 0));
}

/** 버스 그림이 그려진 둥근 표지판 */
const BUS_SIGN = [
  '...mmmmm...',
  '.mmcccccmm.',
  '.mcMMMMMcm.',
  'mcMccMccMcm',
  'mcMccMccMcm',
  'mcMMMMMMMcm',
  'mcMyMMMyMcm',
  '.mcKMMMKcm.',
  '.mmcccccmm.',
  '...mmmmm...',
];

function drawBusSign(p: Painter, centerX: number, bottom: number): void {
  castShadow(p, { left: centerX - 3, top: bottom - 1, width: 10, height: 2 });
  p.rect(centerX - 1, bottom - 52, 2, 52, tone('silver', 1)).rect(
    centerX - 1,
    bottom - 52,
    1,
    52,
    tone('silver', 2),
  );
  p.rect(centerX - 3, bottom - 3, 6, 3, tone('silver', 0));
  p.fill(ellipse(centerX, bottom - 56, 7.4), tone('sage', 0));
  p.stamp(BUS_SIGN, centerX - 5, bottom - 61, SCENE_COLORS);
}

// ── 작은 공원 ──

const PARK = { left: 672, right: 796 } as const;

function drawTree(p: Painter, centerX: number, bottom: number, size: number): void {
  castShadow(p, { left: centerX - size * 0.7, top: bottom - 1, width: size * 1.6, height: 3 });
  const trunk = polygon(
    [centerX - 3, bottom - size * 1.4],
    [centerX + 3, bottom - size * 1.4],
    [centerX + 5, bottom],
    [centerX - 5, bottom],
  );
  p.cel(trunk, 'choco', { base: 2, line: 1, shade: box(centerX + 1, 0, 6, FLOOR_TOP + 40) });
  const top = bottom - size * 2;
  drawFoliage(p, [
    [centerX - size * 0.6, top + size * 0.34, size * 0.56],
    [centerX + size * 0.62, top + size * 0.3, size * 0.54],
    [centerX, top - size * 0.16, size * 0.72],
    [centerX + size * 0.1, top + size * 0.5, size * 0.56],
  ]);
}

/** 꽃이 핀 낮은 산울타리 */
function drawHedge(p: Painter, left: number, right: number, bottom: number): void {
  const clumps: (readonly [number, number, number])[] = [];
  for (let x = left; x <= right; x += 9) {
    clumps.push([x, bottom - 6 - Math.round(scatter(x, bottom) * 2), 6.4]);
  }
  drawFoliage(p, clumps, 'sage');
  p.rect(left - 5, bottom - 1, right - left + 10, 2, tone('sage', 1));
  for (let x = left - 2; x < right; x += 11) {
    const flower = scatter(x, 5) < 0.5 ? ['.p.', 'pgp', '.p.'] : ['.c.', 'cgc', '.c.'];
    p.stamp(flower, x, bottom - 9 + Math.round(scatter(x, 9) * 4), SCENE_COLORS);
  }
}

function drawPark(p: Painter): void {
  const { left, right } = PARK;
  const centerX = ALLEY_PLACES.park;
  // 잔디
  p.repaint(box(left, FLOOR_TOP, right - left, 11), 'stone', 'leaf');
  drawTree(p, left + 24, FLOOR_TOP + 4, 27);
  drawTree(p, right - 20, FLOOR_TOP + 4, 25);
  drawTree(p, centerX + 6, FLOOR_TOP - 1, 19);
  drawHedge(p, left + 6, right - 6, FLOOR_TOP + 8);
}

// ── 문 닫은 빵집 ──

const BAKERY = { left: 806, width: 108, eaves: 8, floor: 44 } as const;

/** 셔터에 그려진 종. 병실에서 먹은 케이크 상자의 그림과 같다 (PLAN2.md 3·4일차) */
const BELL = [
  '.....KK.....',
  '....KbbK....',
  '...KgggGK...',
  '..KgyggGGK..',
  '..KgyggGGK..',
  '..KgyggGGK..',
  '.KggyggGGGK.',
  '.KgyyggGGGK.',
  'KggggggGGGGK',
  'KKKKKKKKKKKK',
  '....KbbK....',
  '.....KK.....',
];

function drawBakery(p: Painter): void {
  const { left, width, eaves, floor } = BAKERY;
  const right = left + width;
  const centerX = left + 44;
  p.rect(left, eaves, width, FLOOR_TOP - eaves, tone('stone', 3))
    .rect(right - 5, eaves, 5, FLOOR_TOP - eaves, tone('stone', 2))
    .rect(left, floor, width, 2, tone('stone', 1));
  // 칠이 벗겨진 자리
  for (const [x, y] of [
    [left + 6, 30],
    [left + 52, 18],
    [right - 18, 34],
    [left + 4, 66],
    [right - 12, 58],
  ] as const) {
    p.rect(x, y, 7, 1, tone('stone', 2)).rect(x + 3, y + 3, 6, 1, tone('stone', 2));
  }
  const roof = polygon(
    [left + 10, eaves - 18],
    [right - 10, eaves - 18],
    [right + 6, eaves],
    [left - 6, eaves],
  );
  drawRoofTiles(p, roof, 'choco', (x, y) => (x < right - 20 + (y - eaves) * 0.7 ? 3 : 2));
  raised(p, { left: left - 6, top: eaves - 1, width: width + 12, height: 4 }, 'stone', 4);
  castShadow(p, { left, top: eaves + 3, width, height: 3 });

  // 위층 창. 왼쪽 창의 커튼은 누가 내다본 듯 조금 벌어져 있다
  for (const [x, gap] of [
    [left + 16, 5],
    [left + 60, 1],
  ] as const) {
    raised(p, { left: x - 3, top: 15, width: 30, height: 24 }, 'cream', 3);
    p.rect(x, 18, 24, 18, tone('choco', 2)).rect(x, 18, 24, 2, tone('choco', 1));
    const half = 12 - gap;
    for (const side of ['left', 'right'] as const) {
      drawCurtain(
        p,
        {
          outerX: side === 'left' ? x : x + 23,
          top: 18,
          widths: Array.from({ length: 18 }, () => half),
          folds: [4, 3, 4, 3],
          tie: { top: 0, height: 0, material: 'gold' },
          material: 'cream',
        },
        side,
      );
    }
    p.rect(x - 4, 38, 32, 2, tone('stone', 2));
  }

  // 빛바랜 차양은 접혀 있고, 간판은 글자를 떼어 낸 자국만 남았다
  raised(p, { left: left + 8, top: floor + 3, width: 72, height: 5 }, 'caramel', 3);
  for (let x = left + 9; x < left + 78; x += 12) {
    p.rect(x, floor + 4, 6, 3, tone('cream', 3));
  }
  raised(p, { left: left + 20, top: floor - 5, width: 48, height: 8 }, 'choco', 3);
  p.rect(left + 28, floor - 2, 9, 2, tone('choco', 2))
    .rect(left + 41, floor - 2, 6, 2, tone('choco', 2))
    .rect(left + 51, floor - 2, 9, 2, tone('choco', 2));

  // 내려진 셔터
  const shutter = { left: left + 12, top: floor + 9, width: 64, height: FLOOR_TOP - floor - 9 };
  p.rect(
    shutter.left - 2,
    shutter.top - 1,
    shutter.width + 4,
    shutter.height + 1,
    tone('stone', 1),
  );
  for (let y = shutter.top; y < FLOOR_TOP; y++) {
    const step = ([4, 3, 3, 2] as const)[(y - shutter.top) % 4] ?? 3;
    p.rect(shutter.left, y, shutter.width, 1, tone('silver', step));
  }
  p.rect(shutter.left, FLOOR_TOP - 3, shutter.width, 3, tone('silver', 1));
  castShadow(p, { left: shutter.left, top: shutter.top, width: shutter.width, height: 3 });
  p.stamp(BELL, centerX - 6, shutter.top + 9, SCENE_COLORS);

  // 살림집으로 올라가는 옆문
  const doorLeft = right - 24;
  p.cel(arch(doorLeft - 2, floor + 7, 18, FLOOR_TOP - floor - 4), 'cream', { base: 3, line: 2 });
  p.fill(box(doorLeft, floor + 11, 14, FLOOR_TOP - floor - 11, 3), tone('choco', 2));
  sunken(p, { left: doorLeft + 3, top: floor + 15, width: 8, height: 8 }, 'choco', 2);
  sunken(p, { left: doorLeft + 3, top: floor + 27, width: 8, height: 9 }, 'choco', 2);
  p.rect(doorLeft + 11, floor + 25, 2, 2, tone('gold', 3));
  raised(p, { left: doorLeft - 4, top: FLOOR_TOP, width: 22, height: 4 }, 'stone', 4);
}

/** 빵집 앞에 놓인 시든 화분 */
function drawFadedPot(p: Painter, centerX: number, bottom: number): void {
  castShadow(p, { left: centerX - 4, top: bottom - 1, width: 12, height: 2 });
  p.stroke(
    tone('sage', 1),
    [centerX, bottom - 7],
    [centerX - 2, bottom - 13],
    [centerX - 5, bottom - 12],
  );
  p.stroke(tone('sage', 1), [centerX + 1, bottom - 7], [centerX + 3, bottom - 14]);
  p.stamp(['nN', '.N'], centerX + 2, bottom - 16, SCENE_COLORS);
  p.cel(
    polygon(
      [centerX - 5, bottom - 8],
      [centerX + 5, bottom - 8],
      [centerX + 3, bottom],
      [centerX - 3, bottom],
    ),
    'caramel',
    { base: 2, line: 1 },
  );
}

export function drawAlley(): SpriteSource {
  const p = new Painter(ALLEY_WIDTH, STAGE_BOTTOM - STAGE_TOP, tone('sky', 2), STAGE_TOP);
  // 지붕 너머로 밝아 오는 아침 하늘
  const glow = Array.from({ length: 8 }, (_, i) =>
    ellipse(40 + i * 130, 62, 92, 36 + scatter(i, 3) * 12),
  );
  p.fill(union(...glow), tone('sky', 3));
  for (const [left, bottom, size] of CLOUDS) drawCloud(p, left, bottom, size);
  for (const house of HOUSES) drawHouse(p, house);
  drawStreetFloor(p, ALLEY_WIDTH);
  drawShopPath(p);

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
      [270, 74, 8],
      [278, 79, 7],
    ],
    'sage',
  );
  drawFoliage(
    p,
    [
      [392, 76, 8],
      [384, 80, 6],
    ],
    'sage',
  );
  drawFoliage(
    p,
    [
      [546, 76, 8],
      [554, 80, 6],
    ],
    'sage',
  );
  drawFoliage(
    p,
    [
      [930, 74, 9],
      [942, 78, 8],
    ],
    'sage',
  );

  drawShopBuilding(p);
  drawTeahouse(p);
  drawTeahouseRoof(p);
  drawPark(p);
  drawBakery(p);

  drawTopiary(p, 130, 93);
  drawBusStop(p);
  drawFrontProps(p);
  return p.toSprite('stage-alley');
}

/** 지나가는 사람보다 앞에 놓인 것들 */
function drawFrontProps(p: Painter): void {
  drawStreetLamp(p, 38, 100);
  drawTopiary(p, 256, 96);
  drawJanggiTable(p, 462, 106);
  drawTopiary(p, 414, 97);
  drawStreetLamp(p, 556, 104);
  drawBusSeat(p);
  drawBusSign(p, 646, 104);
  drawBench(p, 744, 106);
  drawStreetLamp(p, 800, 104);
  drawFadedPot(p, 896, 96);
}

/** 배경과 같은 자리에 앞쪽 물건만 한 번 더 그린 것. 사이에 행인을 놓으면 의자 뒤로 지나간다 */
export function drawAlleyFront(): SpriteSource {
  const p = new Painter(ALLEY_WIDTH, STAGE_BOTTOM - STAGE_TOP, TRANSPARENT, STAGE_TOP);
  drawFrontProps(p);
  return p.toSprite('stage-alley-front');
}
