import { NEIGHBOR_IDS, type NeighborId } from '../../../src/data/alley/cast.ts';
import { shadeOf } from '../../hair.ts';
import {
  both,
  box,
  ellipse,
  polygon,
  shifted,
  union,
  without,
  type Mask,
  type Point,
} from '../../mask.ts';
import type { Layer } from '../../mini.ts';
import { tone, type Material, type Tone } from '../../ramps.ts';
import type { SpriteSource } from '../../sprite.ts';
import {
  FACE_COLORS,
  RIBBON,
  STANDING,
  blush,
  drawLockPair,
  drawParting,
  drawStanding,
  facing,
  mouth,
  openEyes,
  pair,
  shape,
  strand,
  stroke,
  symmetric,
} from '../../standing.ts';

// 골목 이웃들의 큰 그림. 골목에 서 있는 작은 그림(alleyPeople.ts)과 머리 모양과 옷이 같다.

const CX = STANDING.centerX;

// ── 같이 쓰는 몸 ──

const NECK: Layer = (p) =>
  void p.cel(symmetric([4, 44], [4, 54], [3, 57]), 'skin', { base: 2, line: 1 });

const FACE = symmetric([12, 18], [16, 27], [16, 36], [13, 42], [7, 46], [1, 47.6]);
/** hairline은 머리카락이나 모자가 끝나는 높이. 그 아래까지 그늘이 진다 */
const face =
  (hairline: number): Layer =>
  (p) =>
    void p.cel(FACE, 'skin', { line: 1, shade: box(0, 0, STANDING.width, hairline + 2) });
const EARS: Layer = (p) => {
  for (const ear of pair(ellipse(CX - 16.4, 35, 3, 4))) p.cel(ear, 'skin', { line: 1 });
};

/** 어깨에서 대화창 아래까지 곧게 내린 팔과 몸통. half는 어깨너비의 반 */
const clothed =
  (material: Material, half: number, base: Tone = 3): Layer =>
  (p) => {
    const body = symmetric([6, 50], [half - 3, 53], [half, 60], [half - 1, 98], [8, 100]);
    p.cel(body, material, { base, line: 1, shade: shadeOf(body, 3) });
    for (const side of [-1, 1]) {
      const sleeve = strand(
        [(half - 3) * side, 58, 4.6],
        [(half + 2) * side, 70, 5],
        [(half + 2.6) * side, 98, 4.6],
      );
      p.cel(sleeve, material, { base, line: 1, shade: shadeOf(sleeve, 2) });
    }
  };

/** 머리를 둥글게 감싸는 윤기 */
const shineOn = (mask: Mask, dome: Mask): Mask =>
  both(
    mask,
    without(
      without(dome, shifted(dome, 0, 3)),
      union(box(CX - 5, 0, 2, 40), box(CX + 8, 0, 2, 40)),
    ),
  );

type Parting = readonly [tip: Point, middle: Point, root: Point];
const cap =
  (mask: Mask, hair: Material, dome: Mask, partings: readonly Parting[]): Layer =>
  (p) => {
    p.cel(mask, hair, { line: 1, shade: shadeOf(mask, 1.6) });
    p.tint(shineOn(mask, dome), 1);
    for (const points of partings) drawParting(p, hair, ...points);
  };

// ── 덕배: 밀짚모자를 쓴 과일 장수 ──

