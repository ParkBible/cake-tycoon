import {
  ALLEY_MARKS,
  REPAIR_STATES,
  type AlleyMark,
  type RepairState,
} from '../../src/data/alley/cast.ts';
import { ABILITY_IDS, type AbilityId } from '../../src/data/abilities.ts';
import { shadeOf } from '../hair.ts';
import { blob, box, ellipse, polygon, union, without } from '../mask.ts';
import type { Layer } from '../mini.ts';
import { Painter } from '../painter.ts';
import { tone, type Material } from '../ramps.ts';
import { SCENE_COLORS, drawFoliage, raised } from '../scenery.ts';
import type { SpriteSource } from '../sprite.ts';

// 골목에서 움직이거나 모습이 바뀌는 물건과, 머리 위에 뜨는 표시. 그대로 있는 것은 stage/alley.ts가 그린다

// ── 덕배의 과일 트럭. 왼쪽이 앞이다 ──

const TRUCK = { width: 86, height: 58, groundY: 56 } as const;

const wheel = (centerX: number): Layer => {
  return (p) => {
    const tire = ellipse(centerX, TRUCK.groundY - 7, 7);
    p.cel(tire, 'night', { base: 2, line: 0, shade: shadeOf(tire, 1.4) });
    p.cel(ellipse(centerX, TRUCK.groundY - 7, 3.6), 'silver', { line: 1 });
    p.set(centerX - 1, TRUCK.groundY - 9, tone('silver', 4));
  };
};
const CAB: Layer = (p) => {
  const cab = blob([3, 42], [3, 34], [6, 31], [10, 20], [14, 18], [30, 18], [30, 49], [4, 49]);
  p.cel(cab, 'sky', { base: 2, line: 0, shade: union(box(0, 42, 32, 8), box(27, 18, 4, 32)) });
  p.cel(polygon([12, 21], [26, 21], [26, 32], [8.6, 32]), 'sky', { base: 4, line: 1 });
  p.stroke(tone('sky', 3), [15, 31], [20, 22]).stroke(tone('sky', 3), [17, 31], [22, 22]);
  p.rect(18, 34, 1, 13, tone('sky', 1)).rect(22, 36, 4, 1, tone('sky', 0));
  // 전조등과 범퍼
  p.cel(box(3, 37, 4, 5, 1.6), 'gold', { base: 4, line: 1 });
  raised(p, { left: 1, top: 45, width: 28, height: 4 }, 'cream', 4);
};
const BED: Layer = (p) => {
  raised(p, { left: 31, top: 38, width: 53, height: 11 }, 'sky', 2);
  p.rect(32, 43, 51, 1, tone('sky', 1));
  for (const x of [44, 57, 70]) p.rect(x, 39, 1, 9, tone('sky', 1));
};
/** 나무 상자에 담긴 과일 */
const fruitCrate = (left: number, fruit: Material, leaf: boolean): Layer => {
  return (p) => {
    for (const [dx, dy] of [
      [2, 0],
      [7, -1],
      [11, 0],
      [4.6, -3],
      [9, -3.4],
    ] as const) {
      const ball = ellipse(left + dx + 1, 30 + dy, 3);
      p.cel(ball, fruit, { base: 2, line: 1, light: ellipse(left + dx, 29 + dy, 1.2) });
      if (leaf) p.set(left + Math.round(dx) + 1, Math.round(27 + dy), tone('leaf', 1));
    }
    raised(p, { left: left - 1, top: 31, width: 16, height: 8 }, 'caramel', 3);
    p.rect(left, 35, 14, 1, tone('caramel', 1));
  };
};
const AWNING: Layer = (p) => {
  for (const x of [33, 81])
    p.rect(x, 14, 2, 25, tone('silver', 1)).rect(x, 14, 1, 25, tone('silver', 2));
  p.cel(polygon([33, 5], [83, 5], [86, 14], [30, 14]), 'cream', { base: 4, line: 1 });
  for (let i = 0; i < 7; i++) {
    const left = 30 + i * 8;
    const stripe = i % 2 === 0 ? 'leaf' : 'cream';
    const base = stripe === 'leaf' ? 2 : 4;
    p.fill(
      polygon([33 + i * 7.1, 6], [36.6 + i * 7.1, 6], [left + 7, 14], [left, 14]),
      tone(stripe, base),
    );
    p.cel(union(box(left, 14, 8, 3), ellipse(left + 4, 17, 4, 2.6)), stripe, { base, line: 1 });
  }
  p.rect(33, 5, 50, 1, tone('leaf', 1));
};
const TRUCK_LAYERS: readonly Layer[] = [
  (p) => void p.fill(box(8, 47, 74, 5), tone('night', 1)),
  (p) => void p.rect(35, 17, 46, 21, tone('choco', 1)),
  fruitCrate(36, 'red', true),
  fruitCrate(51, 'gold', false),
  fruitCrate(66, 'leaf', false),
  BED,
  AWNING,
  CAB,
  wheel(17),
  wheel(68),
];

