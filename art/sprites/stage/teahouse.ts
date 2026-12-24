import { ROOMS } from '../../../src/data/alley/rooms.ts';
import { blob, both, box, ellipse, polygon } from '../../mask.ts';
import { Painter } from '../../painter.ts';
import { stepped, tone, type Material } from '../../ramps.ts';
import { castShadow, drawFoliage, drawGlint, raised, scatter, sunken } from '../../scenery.ts';
import { TRANSPARENT, type SpriteSource } from '../../sprite.ts';
import { FLOOR_TOP, STAGE_BOTTOM, STAGE_TOP, STAGE_WIDTH, createStagePainter } from './size.ts';

// 찻집 안. 나무와 한지로 된 방이라 가게보다 차분하고 어둡다.
// 사람은 탁자와 계산대 너머에 있어서, 그 둘은 투명한 그림(drawTeahouseFurniture)에 따로 그려 사람 앞에 겹친다.
// 사람과 문의 자리는 src/data/alley/rooms.ts와 맞춘다

const { exit, guests } = ROOMS.teahouse;

// ── 천장과 벽 ──

/** 서까래가 보이는 천장. 세로 화면에서만 보인다 */
function drawCeiling(p: Painter): void {
  p.rect(0, STAGE_TOP, STAGE_WIDTH, -STAGE_TOP, tone('cream', 2));
  for (let x = 4; x < STAGE_WIDTH; x += 24) {
    raised(p, { left: x, top: STAGE_TOP, width: 9, height: -STAGE_TOP - 10 }, 'caramel', 2);
    castShadow(p, { left: x + 9, top: STAGE_TOP, width: 3, height: -STAGE_TOP - 10 });
  }
  raised(p, { left: 0, top: -62, width: STAGE_WIDTH, height: 9 }, 'caramel', 2);
  castShadow(p, { left: 0, top: -53, width: STAGE_WIDTH, height: 3 });
}

const WAINSCOT_TOP = 64;

function drawWall(p: Painter): void {
  p.rect(0, 0, STAGE_WIDTH, FLOOR_TOP, tone('cream', 3));
  // 기둥과 들보
  for (const x of [66, 122, 219, 290]) {
    raised(p, { left: x, top: 0, width: 5, height: FLOOR_TOP }, 'caramel', 2);
    castShadow(p, { left: x + 5, top: 9, width: 2, height: WAINSCOT_TOP - 9 });
  }
  raised(p, { left: 0, top: -10, width: STAGE_WIDTH, height: 18 }, 'caramel', 2);
  p.rect(0, 3, STAGE_WIDTH, 1, tone('caramel', 1));
  castShadow(p, { left: 0, top: 8, width: STAGE_WIDTH, height: 3 });
  // 아래쪽 판자벽
  p.rect(0, WAINSCOT_TOP, STAGE_WIDTH, FLOOR_TOP - WAINSCOT_TOP, tone('caramel', 2));
  for (let x = 0; x < STAGE_WIDTH; x += 10) {
    p.rect(x, WAINSCOT_TOP, 1, FLOOR_TOP - WAINSCOT_TOP, tone('caramel', 1));
    p.rect(x + 1, WAINSCOT_TOP, 1, FLOOR_TOP - WAINSCOT_TOP, tone('caramel', 3));
  }
  raised(p, { left: 0, top: WAINSCOT_TOP - 2, width: STAGE_WIDTH, height: 3 }, 'caramel', 3);
  p.rect(0, FLOOR_TOP - 3, STAGE_WIDTH, 3, tone('caramel', 1));
}