const STRIPED_SHIRT: Layer = (p) => {
  clothed('cream', 18, 4)(p);
  for (let y = 58; y < STANDING.height; y += 7) {
    p.recolor(box(0, y, STANDING.width, 3), tone('cream', 4), tone('sage', 3));
    p.recolor(box(0, y, STANDING.width, 3), tone('cream', 3), tone('sage', 2));
  }
  p.cel(shape([-6, 49], [6, 49], [3, 55], [0, 56], [-3, 55]), 'skin', { base: 2, line: 1 });
};
const FRUIT_APRON: Layer = (p) => {
  for (const strap of pair(box(CX - 11, 53, 4, 14))) p.cel(strap, 'sage', { base: 2, line: 1 });
  const bib = symmetric([10, 65], [11, 76], [14, 80], [15, 98], [6, 100]);
  p.cel(bib, 'sage', { base: 2, line: 1, shade: shadeOf(bib, 3) });
  // 주머니에 꽂아 둔 딸기 그림
  p.cel(box(CX - 8, 80, 16, 14, 2), 'sage', { base: 3, line: 1 });
  p.stamp(['.f.f.', 'rfffr', 'rrrrr', 'rcrrr', '.rrr.', '..r..'], CX - 2, 69, {
    f: tone('leaf', 1),
    r: tone('red', 2),
    c: tone('gold', 4),
  });
};
const STRAW_HAT: Layer = (p) => {
  const crown = shape([0, 1], [10, 2], [13, 8], [14, 20], [-14, 20], [-13, 8], [-10, 2]);
  p.cel(crown, 'gold', { line: 1, shade: box(CX + 7, 0, 10, 22) });
  p.fill(both(crown, box(0, 13, STANDING.width, 5)), tone('sage', 2));
  p.fill(both(crown, box(0, 13, STANDING.width, 1)), tone('sage', 3));
  const brim = ellipse(CX, 21, 26, 5.6);
  p.cel(brim, 'gold', { line: 1, shade: shadeOf(brim, 2) });
  // 짚을 엮은 결
  for (const [x, y] of [
    [-20, 21],
    [-14, 23],
    [-8, 21],
    [-2, 23],
    [4, 21],
    [10, 23],
    [16, 21],
    [-7, 6],
    [-1, 4],
    [4, 7],
    [-9, 10],
    [0, 10],
    [7, 10],
  ] as const) {
    p.rect(CX + x, y, 3, 1, tone('gold', 2)).rect(CX + x + 1, y + 1, 3, 1, tone('gold', 4));
  }
};
const DEOKBAE: readonly Layer[] = [
  NECK,
  STRIPED_SHIRT,
  FRUIT_APRON,
  EARS,
  face(25),
  blush(8, 39),
  (p) =>
    drawLockPair(
      p,
      [
        [15, 24, 3],
        [16.4, 31, 2.4],
        [15.4, 37, 0.8],
      ],
      { hair: 'choco', base: 2 },
    ),
  openEyes({
    rows: ['.KKKK.', 'KPPPPK', '.PPPP.', '.PmmP.', '.mllm.', '..ll..'],
    apart: 4,
    top: 32,
    iris: 'amber',
    shine: [1, 1],
  }),
  facing(['...KKK', 'KKKK..'], 4, 28),
  mouth(['q.....q', '.qqqqq.', '..RRR..'], 41),
  // 까칠한 턱
  (p) => void p.stamp(['s.s.s.s', '.s.s.s.'], CX - 3, 44, { s: tone('skin', 2) }),
  STRAW_HAT,
];

// ── 찻집 할아버지: 흰머리와 콧수염 ──