// ── 찻집 간판 ──

const SIGN = { width: 38, height: 30 } as const;
/** slope는 오른쪽 끝이 처진 높이 */
const teaSign =
  (slope: number): Layer =>
  (p) => {
    const at = (x: number): number => Math.round(((x - 4) / 30) * slope);
    p.stroke(tone('caramel', 0), [7, 0], [7, 7]);
    // 기운 간판은 오른쪽 줄이 끊어져 있다
    p.stroke(tone('caramel', 0), [30, 0], [30, slope > 0 ? 3 : 7]);
    p.cel(polygon([4, 6], [34, 6 + slope], [34, 20 + slope], [4, 20]), 'choco', {
      base: 3,
      line: 1,
    });
    p.fill(polygon([7, 9], [31, 9 + slope], [31, 17 + slope], [7, 17]), tone('cream', 4));
    const cup = [
      '.M..M...',
      '..M..M..',
      'mmmmmm..',
      'mmmmmmMM',
      'mmmmmm.M',
      '.mmmmMM.',
      '..mmm...',
    ];
    cup.forEach((row, y) => {
      [...row].forEach((_, x) => {
        p.stamp([row[x] ?? '.'], 15 + x, 9 + y + at(15 + x), SCENE_COLORS);
      });
    });
  };

// ── 빵집 앞 화분 ──

const POT = { width: 24, height: 24, groundY: 23 } as const;
const FLOWER = ['.p.', 'pgp', '.p.'];
const POT_PARTS: Readonly<Record<RepairState, Layer>> = {
  broken: (p) => {
    // 쏟아진 흙 위에 꽃이 쓰러져 있다
    p.cel(union(ellipse(12, 21, 9, 3), ellipse(9, 18.4, 4, 3)), 'choco', { base: 2, line: 1 });
    p.stroke(tone('leaf', 1), [9, 17], [14, 13], [19, 14]);
    p.stroke(tone('leaf', 2), [10, 17], [15, 16], [17, 18]);
    p.stamp(FLOWER, 18, 12, SCENE_COLORS).stamp(FLOWER, 13, 11, SCENE_COLORS);
    p.cel(polygon([1, 13], [7, 11.6], [6, 16], [8, 22], [3, 22]), 'caramel', { base: 2, line: 1 });
    p.cel(polygon([18, 18.6], [22, 20], [21, 23], [16, 23]), 'caramel', { base: 2, line: 1 });
  },
  fixed: (p) => {
    drawFoliage(
      p,
      [
        [8, 9, 4],
        [15, 9, 4],
        [12, 6, 4],
      ],
      'leaf',
    );
    for (const [x, y] of [
      [5, 6],
      [11, 2],
      [15, 7],
      [10, 8],
    ] as const) {
      p.stamp(FLOWER, x, y, SCENE_COLORS);
    }
    const pot = polygon([5, 13], [19, 13], [16.6, 23], [7.4, 23]);
    p.cel(pot, 'caramel', { base: 2, line: 1, shade: shadeOf(pot, 2) });
    raised(p, { left: 4, top: 12, width: 16, height: 3 }, 'caramel', 3);
    // 붙인 자국
    p.stroke(tone('cream', 3), [9, 16], [11, 18], [10, 20], [12, 22]);
  },
};

// ── 그 밖의 물건 ──

