import type { Rect } from '../../../src/ui/rect.ts';
import { arch, both, box, ellipse, polygon, union, type Mask } from '../../mask.ts';
import { CASTLE_DRAWING, SMALL_CROWN, SMALL_HEART } from '../../motifs.ts';
import type { Painter } from '../../painter.ts';
import { stepped, tone, type Tone } from '../../ramps.ts';
import {
  SCENE_COLORS,
  castShadow,
  drawCloud,
  drawFoliage,
  drawGlint,
  raised,
  sunken,
} from '../../scenery.ts';
import { mirrorRows, type SpriteSource } from '../../sprite.ts';
import { WALLPAPER_HEART, drawDrapes, drawStripes, drawWainscot } from '../shopWalls.ts';
import { drawRain } from './rain.ts';
import { FLOOR_TOP, STAGE_BOTTOM, STAGE_TOP, STAGE_WIDTH, createStagePainter } from './size.ts';

// 가게 안쪽 창가 자리와 문. 낮, 비 오는 밤, 따뜻한 밤은 창밖과 불빛만 다르다

const VALANCE_HEIGHT = 8;
const WAINSCOT_TOP = 60;
const CENTER_X = STAGE_WIDTH / 2;
const STRIPE_WIDTH = 16;
const DRAPE = { width: 16, height: 6 } as const;

interface Scene {
  /** 창에 비치는 하늘 */
  readonly sky: string;
  readonly drawOutside: (p: Painter, glass: Mask) => void;
  /** 밤에는 불빛이 닿지 않는 벽과 바닥이 한 단계 어두워진다. 낮이면 null */
  readonly lights: Mask | null;
}

// ── 벽과 바닥 ──

function drawWallpaper(p: Painter, top: number, bottom: number, heartYs: readonly number[]): void {
  drawStripes(p, { top, bottom, stripe: STRIPE_WIDTH });
  for (let x = STRIPE_WIDTH; x < STAGE_WIDTH; x += STRIPE_WIDTH * 2) {
    for (const y of heartYs) p.stamp(WALLPAPER_HEART, x + 5, y, { '#': tone('rose', 3) });
  }
}

function drawWall(p: Painter): void {
  drawWallpaper(p, 0, WAINSCOT_TOP, [22, 40]);
  castShadow(p, { left: 0, top: VALANCE_HEIGHT, width: STAGE_WIDTH, height: 10 });
  p.rect(0, 0, STAGE_WIDTH, VALANCE_HEIGHT, tone('cream', 4));
  drawDrapes(p, VALANCE_HEIGHT, DRAPE);
  p.rect(0, 0, STAGE_WIDTH, 1, tone('cream', 2))
    .rect(0, VALANCE_HEIGHT - 2, STAGE_WIDTH, 1, tone('gold', 3))
    .rect(0, VALANCE_HEIGHT - 1, STAGE_WIDTH, 1, tone('gold', 2))
    .rect(0, VALANCE_HEIGHT, STAGE_WIDTH, 1, tone('gold', 1));
  drawWainscot(p, { wainscotTop: WAINSCOT_TOP, bottom: FLOOR_TOP });
  raised(p, { left: 0, top: FLOOR_TOP - 4, width: STAGE_WIDTH, height: 4 }, 'cream');
}

/** 멀리 갈수록 좁아지는 분홍 바둑판 바닥 */
function drawFloor(p: Painter): void {
  const horizon = 40;
  const tileAt = (x: number, y: number): readonly [number, number] => {
    const depth = y - horizon;
    return [Math.floor((x + 0.5 - CENTER_X) / (depth * 0.55)), Math.floor(400 / depth)];
  };
  for (let y = FLOOR_TOP; y < STAGE_BOTTOM; y++) {
    for (let x = 0; x < STAGE_WIDTH; x++) {
      const [column, row] = tileAt(x, y);
      const isJoint = tileAt(x + 1, y)[0] !== column || tileAt(x, y + 1)[1] !== row;
      const isLit = tileAt(x - 1, y)[0] !== column || tileAt(x, y - 1)[1] !== row;
      const isPink = ((row + column) & 1) === 0;
      const face = isPink ? tone('rose', 4) : tone('cream', 3);
      const joint = isPink ? tone('rose', 3) : tone('cream', 2);
      p.set(x, y, isJoint ? joint : isLit ? tone('cream', 4) : face);
    }
  }
  castShadow(p, { left: 0, top: FLOOR_TOP, width: STAGE_WIDTH, height: 3 });
}