const SWEPT = shape(
  [0, 5],
  [10, 6],
  [17, 12],
  [19, 22],
  [18, 32],
  [16, 30],
  [15.6, 24],
  [10, 19],
  [0, 17.4],
  [-8, 19],
  [-15, 24],
  [-16, 30],
  [-18, 32],
  [-19, 22],
  [-17, 12],
  [-10, 6],
);
const SWEPT_PARTINGS: readonly Parting[] = [
  [
    [-6, 18],
    [-2, 13],
    [3, 8],
  ],
  [
    [2, 16],
    [6, 13],
    [9, 9],
  ],
  [
    [11, 19],
    [13, 16],
    [14, 12],
  ],
];
const swept = cap(SWEPT, 'silver', ellipse(CX, 28, 18, 18), SWEPT_PARTINGS);
const VEST: Layer = (p) => {
  clothed('caramel', 18, 2)(p);
  // 셔츠와 넥타이
  p.cel(polygon([CX - 7, 50], [CX + 7, 50], [CX, 74]), 'cream', { base: 4, line: 2 });
  p.cel(polygon([CX - 2, 55], [CX + 2, 55], [CX + 3, 68], [CX, 72], [CX - 3, 68]), 'red', {
    base: 2,
    line: 1,
  });
  p.cel(box(CX - 2, 53, 4, 3, 1), 'red', { base: 2, line: 1 });
  for (const lapel of pair(shape([1, 74], [8, 50], [12, 56], [8, 62], [9, 66]))) {
    p.cel(lapel, 'caramel', { base: 3, line: 1 });
  }
  for (const y of [79, 87]) p.cel(ellipse(CX + 0.5, y, 1.8), 'gold', { line: 1 });
  p.cel(box(CX - 14, 76, 8, 2), 'caramel', { base: 3, line: 1 });
  // 가슴 주머니에 꽂은 손수건
  p.stamp(['c.c', 'ccc'], CX - 12, 74, FACE_COLORS);
};
/** 나이 든 사람의 가늘게 뜬 눈 */
const NARROW_EYES = facing(['.KKKKK.', 'K.KKKK.', '...KK..'], 4, 33);
const TEA_GRANDPA: readonly Layer[] = [
  NECK,
  VEST,
  EARS,
  face(20),
  blush(9, 39),
  NARROW_EYES,
  (p) => {
    const white = { x: tone('silver', 3), X: tone('silver', 1) };
    for (const [rows, left] of [
      [['..xxxx.', 'xxxxXXX', 'xXX....'], CX - 12],
      [['.xxxx..', 'XXXxxxx', '....XXx'], CX + 5],
    ] as const) {
      p.stamp(rows, left, 27, white);
    }
    const mustache = shape([0, 38.6], [6, 39.4], [10, 43], [5, 43.6], [0, 42]);
    for (const half of pair(mustache)) p.cel(half, 'silver', { line: 1 });
  },
  mouth(['qqq'], 44),
  // 눈가의 주름
  facing(['r', '.', 'r'], 13, 33),
  swept,
];

// ── 할머니: 쪽 찐 머리에 안경 ──

const BUN: Layer = (p) => {
  const bun = ellipse(CX, 6, 9, 6.4);
  p.cel(bun, 'silver', { base: 2, line: 1, shade: shadeOf(bun, 2) });
  stroke(p, tone('silver', 1), [-5, 4], [0, 5], [4, 9]);
  stroke(p, tone('silver', 3), [-6, 6], [-2, 7], [1, 10]);
  // 꽃 비녀
  p.stamp(['.p.', 'pgp', '.p.'], CX + 7, 5, { p: tone('rose', 2), g: tone('gold', 4) });
};
const KNIT: Layer = (p) => {
  clothed('rose', 16)(p);
  for (const flap of pair(shape([0, 51], [-10, 50], [-22, 59], [-23, 70], [-12, 72], [0, 78]))) {
    p.cel(flap, 'cream', { base: 4, line: 2, shade: shadeOf(flap, 2) });
  }
  // 뜨개 숄의 무늬와 술
  for (const [x, y] of [
    [-16, 62],
    [-10, 58],
    [-9, 66],
    [-17, 67],
    [8, 58],
    [14, 62],
    [8, 66],
    [15, 67],
  ] as const) {
    p.stamp(['d.d', '.d.', 'd.d'], CX + x, y, { d: tone('cream', 2) });
  }
  p.stamp(['.p.p.', 'ppgpp', '.pgp.', 'ppgpp', '.p.p.'], CX - 2, 62, {
    p: tone('berry', 3),
    g: tone('gold', 3),
  });
};
const ROUND_GLASSES: Layer = (p) => {
  const rim = tone('gold', 1);
  const rims = without(ellipse(CX - 9, 35, 6.6, 5.6), ellipse(CX - 9, 35, 5.6, 4.6));
  for (const lens of pair(rims)) p.fill(lens, rim);
  p.rect(CX - 3, 34, 6, 1, rim);
};
const SUNDEOK: readonly Layer[] = [
  NECK,
  KNIT,
  BUN,
  face(20),
  blush(9, 41),
  NARROW_EYES,
  // 옅은 눈썹
  (p) => {
    const brow = { x: tone('silver', 1) };
    p.stamp(['...xxx', 'xxx...'], CX - 11, 28, brow).stamp(['xxx...', '...xxx'], CX + 5, 28, brow);
  },
  // 무뚝뚝하게 다문 입
  mouth(['.qqqq.', 'q....q'], 43),
  ROUND_GLASSES,
  swept,
];

