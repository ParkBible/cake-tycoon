import {
  MINGU_MOODS,
  MINGU_OUTFITS,
  type MinguMood,
  type MinguOutfit,
} from '../../../src/data/people.ts';
import { shadeOf } from '../../hair.ts';
import type { Point, StrandPoint } from '../../mask.ts';
import { both, box, ellipse, shifted, union, without } from '../../mask.ts';
import type { Layer } from '../../mini.ts';
import { posed, type Stance } from '../../pose.ts';
import { tone } from '../../ramps.ts';
import type { SpriteSource } from '../../sprite.ts';
import {
  FACE_COLORS,
  HEART,
  STANDING,
  SWEAT,
  WIDE_EYES,
  blush,
  drawLock,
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
import {
  MINGU_BUST,
  bareArm,
  gown,
  gownArms,
  handsOf,
  jointsOf,
  shortSleeve,
  wornOn,
  spreadFingers,
} from '../../bust.ts';

const CX = STANDING.centerX;
const HAIR = 'night';

// ── 옷 ──

const neck: Layer = (p) => {
  p.cel(symmetric([7, 40], [7, 52], [10, 57], [3, 60]), 'skin', { base: 2, line: 1 });
};

const HANDS = handsOf(MINGU_BUST);
/** 왼손과 오른손이 가는 자리 */
type Hands = readonly [left: Point, right: Point];
/** 힘을 빼고 늘어뜨린 손. 옆구리에 붙이면 차렷한 것 같아서 조금 벌린다 */
const LOOSE: Point = [HANDS.down[0] + 2, HANDS.down[1] - 1];
/** 가슴에 얹은 손 */
const CHEST: Point = [7, 69];
/** 기분마다 몸을 싣는 쪽. 놀란 얼굴은 눈이 동그래서 기울이면 모양이 어긋나므로 똑바로 든다 */
const STANCES: Readonly<Record<MinguMood, Stance>> = {
  calm: { lean: -1, slope: 2, tilt: 1 },
  sad: { lean: 1, slope: -1, tilt: -1, bow: 2 },
  surprised: { lean: 1, slope: -2, tilt: 0 },
  glare: { lean: 1, slope: -2, tilt: -1, bow: 1 },
};
/** 기분마다 두 손이 가는 자리. 좌우를 다르게 두어야 뻣뻣하지 않다 */
const HAND_PLACES: Readonly<Record<MinguMood, Hands>> = {
  calm: [HANDS.hip, LOOSE],
  sad: [LOOSE, CHEST],
  surprised: [HANDS.up, [HANDS.up[0] - 1, HANDS.up[1] + 3]],
  glare: [[11, 69], HANDS.hip],
};
const bothSides = ([left, right]: Hands, draw: (side: -1 | 1, hand: Point) => readonly Layer[]) => [
  ...draw(-1, left),
  ...draw(1, right),
];
/** 놀라면 손을 쫙 편다 */
const fingers = (mood: MinguMood, side: -1 | 1, hand: Point): readonly Layer[] =>
  mood === 'surprised' ? [spreadFingers(MINGU_BUST, side, hand)] : [];
/** 손목부터 붕대를 감은 굵은 맨팔에 짧은 소매 */
const shirtArms = (mood: MinguMood): readonly Layer[] =>
  bothSides(HAND_PLACES[mood], (side, hand) => [
    bareArm(MINGU_BUST, side, hand, 'cream'),
    ...fingers(mood, side, hand),
    shortSleeve(MINGU_BUST, side, hand, 'navy'),
  ]);

const tshirt: Layer = (p) => {
  wornOn(MINGU_BUST, 'navy')(p);
  p.cel(shape([-7, 49], [7, 49], [4, 55], [0, 56.5], [-4, 55]), 'skin', { base: 2, line: 1 });
};

/** 프릴 달린 분홍 앞치마. 안 어울리는데 본인은 진지하다 */
const apron: Layer = (p) => {
  for (const strap of pair(strand([9, 51, 2.4], [11, 57, 2.4], [10.5, 63, 2.4]))) {
    p.cel(strap, 'rose', { line: 1, shade: shadeOf(strap) });
  }
  for (const side of [-1, 1]) {
    for (const [x, y] of [
      [13, 53],
      [14.5, 57.5],
      [14, 62],
    ] as const) {
      p.cel(ellipse(CX + x * side, y, 2.6, 2.6), 'cream', { base: 4, line: 1 });
    }
  }
  const bib = symmetric([10, 61], [11.4, 70], [14, 78], [15, 98], [8, 100]);
  p.cel(bib, 'rose', {
    line: 1,
    shade: union(shadeOf(bib, 3), box(CX - 9, 82, 2, 10), box(CX + 2, 84, 2, 8)),
  });
  for (const x of [-9, -5.4, -1.8, 1.8, 5.4, 9]) {
    p.cel(ellipse(CX + x, 61.5, 2.3, 2.3), 'cream', { base: 4, line: 1 });
  }
  p.cel(shape([-12, 75.5], [12, 75.5], [13, 79], [-13, 79]), 'cream', { base: 4, line: 1 });
  p.stamp(HEART, CX - 2, 67, FACE_COLORS);
};

const bareChest: Layer = (p) => {
  wornOn(MINGU_BUST, 'skin')(p);
  const muscle = tone('skin', 2);
  p.fill(
    union(
      strand([-13, 70, 0.8], [-7, 72, 1.4], [-2, 70, 0.6]),
      strand([2, 70, 0.6], [7, 72, 1.4], [13, 70, 0.8]),
    ),
    muscle,
  );
  stroke(p, muscle, [-1, 74], [-1, 90]);
  for (const y of [80, 86]) {
    stroke(p, muscle, [-7, y], [-3, y + 1]);
    stroke(p, muscle, [6, y], [2, y + 1]);
  }
  for (const side of [-1, 1]) stroke(p, muscle, [3 * side, 56], [11 * side, 57]);
};
/** 글러브를 둔 자리. 싸울 때는 두 주먹의 높이를 다르게 들고, 슬프면 하나만 가슴에 대고 늘어뜨린다 */
const GLOVE_PLACES: Readonly<Record<MinguMood, Hands>> = {
  calm: [
    [16, 67],
    [14, 62],
  ],
  sad: [
    [23, 88],
    [11, 76],
  ],
  surprised: [
    [24, 60],
    [25, 57],
  ],
  glare: [
    [15, 62],
    [17, 65],
  ],
};
const glove =
  (side: -1 | 1, place: Point): Layer =>
  (p) => {
    bareArm(MINGU_BUST, side, place)(p);
    const { elbow, hand } = jointsOf(MINGU_BUST, side, place);
    const [x, y] = hand;
    const wrist: Point = [(elbow[0] + x * 2) / 3, (elbow[1] + y * 2) / 3];
    const cuff = strand([...wrist, 4.8], [x, y, 5]);
    p.cel(cuff, 'cream', { base: 4, line: 1, shade: shadeOf(cuff, 2) });
    const mitt = strand([x - 0.6 * side, y - 7, 6.8], [x + 0.8 * side, y - 0.6, 7]);
    p.cel(mitt, 'red', {
      line: 1,
      base: 2,
      shade: shadeOf(mitt, 3),
      light: ellipse(CX + x - 2.6, y - 9, 2.6, 2.4),
    });
    const thumb = strand([x - 6 * side, y - 6, 2.4], [x - 5.2 * side, y - 1, 2.6]);
    p.cel(thumb, 'red', { line: 1, base: 2, shade: shadeOf(thumb) });
  };

const patientGown: Layer = (p) => {
  gown(MINGU_BUST, [5, 11])(p);
  p.cel(shape([-8, 49], [8, 49], [4, 56], [0, 62], [-4, 56]), 'skin', { base: 2, line: 1 });
  p.stroke(tone('cream', 1), [CX, 62], [CX, 91]);
  for (const y of [70, 80]) p.fill(box(CX + 2, y, 2, 2), tone('sage', 1));
};
/** 소매와 몸통이 같은 색이라 가슴 앞에 쥔 주먹은 떠 보인다. 노려볼 때도 허리에 얹는다 */
const PATIENT_HANDS: Readonly<Record<MinguMood, Hands>> = {
  ...HAND_PLACES,
  glare: [LOOSE, HANDS.hip],
};
/** 크게 다친 곳은 무릎이라 얼굴에는 경기에서 긁힌 콧등에만 반창고를 붙인다 */
const nosePlaster: Layer = (p) => {
  p.cel(box(CX - 4, 38, 8, 4, 1), 'cream', { base: 4, line: 1 });
  p.fill(box(CX - 1, 39, 2, 2), tone('cream', 2));
};

interface Outfit {
  readonly clothes: readonly Layer[];
  /** 옷 위에 놓이는 팔 */
  readonly arms: (mood: MinguMood) => readonly Layer[];
  /** 얼굴에 붙은 것 */
  readonly onFace: readonly Layer[];
  /** 얼굴보다 앞에 오는 손 */
  readonly front: (mood: MinguMood) => readonly Layer[];
}
const OUTFITS: Readonly<Record<MinguOutfit, Outfit>> = {
  fighter: {
    clothes: [neck, bareChest],
    arms: () => [],
    onFace: [],
    front: (mood) => bothSides(GLOVE_PLACES[mood], (side, place) => [glove(side, place)]),
  },
  patient: {
    clothes: [neck, patientGown],
    arms: (mood) => [
      ...gownArms(MINGU_BUST, ...PATIENT_HANDS[mood]),
      ...bothSides(PATIENT_HANDS[mood], (side, hand) => fingers(mood, side, hand)),
    ],
    onFace: [nosePlaster],
    front: () => [],
  },
  apron: { clothes: [neck, tshirt, apron], arms: shirtArms, onFace: [], front: () => [] },
};

// ── 머리 ──

const FACE = symmetric([13, 16], [17, 26], [17, 36], [14, 43], [8, 47], [2, 48]);
const face: Layer = (p) => {
  for (const ear of pair(ellipse(CX - 18.5, 34, 3.4, 4.4))) {
    p.cel(ear, 'skin', { line: 1 });
    p.tint(both(ear, ellipse(CX - 18, 35, 1.6, 2.4)), -1);
  }
  p.cel(FACE, 'skin', { line: 1, shade: union(box(0, 0, STANDING.width, 26), shadeOf(FACE, 1.4)) });
  // 귀와 볼 사이의 선을 지워 한 덩어리로 잇는다
  for (const x of [-17, 16]) p.fill(box(CX + x, 31, 1, 5), tone('skin', 3));
};
/** 눈꼬리에서 볼로 내려가는 흉터 */
const scar: Layer = (p) => void p.stamp(['...q', '.qR.', 'Rq..', 'q...'], CX + 9, 38, FACE_COLORS);

/** 정수리에서 사방으로 뻗은 삐죽한 가닥 */
const SPIKES: readonly (readonly StrandPoint[])[] = [
  [
    [-14, 20, 5],
    [-20, 14, 3],
    [-23, 9, 0.6],
  ],
  [
    [15, 20, 5],
    [21, 15, 3],
    [24, 11, 0.6],
  ],
  [
    [-10, 14, 6],
    [-14, 7, 3.4],
    [-15, 2, 0.6],
  ],
  [
    [10, 14, 6],
    [15, 8, 3.4],
    [18, 3, 0.6],
  ],
  [
    [4, 13, 6],
    [7, 6, 3.6],
    [10, 0.5, 0.6],
  ],
  [
    [-3, 13, 6],
    [-4, 6, 3.8],
    [-2, 0.5, 0.6],
  ],
];
/** 이마로 떨어지는 앞머리 */
const BANGS: readonly (readonly StrandPoint[])[] = [
  [
    [14, 14, 4.4],
    [15, 21, 3],
    [13, 27, 0.6],
  ],
  [
    [-13, 14, 4.4],
    [-15, 21, 3],
    [-13, 28, 0.6],
  ],
  [
    [8, 14, 4.6],
    [9, 21, 3],
    [6, 27, 0.6],
  ],
  [
    [-7, 14, 4.6],
    [-8, 21, 3],
    [-10, 27, 0.6],
  ],
  [
    [1, 13, 5],
    [1, 20, 3.4],
    [-3, 28, 0.6],
  ],
];
const hair: Layer = (p) => {
  drawLockPair(
    p,
    [
      [17.5, 18, 3.4],
      [18.5, 26, 2.2],
      [17.5, 32, 0.6],
    ],
    { hair: HAIR, base: 2 },
  );
  for (const points of SPIKES) drawLock(p, points, { hair: HAIR, base: 2 });
  p.fill(ellipse(CX, 15, 17, 9), tone(HAIR, 2));
  for (const points of BANGS) drawLock(p, points, { hair: HAIR, base: 2 });
  p.fill(ellipse(CX, 13, 15, 6), tone(HAIR, 2));
  const dome = ellipse(CX, 24, 17, 15);
  p.tint(
    without(
      without(dome, shifted(dome, 0, 2.4)),
      union(box(CX - 6, 0, 2, 40), box(CX + 4, 0, 2, 40), box(CX + 12, 0, 1, 40)),
    ),
    2,
  );
  drawParting(p, HAIR, [-5, 20], [-5, 16], [-6, 8]);
  drawParting(p, HAIR, [5, 20], [5, 15], [6, 8]);
};

// ── 표정 ──

/** 눈매는 매섭지만 눈동자는 순하다 */
const FIRM_EYES = openEyes({
  rows: [
    'KK.......',
    '.KKKKKK..',
    '..KKKKKKK',
    '..wKPPPKK',
    '..wKPPPK.',
    '..wKPPPK.',
    '..wmPmmm.',
    '...llmm..',
  ],
  apart: 4,
  top: 31,
  iris: 'choco',
  shine: [4, 3],
});
const FIRM_BROWS = facing(['KKK......', 'KKKKKKK..', '..KKKKKKK', '.....KKKK'], 3, 27);
/** 안쪽이 치켜 올라간 눈썹 */
const SAD_BROWS = facing(['.....KKKK', '..KKKKKK.', 'KKKKK....', 'KK.......'], 3, 26);
const SHUT_EYES = facing(['K.......K', 'KK.....KK', '.KKKKKKK.', '..K.K.K..'], 4, 35);
const TEARS = facing(['.uu.', 'twwt', 'twut', 'twut', 'tuut', '.tt.'], 6, 39);
const RAISED_BROWS = facing(['..KKKKK..', 'KKKKKKKKK', 'KK.....KK'], 3, 24);
/** 상대를 노려볼 때 가운데로 몰려 내려온 눈썹 */
const GLARING_BROWS = facing(
  ['K........', 'KKKK.....', 'KKKKKKK..', '.KKKKKKKK', '...KKKKKK'],
  2,
  27,
);
/** 노려볼 때 얼굴 위쪽에 드리우는 그늘 */
const gloom: Layer = (p) =>
  void p.recolor(box(0, 26, STANDING.width, 5), tone('skin', 3), tone('skin', 2));

const MOODS: Readonly<Record<MinguMood, readonly Layer[]>> = {
  calm: [FIRM_EYES, mouth(['QQQQQ'], 44), hair, FIRM_BROWS],
  sad: [SHUT_EYES, TEARS, mouth(['.QQ..QQ.', 'Q..QQ..Q'], 44), hair, SAD_BROWS],
  surprised: [
    WIDE_EYES,
    mouth(['.QQQQ.', 'QRRRRQ', 'QRTTRQ', '.QQQQ.'], 42),
    hair,
    RAISED_BROWS,
    SWEAT,
  ],
  glare: [gloom, FIRM_EYES, mouth(['.QQQQQ.', 'Q.....Q'], 44), hair, GLARING_BROWS],
};

export const MINGU_STANDINGS: readonly SpriteSource[] = MINGU_OUTFITS.flatMap((outfit) =>
  MINGU_MOODS.map((mood) => {
    const { clothes, arms, onFace, front } = OUTFITS[outfit];
    return drawStanding(`standing-mingu-${outfit}-${mood}`, [
      posed(
        STANCES[mood],
        [...clothes, ...arms(mood)],
        [face, blush(8, 42), scar, ...MOODS[mood], ...onFace],
        front(mood),
      ),
    ]);
  }),
);