// ── 2층 ──

const UPSTAIRS_WINDOW = { top: -80, width: 30, height: 48 } as const;
const UPSTAIRS_XS = [78, 242] as const;
const RAILING = { top: -26, postGap: 10 } as const;

const upstairsGlass = (centerX: number): Mask => {
  const { top, width, height } = UPSTAIRS_WINDOW;
  return arch(centerX - width / 2, top, width, height);
};

/** 천장 띠 위에 보이는 2층 복도. 성처럼 난간이 둘러 있다. 세로 화면에서만 보인다 */
function drawUpstairs(p: Painter, sky: string): void {
  drawWallpaper(p, STAGE_TOP, 0, [-82, -62, -42]);
  castShadow(p, { left: 0, top: STAGE_TOP, width: STAGE_WIDTH, height: 12 });
  drawDrapes(p, STAGE_TOP, DRAPE);

  const { top, width, height } = UPSTAIRS_WINDOW;
  for (const centerX of UPSTAIRS_XS) {
    const left = centerX - width / 2;
    drawArchFrame(p, { left, top, width, height }, sky);
    p.rect(centerX - 1, top, 2, height, tone('cream', 4))
      .rect(left, top + 20, width, 2, tone('cream', 4))
      .rect(left, top + 22, width, 1, tone('cream', 2));
  }
  // 두 창 사이의 금테 하트 장식
  p.cel(ellipse(CENTER_X, -58, 17, 14), 'gold', { base: 2, line: 1 })
    .cel(ellipse(CENTER_X, -58, 14, 11), 'cream', { base: 4, line: 2 })
    .stamp(SMALL_CROWN, CENTER_X - 7, -76, SCENE_COLORS)
    .stamp(SMALL_HEART, CENTER_X - 3, -61, SCENE_COLORS);

  const { top: railTop, postGap } = RAILING;
  p.rect(0, railTop, STAGE_WIDTH, -railTop, tone('rose', 2));
  for (let x = postGap / 2; x < STAGE_WIDTH; x += postGap) {
    p.rect(x - 1, railTop + 4, 2, -railTop - 4, tone('cream', 4))
      .rect(x + 1, railTop + 4, 1, -railTop - 4, tone('cream', 2))
      .rect(x - 2, railTop + 9, 4, 6, tone('cream', 4))
      .rect(x + 2, railTop + 9, 1, 6, tone('cream', 2))
      .rect(x - 2, railTop + 20, 5, 2, tone('cream', 3));
  }
  castShadow(p, { left: 0, top: railTop + 4, width: STAGE_WIDTH, height: 2 });
  raised(p, { left: 0, top: railTop, width: STAGE_WIDTH, height: 4 }, 'gold', 2);
  raised(p, { left: 0, top: -4, width: STAGE_WIDTH, height: 4 }, 'cream');
}

// ── 창 ──

const WINDOW: Rect = { left: 38, top: 24, width: 80, height: 48 };
const WINDOW_GLASS = arch(WINDOW.left, WINDOW.top, WINDOW.width, WINDOW.height);

/** 금색 테를 두른 크림색 아치 창틀과 창밖 하늘 */
function drawArchFrame(p: Painter, { left, top, width, height }: Rect, sky: string): void {
  p.cel(arch(left - 5, top - 5, width + 10, height + 6), 'cream', { line: 1 });
  p.fill(arch(left - 2, top - 2, width + 4, height + 2), tone('gold', 2));
  p.fill(arch(left - 1, top - 1, width + 2, height + 1), tone('gold', 1));
  p.fill(arch(left, top, width, height), sky);
}

/** 창밖 골목의 지붕들. 창 왼쪽 끝에서 잰 [자리, 너비, 처마 높이, 지붕 높이] */
const NEIGHBOURS = [
  [4, 20, 34, 9],
  [26, 18, 38, 8],
  [46, 24, 33, 10],
  [66, 18, 37, 8],
] as const;