// ── 학생: 양 갈래 머리 ──

const PIGTAILS: Layer = (p) => {
  drawLockPair(
    p,
    [
      [18, 26, 3],
      [23, 32, 4.4],
      [23, 44, 5],
      [25, 54, 4],
      [23, 63, 0.8],
    ],
    { hair: 'hazel', base: 2 },
  );
  drawLockPair(
    p,
    [
      [18, 26, 2.4],
      [21, 34, 3],
      [20.4, 45, 2.8],
      [21.4, 55, 0.6],
    ],
    { hair: 'hazel', isShiny: true },
  );
};
const HAIR_TIES: Layer = (p) => {
  for (const tie of pair(ellipse(CX - 18.4, 26, 3))) p.cel(tie, 'berry', { line: 1 });
};
const YUNA_FRINGE = shape(
  [0, 5],
  [9, 6],
  [17, 11],
  [20, 21],
  [19, 33],
  [16.4, 38],
  [16, 28],
  [13, 32],
  [9, 31],
  [7, 27],
  [4, 32],
  [-1, 32.6],
  [-4, 27],
  [-7, 32],
  [-12, 32],
  [-16, 28],
  [-16.4, 38],
  [-19, 33],
  [-20, 21],
  [-17, 11],
  [-9, 6],
);
const YUNA_PARTINGS: readonly Parting[] = [
  [
    [-4, 28],
    [-4, 22],
    [-2, 11],
  ],
  [
    [7, 28],
    [7, 22],
    [5, 13],
  ],
  [
    [-12, 30],
    [-12, 24],
    [-10, 16],
  ],
];
const UNIFORM: Layer = (p) => {
  clothed('cream', 14, 4)(p);
  p.cel(shape([-5, 49], [5, 49], [0, 60]), 'skin', { base: 2, line: 1 });
  for (const flap of pair(shape([0, 62], [-5, 50], [-14, 54], [-13, 62], [-6, 66]))) {
    p.cel(flap, 'navy', { base: 2, line: 1 });
  }
  for (const side of [-1, 1]) {
    stroke(p, tone('cream', 4), [12 * side, 58], [6 * side, 63], [1.4 * side, 60]);
  }
  p.stamp(RIBBON, CX - 3, 61, FACE_COLORS);
  // 책가방 끈
  for (const strap of pair(strand([-11, 66, 1.6], [-11.6, 80, 1.6], [-13, 98, 1.6]))) {
    p.cel(strap, 'choco', { line: 1 });
  }
  p.cel(symmetric([13, 86], [16, 98], [6, 100]), 'navy', { base: 2, line: 1 });
};
const YUNA: readonly Layer[] = [
  PIGTAILS,
  NECK,
  UNIFORM,
  face(30),
  blush(9, 41),
  openEyes({
    rows: [
      '..KKKKK..',
      '.KKKKKKK.',
      'KKKPPPPKK',
      'K.wPPPPK.',
      '..wPPPPK.',
      '..wPmmPK.',
      '..wmllmK.',
      '...LLll..',
    ],
    apart: 4,
    top: 32,
    iris: 'amber',
    shine: [3, 2],
  }),
  mouth(['qqqq'], 43),
  cap(YUNA_FRINGE, 'hazel', ellipse(CX, 32, 19, 18), YUNA_PARTINGS),
  HAIR_TIES,
  // 못마땅한 눈썹
  facing(['KK...', '..KKK'], 5, 28),
];

const LOOKS: Readonly<Record<NeighborId, readonly Layer[]>> = {
  deokbae: DEOKBAE,
  'tea-grandpa': TEA_GRANDPA,
  sundeok: SUNDEOK,
  yuna: YUNA,
};

export const NEIGHBOR_STANDINGS: readonly SpriteSource[] = NEIGHBOR_IDS.map((id) =>
  drawStanding(`standing-${id}`, LOOKS[id]),
);