/** 마룻널. 앞으로 올수록 넓어진다 */
function drawFloor(p: Painter): void {
  let top = FLOOR_TOP;
  for (let row = 0; top < STAGE_BOTTOM; row++) {
    const height = 7 + row * 2;
    p.rect(0, top, STAGE_WIDTH, height, tone('hazel', 3));
    p.rect(0, top, STAGE_WIDTH, 1, tone('hazel', 4));
    p.rect(0, top + height - 1, STAGE_WIDTH, 1, tone('hazel', 2));
    const width = 52 + row * 12;
    for (let x = -Math.floor(scatter(row, 5) * width); x < STAGE_WIDTH; x += width) {
      p.rect(x, top, 1, height, tone('hazel', 2));
      const grain = x + 8 + Math.floor(scatter(x, row, 3) * (width - 26));
      p.rect(grain, top + Math.floor(height / 2), 12, 1, tone('hazel', 2));
    }
    top += height;
  }
  castShadow(p, { left: 0, top: FLOOR_TOP, width: STAGE_WIDTH, height: 4 });
}

// ── 문과 창 ──

const DOOR = { left: exit.x - 18, top: 22, width: 36 } as const;

/** 한지를 바른 미닫이문과 무명천 가림막 */
function drawDoor(p: Painter): void {
  const { left, top, width } = DOOR;
  const height = FLOOR_TOP - top;
  raised(p, { left: left - 3, top: top - 3, width: width + 6, height: height + 3 }, 'caramel', 1);
  p.rect(left, top, width, height, tone('gold', 4));
  for (let x = left + 6; x < left + width; x += 6) p.rect(x, top, 1, height, tone('caramel', 3));
  for (let y = top + 7; y < FLOOR_TOP - 12; y += 7) p.rect(left, y, width, 1, tone('caramel', 3));
  raised(p, { left, top: FLOOR_TOP - 12, width, height: 12 }, 'caramel', 2);
  raised(p, { left: left + width / 2 - 2, top, width: 4, height }, 'caramel', 2);
  for (const [dx, flap] of [
    [-1, 12],
    [12, 13],
    [26, 12],
  ] as const) {
    p.rect(left + dx, top - 1, flap, 17, tone('sage', 2))
      .rect(left + dx, top - 1, 1, 17, tone('sage', 3))
      .rect(left + dx + flap - 1, top - 1, 1, 16, tone('sage', 1))
      .rect(left + dx, top + 15, flap, 1, tone('sage', 1));
  }
  p.stamp(['.c.c...', '..c.c..', 'ccccc..', 'cccccc.', 'ccccc..', '.ccc...'], left + 15, top + 4, {
    c: tone('cream', 4),
  });
  p.rect(left - 4, top - 3, width + 8, 2, tone('caramel', 0));
  // 문 앞에 깐 자리
  p.cel(
    polygon(
      [left - 2, FLOOR_TOP + 5],
      [left + width + 2, FLOOR_TOP + 5],
      [left + width + 6, FLOOR_TOP + 14],
      [left - 6, FLOOR_TOP + 14],
    ),
    'sage',
    { base: 3, line: 1 },
  );
  p.rect(left, FLOOR_TOP + 9, width, 1, tone('sage', 2));
}

const WINDOW = { x: (guests.auntie.x + guests.youth.x) / 2, y: 37, radius: 21 } as const;

/** 단골 자리 위의 둥근 창. 창밖으로 골목의 나무가 보인다 */
function drawRoundWindow(p: Painter): void {
  const { x, y, radius } = WINDOW;
  p.cel(ellipse(x, y, radius + 4), 'caramel', { base: 2, line: 1 });
  p.fill(ellipse(x, y, radius + 1), tone('caramel', 1));
  const glass = ellipse(x, y, radius);
  p.fill(glass, tone('sky', 3));
  p.fill(both(ellipse(x - 6, y - 9, 11, 7), glass), tone('sky', 4));
  const outside = new Painter(STAGE_WIDTH, FLOOR_TOP);
  drawFoliage(outside, [
    [x - 15, y + 13, 9],
    [x - 2, y + 17, 10],
    [x + 13, y + 12, 10],
  ]);
  for (let dy = -radius; dy < radius; dy++) {
    for (let dx = -radius; dx < radius; dx++) {
      const leaf = outside.get(x + dx, y + dy);
      if (glass.has(x + dx, y + dy) && leaf !== TRANSPARENT) p.set(x + dx, y + dy, leaf);
    }
  }
  for (const dx of [-8, 7]) p.fill(both(box(x + dx, y - radius, 2, 50), glass), tone('caramel', 2));
  for (const dy of [-8, 7]) p.fill(both(box(x - radius, y + dy, 50, 2), glass), tone('caramel', 2));
  drawGlint(p, { left: x - 6, top: y - 6, width: 13, height: 13 }, x + 3);
}