function drawNeighbours(p: Painter, glass: Mask, isNight: boolean): void {
  const { left, top, height } = WINDOW;
  for (const [x, width, eaves, roof] of NEIGHBOURS) {
    const houseLeft = left + x;
    const y = top + eaves;
    const wall = isNight ? tone('night', 1) : tone('stone', 3);
    const tiles = isNight ? tone('night', 0) : tone('haze', 2);
    p.fill(both(box(houseLeft, y, width, height - eaves), glass), wall).fill(
      both(
        polygon(
          [houseLeft + 5, y - roof],
          [houseLeft + width - 5, y - roof],
          [houseLeft + width + 2, y],
          [houseLeft - 2, y],
        ),
        glass,
      ),
      tiles,
    );
    for (const dx of [4, width - 8]) {
      const pane = isNight ? tone('gold', 3) : tone('sky', 1);
      p.fill(both(box(houseLeft + dx, y + 3, 4, 5), glass), pane);
    }
  }
}

function drawDayOutside(p: Painter, glass: Mask): void {
  const { left, top, height } = WINDOW;
  p.fill(both(box(left, top + 22, WINDOW.width, 30), glass), tone('sky', 3));
  drawCloud(p, left + 18, top + 17, 8);
  drawCloud(p, left + 50, top + 13, 7);
  drawNeighbours(p, glass, false);
  drawFoliage(
    p,
    [
      [left + 24, top + height - 5, 6],
      [left + 62, top + height - 4, 5.4],
    ],
    'sage',
  );
}

const MOON = ['..yyy.', '.yyg..', 'yyg...', 'yyg...', '.yyg..', '..yyy.'];

function drawStarryOutside(p: Painter, glass: Mask): void {
  const { left, top } = WINDOW;
  p.fill(both(box(left, top + 24, WINDOW.width, 24), glass), tone('navy', 1));
  p.stamp(MOON, left + 54, top + 10, SCENE_COLORS);
  for (const [x, y] of [
    [16, 16],
    [22, 9],
    [30, 18],
    [36, 6],
    [47, 14],
    [66, 20],
    [27, 27],
    [50, 24],
  ] as const) {
    p.set(left + x, top + y, tone('cream', 4));
  }
  drawNeighbours(p, glass, true);
}

/** 가운데를 금색 끈으로 묶은 긴 커튼. 창 바깥쪽에 걸린다. 글자는 주름의 밝기 */
const CURTAIN_WIDTHS = [
  ...Array<number>(9).fill(18),
  17,
  17,
  17,
  16,
  16,
  15,
  15,
  14,
  13,
  13,
  12,
  11,
  10,
  9,
  8,
  8,
  8,
  8,
  9,
  10,
  11,
  12,
  12,
  13,
  13,
  ...Array<number>(12).fill(14),
];
const CURTAIN_TIE = { top: 23, height: 3 } as const;
const CURTAIN_FOLDS: readonly Tone[] = [3, 4, 3, 3, 2, 1, 3, 4, 3, 2, 1, 3, 4, 3, 2, 1, 2, 1];

/** isMirrored면 오른쪽 커튼. 빛은 그대로 왼쪽에서 오게 주름만 뒤집는다 */
function drawCurtain(p: Painter, outerX: number, top: number, isMirrored: boolean): void {
  CURTAIN_WIDTHS.forEach((width, dy) => {
    const isTie = dy >= CURTAIN_TIE.top && dy < CURTAIN_TIE.top + CURTAIN_TIE.height;
    for (let dx = 0; dx < width; dx++) {
      const x = isMirrored ? outerX - dx : outerX + dx;
      // 끈으로 묶은 데로 갈수록 주름이 촘촘해진다
      const fold = CURTAIN_FOLDS[Math.floor((dx * CURTAIN_FOLDS.length) / width)] ?? 3;
      const step: Tone = dx === width - 1 ? 1 : fold;
      p.set(x, top + dy, isTie ? tone('gold', dx < 3 ? 4 : dx < 6 ? 3 : 2) : tone('rose', step));
    }
  });
  const bottom = top + CURTAIN_WIDTHS.length;
  const width = CURTAIN_WIDTHS[CURTAIN_WIDTHS.length - 1] ?? 0;
  p.rect(isMirrored ? outerX - width + 1 : outerX, bottom, width, 2, tone('cream', 4));
}

