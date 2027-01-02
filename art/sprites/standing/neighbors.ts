import { NEIGHBOR_IDS, type NeighborId } from '../../../src/data/alley/cast.ts';
import { onBothSides, domeOf, shadeOf } from '../../hair.ts';
import { both, box, ellipse, polygon, without, type Mask } from '../../mask.ts';
import type { Layer } from '../../mini.ts';
import { tone } from '../../ramps.ts';
import { TRANSPARENT, type SpriteSource } from '../../sprite.ts';
import {
  FACE_COLORS,
  SMILING_EYES,
  STANDING,
  SWEAT,
  WIDE_EYES,
  blush,
  comb,
  drawLockPair,
  facing,
  mouth,
  openEyes,
  pair,
  shape,
  stampMirrored,
  stroke,
  symmetric,
} from '../../standing.ts';
import { FOLK_BUST, SLIM_BUST, arms, handsOf, wornOn, type Sleeve, startled } from '../../bust.ts';
import { EARS, NECK, cap, face, folkStandings, type Folk, type Parting } from './folk.ts';

// 골목 이웃들의 큰 그림. 골목에 서 있는 작은 그림(alleyPeople.ts)과 머리 모양과 옷이 같다.

const CX = STANDING.centerX;

const HANDS = handsOf(FOLK_BUST);
const SLIM_HANDS = handsOf(SLIM_BUST);

// ── 덕배: 밀짚모자를 쓴 과일 장수 ──