// ── 벽에 놓인 것 ──

const CUP = ['.....', 'mmmmm', 'mmmmm', 'nmmmn', '.nnn.'];
/** 짝이 안 맞는 찻잔들. 한 줄에 놓인 차례대로 */
const SHELF_CUPS: readonly (readonly Material[])[] = [
  ['rose', 'sage', 'blueberry', 'cream', 'gold', 'red'],
  ['sky', 'caramel', 'lilac', 'sage', 'rose', 'navy'],
];

/** 할아버지 뒤의 찬장. 맨 위에 낡은 사진이 있다 */
function drawCupboard(p: Painter): void {
  const { x } = guests['tea-grandpa'];
  const left = x - 25;
  const width = 50;
  raised(p, { left, top: 26, width, height: 34 }, 'choco', 3);
  SHELF_CUPS.forEach((cups, row) => {
    const top = 28 + row * 16;
    sunken(p, { left: left + 2, top, width: width - 4, height: 14 }, 'choco', 2);
    cups.forEach((material, i) => {
      // 짝이 안 맞는 잔이라 높이도 조금씩 다르다
      const lift = (i + row) % 3 === 0 ? 1 : 0;
      p.stamp(CUP, left + 4 + i * 7, top + 8 - lift, {
        m: tone(material, 3),
        n: tone(material, 2),
      });
      if (lift > 0) p.rect(left + 5 + i * 7, top + 12, 3, 1, tone(material, 1));
    });
  });
  castShadow(p, { left, top: 60, width, height: 2 });
  // 액자 속 두 청년과 장기판
  const photo = { left: x + 6, top: 14, width: 15, height: 12 } as const;
  raised(p, photo, 'gold', 2);
  p.rect(photo.left + 2, photo.top + 2, 11, 8, tone('stone', 4))
    .rect(photo.left + 3, photo.top + 3, 3, 3, tone('stone', 1))
    .rect(photo.left + 9, photo.top + 3, 3, 3, tone('stone', 1))
    .rect(photo.left + 3, photo.top + 6, 3, 4, tone('stone', 2))
    .rect(photo.left + 9, photo.top + 6, 3, 4, tone('stone', 2))
    .rect(photo.left + 6, photo.top + 7, 3, 1, tone('stone', 0));
  drawFoliage(p, [[x - 14, 21, 5]], 'sage');
  raised(p, { left: x - 18, top: 22, width: 9, height: 4 }, 'stone', 2);
}

/** 네 폭에 걸쳐 산과 해를 그린 병풍 */
function drawFoldingScreen(p: Painter): void {
  const top = 24;
  const panel = 14;
  const height = FLOOR_TOP - top;
  castShadow(p, { left: 6, top: FLOOR_TOP, width: 60, height: 3 });
  const farHills = polygon(
    [5, 58],
    [16, 44],
    [26, 54],
    [38, 40],
    [52, 55],
    [61, 48],
    [61, 84],
    [5, 84],
  );
  const nearHills = polygon([5, 66], [14, 60], [30, 70], [46, 58], [61, 68], [61, 84], [5, 84]);
  for (let i = 0; i < 4; i++) {
    const left = 5 + i * panel;
    const y = top + (i % 2);
    raised(p, { left, top: y, width: panel, height }, 'choco', 3);
    const paper = box(left + 2, y + 2, panel - 4, height - 5);
    p.fill(paper, tone('cream', 4));
    p.fill(both(ellipse(40, 36, 4), paper), tone('red', 3));
    p.fill(both(farHills, paper), tone('haze', 4));
    p.fill(both(nearHills, paper), tone('sage', 3));
    // 접힌 쪽은 그늘이 진다
    if (i % 2 === 1) p.tint(paper, -1);
  }
  p.stamp(['u.u', '.u.'], 9, 32, { u: tone('haze', 0) }).stamp(['u.u', '.u.'], 14, 36, {
    u: tone('haze', 0),
  });
}