/** 창가 자리 뒤의 커다란 아치 창 */
function drawWindow(p: Painter, { sky, drawOutside }: Scene): void {
  const { left, top, width, height } = WINDOW;
  drawArchFrame(p, WINDOW, sky);
  drawOutside(p, WINDOW_GLASS);
  p.rect(left + width / 2 - 1, top, 2, height, tone('cream', 4))
    .rect(left + width / 2 + 1, top, 1, height, tone('cream', 2))
    .rect(left, top + 20, width, 2, tone('cream', 4))
    .rect(left, top + 22, width, 1, tone('cream', 2));
  castShadow(p, { left: left - 6, top: top + height + 4, width: width + 14, height: 2 });
  raised(p, { left: left - 8, top: top + height, width: width + 16, height: 4 }, 'cream');

  const rod = { left: left - 18, top: 17, width: width + 36, height: 2 };
  castShadow(p, { left: rod.left + 2, top: rod.top + 2, width: rod.width - 4, height: 2 });
  drawCurtain(p, left - 14, rod.top + 1, false);
  drawCurtain(p, left + width + 13, rod.top + 1, true);
  p.rect(rod.left, rod.top, rod.width, 1, tone('gold', 3)).rect(
    rod.left,
    rod.top + 1,
    rod.width,
    1,
    tone('gold', 1),
  );
  for (const x of [rod.left, rod.left + rod.width]) {
    p.cel(ellipse(x, rod.top + 1, 2.6), 'gold', { base: 3, line: 1 });
  }
}

// ── 문과 벽에 거는 것 ──

const DOOR: Rect = { left: 254, top: 26, width: 40, height: FLOOR_TOP - 26 };
const DOOR_GLASS = arch(DOOR.left + 6, DOOR.top + 7, DOOR.width - 12, 28);
const DOOR_BELL = ['..b..', '.gGb.', '.gGb.', 'ggGGb', '..B..'];

/** 종이 달린 가게 문 */
function drawDoor(p: Painter, glass: string): void {
  const { left, top, width, height } = DOOR;
  const middle = left + width / 2;
  p.cel(arch(left - 6, top - 6, width + 12, height + 7), 'cream', { line: 1 });
  p.fill(arch(left - 2, top - 2, width + 4, height + 2), tone('gold', 2));
  p.cel(arch(left, top, width, height + 1), 'berry', { base: 2, line: 0 });
  p.fill(arch(left + 2, top + 2, width - 4, height - 2), tone('berry', 2));
  p.rect(left + 2, top + 20, 1, height - 20, tone('berry', 3));
  p.fill(arch(left + 5, top + 6, width - 10, 30), tone('gold', 2));
  p.fill(DOOR_GLASS, glass);
  drawGlint(p, { left: left + 6, top: top + 10, width: width - 12, height: 24 }, left + 26);
  p.rect(middle - 1, top + 7, 2, 28, tone('gold', 2));
  sunken(p, { left: left + 5, top: top + 40, width: 13, height: 13 }, 'berry', 2);
  sunken(p, { left: middle + 2, top: top + 40, width: 13, height: 13 }, 'berry', 2);
  p.cel(ellipse(left + 4, top + 38, 2.4), 'gold', { base: 3, line: 1 }).stamp(
    DOOR_BELL,
    middle - 2,
    top - 1,
    SCENE_COLORS,
  );
}

const FRAME: Rect = { left: 172, top: 30, width: 28, height: 18 };

/** 다온의 그림을 넣은 금빛 액자 */
function drawFrame(p: Painter): void {
  const { left, top, width, height } = FRAME;
  castShadow(p, { left: left - 1, top: top + height + 3, width: width + 5, height: 2 });
  raised(p, { left: left - 3, top: top - 3, width: width + 6, height: height + 6 }, 'gold', 2);
  sunken(p, { left: left - 1, top: top - 1, width: width + 2, height: height + 2 }, 'gold', 1);
  p.rect(left, top, width, height, tone('cream', 4))
    .stamp(CASTLE_DRAWING, left + 4, top + 4)
    .stamp(SMALL_CROWN, left + 6, top - 8, SCENE_COLORS);
}