/** 분홍 보자기로 싼 할머니의 짐 */
const BUNDLE: Layer = (p) => {
  const cloth = blob([12, 8], [20, 10], [24, 17], [22, 23], [12, 24.6], [3, 23], [1, 17], [5, 10]);
  p.cel(cloth, 'berry', { line: 1, shade: shadeOf(cloth, 3) });
  for (const [x, y] of [
    [7, 13],
    [15, 14],
    [10, 18],
    [18, 19],
    [5, 19],
  ] as const) {
    p.stamp(['.c.', 'cgc', '.c.'], x - 1, y - 1, SCENE_COLORS);
  }
  p.cel(blob([12, 9], [5, 7], [3, 2], [8, 2]), 'berry', { line: 1 });
  p.cel(blob([13, 9], [20, 7], [22, 2], [17, 2]), 'berry', { line: 1 });
  p.cel(ellipse(12.5, 8, 3, 2.6), 'berry', { base: 2, line: 1 });
};
const WATERMELON_BOX: Layer = (p) => {
  for (const x of [7, 16]) {
    const melon = ellipse(x + 1, 6, 5);
    p.cel(melon, 'leaf', { base: 2, line: 0, light: ellipse(x - 1, 4, 1.6) });
    for (const stripe of [x - 2, x + 1, x + 4]) {
      p.recolor(box(stripe, 1, 1, 9), tone('leaf', 2), tone('leaf', 1));
    }
  }
  raised(p, { left: 1, top: 7, width: 23, height: 12 }, 'caramel', 3);
  p.rect(2, 12, 21, 1, tone('caramel', 1)).rect(2, 13, 21, 1, tone('caramel', 4));
};
const PUDDLE: Layer = (p) => {
  const water = union(ellipse(14, 4.4, 13, 3.6), ellipse(20, 6, 9, 2.6));
  p.cel(water, 'sky', { base: 2, line: 1 });
  p.fill(ellipse(11, 3.6, 6, 1.2), tone('sky', 4));
  p.rect(18, 5, 5, 1, tone('sky', 4));
};

// ── 머리 위에 뜨는 표시 ──

const BANG = ['xxx', 'xxx', 'xxx', 'xxx', '.x.', '...', 'xxx', 'xxx'];
const BUBBLE = { width: 15, height: 18 } as const;
const bubble =
  (material: Material, base: 2 | 3 | 4): Layer =>
  (p) => {
    const mask = union(box(1, 1, 13, 13, 4), polygon([5, 13], [10, 13], [7.5, 17]));
    p.cel(mask, material, { base, line: 0 });
  };
/** 노란 것은 메인 이야기, 흰 것은 동네 일, 회색은 아직 못 하는 일 */
const bang =
  (material: Material, base: 2 | 3 | 4, color: string): Layer =>
  (p) => {
    bubble(material, base)(p);
    p.stamp(BANG, 6, 3, { x: color });
  };