/** 오른쪽 끝의 대나무 족자와 찻잎 통 */
function drawTeaCorner(p: Painter): void {
  const scroll = { left: 298, top: 13, width: 18, height: 34 } as const;
  castShadow(p, { ...scroll, left: scroll.left + 2, top: scroll.top + 2 });
  p.rect(scroll.left, scroll.top, scroll.width, scroll.height, tone('sage', 2))
    .rect(scroll.left + 2, scroll.top + 4, scroll.width - 4, scroll.height - 8, tone('cream', 4))
    .rect(scroll.left - 1, scroll.top, scroll.width + 2, 2, tone('caramel', 1))
    .rect(scroll.left - 1, scroll.top + scroll.height - 2, scroll.width + 2, 2, tone('caramel', 1));
  p.stroke(tone('leaf', 1), [304, 41], [305, 31], [304, 19]);
  p.stroke(tone('leaf', 1), [310, 41], [310, 28]);
  for (const [x, y] of [
    [306, 23],
    [307, 31],
    [301, 27],
    [311, 34],
    [311, 27],
  ] as const) {
    p.rect(x, y, 2, 1, tone('leaf', 2)).set(x + 2, y + 1, tone('leaf', 2));
  }
  raised(p, { left: 297, top: 58, width: 24, height: 28 }, 'choco', 3);
  castShadow(p, { left: 297, top: 86, width: 24, height: 3 });
  sunken(p, { left: 300, top: 63, width: 20, height: 9 }, 'choco', 3);
  sunken(p, { left: 300, top: 74, width: 20, height: 9 }, 'choco', 3);
  p.rect(309, 67, 3, 2, tone('gold', 2)).rect(309, 78, 3, 2, tone('gold', 2));
  (['sage', 'red'] as const).forEach((material, i) => {
    const left = 299 + i * 10;
    const top = 49 + i * 2;
    raised(p, { left, top, width: 9, height: 58 - top }, material, 2);
    p.rect(left + 1, top + 3, 7, 3, tone('cream', 4)).rect(left, top, 9, 1, tone(material, 1));
  });
}

/** 천장에 매단 종이 등 */
function drawLantern(p: Painter, x: number, top: number): void {
  p.rect(x, -10, 1, top + 10, tone('caramel', 0));
  p.cel(
    blob([x - 7, top + 3], [x, top], [x + 8, top + 3], [x + 7, top + 13], [x - 6, top + 13]),
    'gold',
    {
      base: 4,
      line: 2,
    },
  );
  p.rect(x - 5, top + 5, 12, 1, tone('gold', 3)).rect(x - 5, top + 9, 12, 1, tone('gold', 3));
  p.rect(x - 3, top, 8, 1, tone('caramel', 1)).rect(x - 3, top + 14, 8, 1, tone('caramel', 1));
  p.rect(x, top + 15, 1, 4, tone('red', 2));
}

export function drawTeahouseInside(): SpriteSource {
  const p = createStagePainter(tone('cream', 3));
  drawCeiling(p);
  drawWall(p);
  drawFloor(p);
  drawFoldingScreen(p);
  drawDoor(p);
  drawRoundWindow(p);
  drawCupboard(p);
  drawTeaCorner(p);
  for (const x of [137, 212]) drawLantern(p, x, 12);
  return p.toSprite('stage-teahouse');
}