/** 문 옆과 창 옆의 벽등이 놓이는 가운데 */
const LAMPS = [
  [148, 32],
  [310, 32],
] as const;
const LAMP = [
  '...b...',
  '..bGb..',
  '.byyyb.',
  'byyCyyb',
  'bgyyygb',
  '.bgggb.',
  '..bbb..',
  '...G...',
];

/** 등불 둘레의 벽과 그 아래 바닥 */
const LAMP_LIGHT = union(
  ...LAMPS.map(([x, y]) => ellipse(x, y + 4, 46, 27)),
  ellipse(CENTER_X + 40, 120, 150, 28),
);

/**
 * 창가 자리 의자. 하트 모양 등받이만 탁자 위로 보인다.
 * 옮기면 src/scenes/story/stageLayout.ts의 window-seat도 같이 옮긴다
 */
const CHAIR_BACK = mirrorRows([
  '....BBBBBB......',
  '..BBgyyyyGBB....',
  '.BgyoPPPPoGGBB..',
  'BgyoPpppppPoGGBB',
  'BgoPpwppppppPoGG',
  'BgoPpwpppppppPPo',
  'BgoPpppppppppppP',
  'BgoPppppppopppPp',
  'BgoPpppppppppppp',
  '.BgoPppppppppppp',
  '.BgoPPpppppppopp',
  '..BgoPpppppppppp',
  '..BgoPPppppppppp',
  '...BgoPPpppppppp',
  '....BgoPPppppppp',
  '.....BGgoPPppppp',
  '......BGgoPPPppp',
  '......BGgoPPPPpp',
  '......BGgoPPPPPp',
  '......BGgoPPPPPp',
]);

// ── 하루의 때 ──

/** 불빛이 닿지 않는 곳을 한 단계 어둡게 한다. 창밖은 이미 밤이라 건드리지 않는다 */
function dimRoom(p: Painter, lights: Mask): void {
  const glasses = [WINDOW_GLASS, DOOR_GLASS, ...UPSTAIRS_XS.map(upstairsGlass)];
  for (let y = STAGE_TOP; y < STAGE_BOTTOM; y++) {
    for (let x = 0; x < STAGE_WIDTH; x++) {
      const isOutside = glasses.some((glass) => glass.has(x, y));
      if (!isOutside && !lights.has(x, y)) p.set(x, y, stepped(p.get(x, y), -1));
    }
  }
}

function drawInside(scene: Scene): Painter {
  const p = createStagePainter(tone('cream', 3));
  drawUpstairs(p, scene.sky);
  drawWall(p);
  drawFloor(p);
  drawWindow(p, scene);
  drawFrame(p);
  drawDoor(p, scene.sky);
  for (const [x, y] of LAMPS) p.stamp(LAMP, x - 3, y - 4, SCENE_COLORS);
  p.stamp(CHAIR_BACK, 62, 66, SCENE_COLORS);
  if (scene.lights) dimRoom(p, scene.lights);
  return p;
}

const NIGHT_SKY = tone('navy', 0);
const RAINY_NIGHT = drawInside({
  sky: NIGHT_SKY,
  // 비는 움직이는 그림으로 따로 얹으니(rain.ts) 어두운 하늘만 남긴다
  drawOutside: () => {},
  lights: ellipse(CENTER_X, 116, 0.1),
});

export const SHOP_INSIDES: readonly SpriteSource[] = [
  drawInside({ sky: tone('sky', 2), drawOutside: drawDayOutside, lights: null }).toSprite(
    'stage-shop',
  ),
  // 색은 화면 전체에서 한꺼번에 뺀다 (src/scenes/story/ColorDrain.ts)
  RAINY_NIGHT.toSprite('stage-rainy-night'),
  drawInside({
    sky: NIGHT_SKY,
    drawOutside: drawStarryOutside,
    lights: LAMP_LIGHT,
  }).toSprite('stage-warm-night'),
];

/** 비 오는 밤 배경 위에 겹쳐서 차례로 보여 주는 비 */
export const RAIN = drawRain(RAINY_NIGHT.toRows(), NIGHT_SKY);