/** 가게에 붙는 부탁 쪽지. 압정으로 꽂혀 있다 */
const NOTE = [
  '...rR...',
  'nnnrrnnn',
  'nNNNNNNn',
  'nNllllNn',
  'nNNNNNNn',
  'nNlllNNn',
  'nNNNNNNn',
  'nnnnnnnn',
];
const HEART = ['.xx.xx.', 'xXxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
const MARKS: Readonly<Record<AlleyMark, Layer>> = {
  main: bang('gold', 3, tone('red', 1)),
  errand: bang('cream', 4, tone('berry', 2)),
  locked: bang('silver', 2, tone('silver', 4)),
  favor: (p) => {
    bubble('sky', 3)(p);
    p.stamp(NOTE, 4, 3, {
      n: tone('caramel', 1),
      N: tone('cream', 4),
      l: tone('caramel', 2),
      r: tone('red', 1),
      R: tone('red', 3),
    });
  },
  heart: (p) => {
    bubble('cream', 4)(p);
    p.stamp(HEART, 4, 4, { x: tone('rose', 2), X: tone('rose', 4) });
  },
  rumor: (p) => {
    bubble('cream', 4)(p);
    for (const x of [3, 6, 9]) p.rect(x, 6, 2, 2, tone('caramel', 1));
  },
  scared: (p) => {
    const drop = { t: tone('sky', 0), T: tone('sky', 2), c: tone('cream', 4) };
    p.stamp(['..t..', '.tTt.', '.tTt.', 'tcTTt', 'tTTTt', '.ttt.'], 1, 8, drop);
    p.stamp(['.t.', 'tTt', 'tTt', '.t.'], 9, 4, drop);
  },
};

// ── 화면 위쪽에 적는 표시 ──

const ICON = { width: 14, height: 14 } as const;
const SUN_FACE = ellipse(7, 7, 4);
const sun =
  (material: Material, base: 2 | 3): Layer =>
  (p) => {
    const ray = tone(material, base === 3 ? 2 : 1);
    for (const [x, y] of [
      [6, 0],
      [6, 12],
      [0, 6],
      [12, 6],
      [2, 2],
      [10, 2],
      [2, 10],
      [10, 10],
    ] as const) {
      p.rect(x, y, 2, 2, ray);
    }
    p.cel(SUN_FACE, material, { base, line: 1 });
  };
const ABILITY_ICONS: Readonly<Record<AbilityId, Layer>> = {
  // 불끈 쥔 주먹
  stamina: (p) => {
    p.cel(box(2, 3, 10, 8, 2.6), 'skin', { base: 2, line: 0 });
    for (const x of [5, 7, 9]) p.rect(x, 4, 1, 4, tone('skin', 1));
    p.cel(box(2, 7, 6, 3, 1), 'skin', { base: 3, line: 1 });
    p.rect(3, 11, 8, 2, tone('red', 2)).rect(3, 13, 8, 1, tone('red', 1));
  },
  // 실을 꿴 바늘
  dexterity: (p) => {
    p.stroke(tone('silver', 0), [2, 12], [11, 3]).stroke(tone('silver', 2), [2, 11], [10, 3]);
    p.cel(without(ellipse(11, 3, 2.6), ellipse(11, 3, 1)), 'silver', { base: 2, line: 0 });
    p.stroke(tone('berry', 2), [11, 3], [12, 7], [8, 9], [11, 12], [6, 13]);
  },
  kindness: (p) => {
    const heart = [
      '.bb..bb.',
      'bHhbbhhb',
      'bhhhhhhb',
      'bhhhhhhb',
      '.bhhhhb.',
      '..bhhb..',
      '...bb...',
    ];
    p.stamp(heart, 3, 4, { b: tone('rose', 0), h: tone('rose', 2), H: tone('rose', 4) });
  },
};

const drawn = (
  name: string,
  { width, height }: { readonly width: number; readonly height: number },
  ...layers: readonly Layer[]
): SpriteSource => {
  const p = new Painter(width, height);
  for (const layer of layers) layer(p);
  return p.toSprite(name);
};
/** 바깥선을 두르고 발밑 그림자를 깐다. 안고 다니는 것처럼 땅에 닿지 않으면 shadowWidth는 null */
const placed = (
  name: string,
  size: { readonly width: number; readonly height: number },
  shadowWidth: number | null,
  ...layers: readonly Layer[]
): SpriteSource => {
  const p = new Painter(size.width, size.height);
  for (const layer of layers) layer(p);
  p.silhouette();
  if (shadowWidth !== null) {
    p.groundShadow(ellipse(size.width / 2 + 1, size.height - 2, shadowWidth / 2, 2));
  }
  return p.toSprite(name);
};

export const ALLEY_PROPS: readonly SpriteSource[] = [
  placed('alley-truck', TRUCK, 80, ...TRUCK_LAYERS),
  ...REPAIR_STATES.map((state) =>
    drawn(`alley-sign-${state}`, SIGN, teaSign(state === 'broken' ? 8 : 0)),
  ),
  ...REPAIR_STATES.map((state) => placed(`alley-pot-${state}`, POT, 20, POT_PARTS[state])),
  placed('alley-bundle', { width: 26, height: 26 }, null, BUNDLE),
  placed('alley-box', { width: 26, height: 21 }, 24, WATERMELON_BOX),
  drawn('alley-puddle', { width: 30, height: 9 }, PUDDLE),
  ...ALLEY_MARKS.map((mark) => drawn(`alley-mark-${mark}`, BUBBLE, MARKS[mark])),
  drawn('sun-up', ICON, sun('gold', 3)),
  drawn('sun-down', ICON, sun('silver', 2)),
  ...ABILITY_IDS.map((id) => drawn(`ability-${id}`, ICON, ABILITY_ICONS[id])),
];