// ── 사람 앞에 놓이는 것 ──

const TABLE = { left: guests.auntie.x - 21, right: guests.youth.x + 21, top: 92 } as const;
const COUNTER = {
  left: guests['tea-grandpa'].x - 25,
  right: guests['tea-grandpa'].x + 25,
} as const;
const FRONT_BOTTOM = 114;

/** 단골 둘이 앉은 낮은 찻상 */
function drawLowTable(p: Painter): void {
  const { left, right, top } = TABLE;
  const width = right - left;
  for (const x of [left + 4, right - 8]) {
    raised(p, { left: x, top: top + 9, width: 4, height: FRONT_BOTTOM - top - 9 }, 'choco', 3);
  }
  p.rect(left + 8, top + 9, width - 16, 5, tone('choco', 1));
  p.cel(box(left, top, width, 11, 2), 'choco', { base: 4, line: 1 });
  p.rect(left + 1, top + 7, width - 2, 3, tone('choco', 3));
  // 찻주전자, 잔 둘, 과자 접시
  p.stamp(
    ['...mm....', '..mmmm..m', '.mmmmmmmm', 'mmmmmmmm.', 'mmmmmmm..', '.nnnnn...'],
    left + 25,
    top - 3,
    { m: tone('sage', 3), n: tone('sage', 1) },
  );
  for (const [x, material] of [
    [left + 10, 'rose'],
    [right - 16, 'sky'],
  ] as const) {
    p.stamp(CUP, x, top - 2, { m: tone(material, 4), n: tone(material, 2) });
    p.rect(x + 1, top - 1, 3, 1, tone('caramel', 2));
  }
}

const KETTLE = [
  '....bb.......',
  '..b....b.....',
  '.b......b....',
  '.b..kk..b....',
  '..kkkkkk...kk',
  '.kllkkkkk.kk.',
  'klkkkkkkkkk..',
  'kkkkkkkkkk...',
  'kkkkkkkkkk...',
  '.KKKKKKKK....',
];
const STEAM = ['.s..', 's...', '.s.s', '..s.', '.s..'];

/** 할아버지의 계산대. 주전자와 차를 담아 갈 통이 놓여 있다 */
function drawCounter(p: Painter): void {
  const { left, right } = COUNTER;
  const width = right - left;
  const top = 86;
  raised(
    p,
    { left: left + 2, top: top + 5, width: width - 4, height: FRONT_BOTTOM - top - 5 },
    'caramel',
    2,
  );
  for (const dx of [5, 20, 35]) {
    sunken(p, { left: left + dx, top: top + 9, width: 11, height: 15 }, 'caramel', 2);
  }
  raised(p, { left, top, width, height: 5 }, 'caramel', 3);
  castShadow(p, { left: left + 2, top: top + 5, width: width - 4, height: 2 });
  p.stamp(KETTLE, left + 1, top - 9, {
    b: tone('caramel', 0),
    k: tone('night', 2),
    l: tone('night', 4),
    K: tone('night', 0),
  });
  p.stamp(STEAM, left + 12, top - 14, { s: tone('silver', 4) });
  drawFlask(p, right - 11, top - 12);
}

/** 냉차를 담아 갈 통 */
function drawFlask(p: Painter, left: number, top: number): void {
  p.cel(box(left, top + 2, 8, 11, 1), 'sage', { base: 3, line: 0 });
  p.rect(left + 1, top + 5, 6, 3, tone('cream', 4)).rect(left + 2, top, 4, 3, tone('sage', 1));
  p.rect(left + 6, top + 3, 1, 9, stepped(tone('sage', 3), -1));
}

export function drawTeahouseFurniture(): SpriteSource {
  const p = new Painter(STAGE_WIDTH, STAGE_BOTTOM - STAGE_TOP, TRANSPARENT, STAGE_TOP);
  drawLowTable(p);
  drawCounter(p);
  return p.toSprite('stage-teahouse-furniture');
}