/** 맨 바깥 칸은 빼고 칠한다. 줄무늬가 거기까지 가면 바깥선이 두 색으로 토막 난다 */
const STRIPES: Layer = (p) => {
  for (let y = 58; y < STANDING.height; y += 7) {
    const band = box(0, y, STANDING.width, 3);
    const inner: Mask = {
      bounds: band.bounds,
      has: (x, row) =>
        band.has(x, row) && p.get(x - 1, row) !== TRANSPARENT && p.get(x + 1, row) !== TRANSPARENT,
    };
    p.recolor(inner, tone('cream', 4), tone('sage', 3));
    p.recolor(inner, tone('cream', 3), tone('sage', 2));
  }
};
const STRIPED_SHIRT: Layer = (p) => {
  wornOn(FOLK_BUST, 'cream', 4)(p);
  STRIPES(p);
  p.cel(shape([-6, 49], [6, 49], [3, 55], [0, 56], [-3, 55]), 'skin', { base: 2, line: 1 });
};
const FRUIT_APRON: Layer = (p) => {
  for (const strap of pair(box(CX - 11, 53, 4, 14))) p.cel(strap, 'sage', { base: 2, line: 1 });
  const bib = symmetric([9, 65], [10, 76], [12, 80], [13, 98], [6, 100]);
  p.cel(bib, 'sage', { base: 2, line: 1, shade: shadeOf(bib, 3) });
  // 주머니에 꽂아 둔 딸기 그림
  p.cel(box(CX - 7, 80, 14, 14, 2), 'sage', { base: 3, line: 1 });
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
/** 까칠한 턱 */
const STUBBLE: Layer = (p) =>
  void p.stamp(['s.s.s.s', '.s.s.s.'], CX - 3, 44, { s: tone('skin', 2) });
const SHIRT_SLEEVE: Sleeve = { material: 'cream', base: 4, cover: 0.3 };
const DEOKBAE: Folk = {
  arms: {
    calm: [...arms(FOLK_BUST, SHIRT_SLEEVE, HANDS.hip, HANDS.down), STRIPES],
    stirred: [...startled(FOLK_BUST, SHIRT_SLEEVE), STRIPES],
  },
  behind: [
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
  ],
  moods: {
    calm: [
      openEyes({
        rows: ['.KKKK.', 'KPPPPK', '.PPPP.', '.PmmP.', '.mllm.', '..ll..'],
        apart: 4,
        top: 32,
        iris: 'amber',
        shine: [1, 1],
      }),
      facing(['...KKK', 'KKKK..'], 4, 28),
      mouth(['q.....q', '.qqqqq.', '..RRR..'], 41),
      STUBBLE,
    ],
    stirred: [WIDE_EYES, STUBBLE, mouth(['.qqqq.', 'qRRRRq', 'qRTTRq', '.qqqq.'], 41), SWEAT],
  },
  front: [STRAW_HAT],
};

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
const SWEPT_DOME = ellipse(CX, 28, 18, 18);
const swept = cap(SWEPT, 'silver', SWEPT_DOME, SWEPT_PARTINGS);
const VEST: Layer = (p) => {
  wornOn(FOLK_BUST, 'caramel', 2)(p);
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
const BUSHY: Layer = (p) => {
  const white = { x: tone('silver', 3), X: tone('silver', 1) };
  for (const [rows, left] of [
    [['..xxxx.', 'xxxxXXX', 'xXX....'], CX - 12],
    [['.xxxx..', 'XXXxxxx', '....XXx'], CX + 5],
  ] as const) {
    p.stamp(rows, left, 27, white);
  }
  const mustache = shape([0, 38.6], [6, 39.4], [10, 43], [5, 43.6], [0, 42]);
  for (const half of pair(mustache)) p.cel(half, 'silver', { line: 1 });
};
/** 눈가의 주름 */
const CROWS_FEET = facing(['r', '.', 'r'], 13, 33);
const VEST_SLEEVE: Sleeve = { material: 'caramel', base: 2, cuff: 'cream' };
const TEA_GRANDPA: Folk = {
  arms: {
    calm: arms(FOLK_BUST, VEST_SLEEVE, [2.8, 82]),
    stirred: arms(FOLK_BUST, VEST_SLEEVE, HANDS.hip),
  },
  behind: [NECK, VEST, EARS, face(20), blush(9, 39)],
  moods: {
    calm: [NARROW_EYES, BUSHY, mouth(['qqq'], 44), CROWS_FEET],
    stirred: [SMILING_EYES, BUSHY, mouth(['qqqqq', '.RRR.'], 44), CROWS_FEET],
  },
  front: [swept],
};

// ── 할머니: 쪽 찐 머리에 안경 ──

const BUN: Layer = (p) => {
  const bun = ellipse(CX, 6, 9, 6.4);
  p.cel(bun, 'silver', { base: 2, line: 1, shade: shadeOf(bun, 2) });
  stroke(p, tone('silver', 1), [-5, 4], [0, 5], [4, 9]);
  stroke(p, tone('silver', 3), [-6, 6], [-2, 7], [1, 10]);
  comb(p, 'silver', {
    dark: [
      [
        [-7, 8],
        [-3, 9],
        [1, 11],
      ],
      [
        [-2, 2],
        [3, 4],
        [6, 8],
      ],
    ],
    light: [
      [
        [-6, 3],
        [-1, 3],
        [3, 6],
        [5, 10],
      ],
    ],
  });
  // 꽃 비녀
  p.stamp(['.p.', 'pgp', '.p.'], CX + 7, 5, { p: tone('rose', 2), g: tone('gold', 4) });
};
const KNIT = wornOn(SLIM_BUST, 'rose');
/** 숄은 팔 위에 걸친다 */
const KNIT_SHAWL: Layer = (p) => {
  for (const flap of pair(shape([0, 51], [-10, 50], [-19, 58], [-20, 69], [-11, 72], [0, 78]))) {
    p.cel(flap, 'cream', { base: 4, line: 2, shade: shadeOf(flap, 2) });
  }
  // 뜨개 숄의 무늬와 술
  for (const [x, y] of [
    [-15, 62],
    [-10, 58],
    [-9, 66],
    [-15, 67],
    [8, 58],
    [13, 62],
    [8, 66],
    [13, 67],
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
const THIN_BROWS: Layer = (p) => {
  const brow = { x: tone('silver', 1) };
  p.stamp(['...xxx', 'xxx...'], CX - 11, 28, brow).stamp(['xxx...', '...xxx'], CX + 5, 28, brow);
};
const KNIT_SLEEVE: Sleeve = { material: 'rose', base: 2, cuff: 'cream' };
const CLASPED = [...arms(SLIM_BUST, KNIT_SLEEVE, [2.6, 85]), KNIT_SHAWL];
const combedBack = domeOf([0, 4], 23);
const SUNDEOK: Folk = {
  arms: { calm: CLASPED, stirred: CLASPED },
  behind: [NECK, KNIT, BUN, face(20), blush(9, 41), THIN_BROWS],
  moods: {
    // 무뚝뚝하게 다문 입
    calm: [NARROW_EYES, mouth(['.qqqq.', 'q....q'], 43)],
    stirred: [SMILING_EYES, blush(8, 40), mouth(['q....q', '.qqqq.', '..RR..'], 42)],
  },
  front: [
    ROUND_GLASSES,
    // 할아버지의 빗금 가르마는 위로 빗어 올린 결과 엇갈려서 뺀다
    cap(SWEPT, 'silver', SWEPT_DOME, []),
    // 쪽으로 빗어 올린 결
    (p) =>
      comb(p, 'silver', {
        dark: combedBack([-16, -12, -7, -2, 3, 8, 13, 17], 0.35),
        light: combedBack([-14, -9, 5, 10, 15], 0.4, 0.8),
      }),
  ],
};

// ── 학생: 양 갈래 머리 ──

/** 새미의 밝은 갈색과 헷갈리지 않게 짙은 갈색으로 둔다 */
const YUNA_HAIR_COLOR = 'choco';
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
    { hair: YUNA_HAIR_COLOR, base: 1 },
  );
  drawLockPair(
    p,
    [
      [18, 26, 2.4],
      [21, 34, 3],
      [20.4, 45, 2.8],
      [21.4, 55, 0.6],
    ],
    { hair: YUNA_HAIR_COLOR, base: 2, isShiny: true },
  );
  // 묶은 자리에서 끝으로 모이는 결
  for (const line of onBothSides(
    [
      [23, 30],
      [25.4, 40],
      [26, 48],
      [25, 58],
    ],
    [
      [22, 34],
      [23, 44],
      [23.6, 54],
    ],
  )) {
    stroke(p, tone(YUNA_HAIR_COLOR, 2), ...line);
  }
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
/** 회색 체크무늬 주름치마 */
const CHECKED_SKIRT: Layer = (p) => {
  const cloth = symmetric([12, 84], [16, 98], [6, 100]);
  p.cel(cloth, 'silver', { base: 2, line: 1, shade: shadeOf(cloth, 2) });
  for (const x of [-12, -6, 0, 6, 12]) {
    p.recolor(box(CX + x, 84, 1, 16), tone('silver', 2), tone('navy', 2));
  }
  p.recolor(box(0, 88, STANDING.width, 1), tone('silver', 2), tone('navy', 2));
};
/** 책가방 끈. 몸통과 조끼 앞섶에 나눠 그려서, 이어지는 자리에 선이 생기지 않게 면으로 칠한다 */
const schoolbagStraps =
  (until: number): Layer =>
  (p) => {
    for (const left of [CX - 11, CX + 8]) {
      p.rect(left, 53, 3, until - 53, tone('choco', 1));
      p.rect(left + 1, 54, 1, until - 54, tone('choco', 2));
    }
  };
const UNIFORM: Layer = (p) => {
  wornOn(SLIM_BUST, 'navy', 2)(p);
  CHECKED_SKIRT(p);
  schoolbagStraps(84)(p);
};
/** 소매 없는 조끼라서 어깨와 앞섶은 셔츠 소매보다 위에 온다 */
const VEST_FRONT: Layer = (p) => {
  const front = symmetric([5, 50], [13, 53], [12.4, 60], [10.4, 68], [9, 72]);
  p.fill(front, tone('navy', 2));
  for (const edge of [-1, 1]) {
    stroke(p, tone('navy', 1), [12.4 * edge, 54], [11.8 * edge, 60], [9.8 * edge, 69]);
  }
  // 목둘레에 밝은 줄을 두른 조끼 사이로 셔츠가 보인다
  p.fill(shape([-8, 50], [8, 50], [0, 76]), tone('navy', 4));
  p.fill(shape([-6.6, 50], [6.6, 50], [0, 72]), tone('cream', 4));
  p.fill(shape([-4, 49], [4, 49], [0, 55]), tone('skin', 2));
  for (const collarless of [tone('cream', 4), tone('navy', 4)]) {
    p.recolor(box(CX - 5, 45, 10, 4), collarless, tone('skin', 2));
  }
  p.cel(shape([-2, 57], [2, 57], [3, 67], [0, 71], [-3, 67]), 'berry', { base: 2, line: 1 });
  stroke(p, tone('berry', 4), [-1, 64], [1, 62]);
  for (const collar of pair(shape([0, 57], [-4, 49], [-8, 51], [-6.4, 59]))) {
    p.cel(collar, 'cream', { base: 4, line: 1 });
  }
  p.cel(box(CX - 2, 55, 4, 4, 1), 'berry', { base: 2, line: 1 });
  schoolbagStraps(72)(p);
  // 명찰
  p.cel(box(CX + 3, 69, 5, 3), 'gold', { base: 4, line: 1 });
};
const YUNA_EYES = openEyes({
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
});
const yunaBangs = domeOf([0, 7], 31);
/** 눈썹이 앞머리 위로 비쳐야 해서 앞머리까지 표정에 넣는다 */
const YUNA_HAIR: readonly Layer[] = [
  cap(YUNA_FRINGE, YUNA_HAIR_COLOR, ellipse(CX, 32, 19, 18), YUNA_PARTINGS, 2),
  (p) =>
    comb(p, YUNA_HAIR_COLOR, {
      dark: [...yunaBangs([-18, -8, 11, 18], 0.55), ...yunaBangs([-14, -5, 6, 15], 0.3, 0.55)],
      light: yunaBangs([-15, -6, 3, 14], 0.5, 0.88),
    }),
  HAIR_TIES,
];
/** 짙은 앞머리에 묻히지 않게 눈썹은 속눈썹보다 더 어둡다 */
const yunaBrows =
  (rows: readonly string[], top: number): Layer =>
  (p) =>
    stampMirrored(p, rows, { apart: 5, top }, { K: tone('night', 0) });
const UNIFORM_SLEEVE: Sleeve = { material: 'cream', base: 4, cuff: 'cream' };
const YUNA: Folk = {
  arms: {
    // 못마땅하면 허리에 손을 얹고, 신나면 두 주먹을 불끈 쥔다
    calm: [...arms(SLIM_BUST, UNIFORM_SLEEVE, SLIM_HANDS.hip), VEST_FRONT],
    stirred: [...arms(SLIM_BUST, UNIFORM_SLEEVE, [19, 52]), VEST_FRONT],
  },
  behind: [PIGTAILS, NECK, UNIFORM, face(30), blush(9, 41)],
  moods: {
    // 못마땅한 눈썹
    calm: [YUNA_EYES, mouth(['qqqq'], 43), ...YUNA_HAIR, yunaBrows(['KK...', '..KKK'], 28)],
    stirred: [
      YUNA_EYES,
      // 눈동자에 별이 뜬다
      facing(['.c.', 'ccc', '.c.'], 6, 34),
      blush(8, 41),
      mouth(['qqqqqqq', 'qRRRRRq', '.qTTTq.', '..qqq..'], 42),
      ...YUNA_HAIR,
      yunaBrows(['.KKK.', 'K...K'], 26),
    ],
  },
  front: [],
};

const LOOKS: Readonly<Record<NeighborId, Folk>> = {
  deokbae: DEOKBAE,
  'tea-grandpa': TEA_GRANDPA,
  sundeok: SUNDEOK,
  yuna: YUNA,
};

export const NEIGHBOR_STANDINGS: readonly SpriteSource[] = NEIGHBOR_IDS.flatMap((id) =>
  folkStandings(id, LOOKS[id]),
);
