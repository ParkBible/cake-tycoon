import {
  MINGU_MOODS,
  MINGU_OUTFITS,
  type MinguMood,
  type MinguOutfit,
} from '../../../src/data/people.ts';
import type { StrandPoint } from '../../mask.ts';
import { both, box, ellipse, shifted, union, without } from '../../mask.ts';
import type { Layer } from '../../mini.ts';
import { tone } from '../../ramps.ts';
import type { SpriteSource } from '../../sprite.ts';
import {
  FACE_COLORS,
  HEART,
  STANDING,
  blush,
  drawLock,
  drawLockPair,
  drawParting,
  drawStanding,
  facing,
  gown,
  mouth,
  openEyes,
  pair,
  shadeOf,
  shape,
  strand,
  stroke,
  symmetric,
} from '../../standing.ts';

const CX = STANDING.centerX;
const HAIR = 'night';

// ── 옷 ──

const neck: Layer = (p) => {
  p.cel(symmetric([7, 40], [7, 52], [10, 57], [3, 60]), 'skin', { base: 2, line: 1 });
};

/** 굵은 팔뚝과 손목에 감은 붕대. 두 손은 앞에 모은다 */
const forearms: Layer = (p) => {
  for (const side of [-1, 1]) {
    const arm = strand([25 * side, 68, 5.4], [25.5 * side, 77, 5.4], [16 * side, 85, 4.4]);
    p.cel(arm, 'skin', { line: 1, shade: shadeOf(arm, 2) });
    const fist = strand([10 * side, 86.5, 4.2], [6 * side, 87.5, 3.8]);
    p.cel(fist, 'skin', { line: 1, shade: shadeOf(fist) });
    for (const x of [5, 8]) stroke(p, tone('skin', 1), [x * side, 85], [x * side, 88]);
    const tape = strand([18 * side, 83.5, 4.8], [13.5 * side, 86, 4.8]);
    p.cel(tape, 'cream', { base: 4, line: 1, shade: shadeOf(tape, 2) });
    stroke(p, tone('cream', 2), [17 * side, 81], [15 * side, 88]);
  }
};

const tshirt: Layer = (p) => {
  const body = symmetric([8, 50], [18, 52], [22, 60], [20, 74], [20, 98], [8, 100]);
  p.cel(body, 'navy', { line: 1, shade: shadeOf(body, 4) });
  for (const side of [-1, 1]) {
    const sleeve = strand([19 * side, 57, 5.6], [24 * side, 63, 6.4], [25.5 * side, 69, 6.4]);
    p.cel(sleeve, 'navy', {
      line: 1,
      shade: union(shadeOf(sleeve, 2.6), box(0, 72, STANDING.width, 3)),
    });
  }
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
  const bib = symmetric([10, 61], [12, 70], [16, 78], [17, 98], [8, 100]);
  p.cel(bib, 'rose', {
    line: 1,
    shade: union(shadeOf(bib, 3), box(CX - 9, 82, 2, 10), box(CX + 2, 84, 2, 8)),
  });
  for (const x of [-9, -5.4, -1.8, 1.8, 5.4, 9]) {
    p.cel(ellipse(CX + x, 61.5, 2.3, 2.3), 'cream', { base: 4, line: 1 });
  }
  p.cel(shape([-14, 75.5], [14, 75.5], [15, 79], [-15, 79]), 'cream', { base: 4, line: 1 });
  p.stamp(HEART, CX - 2, 67, FACE_COLORS);
};

const bareChest: Layer = (p) => {
  const body = symmetric([9, 50], [20, 53], [25, 60], [23, 74], [18, 84], [18, 98], [8, 100]);
  p.cel(body, 'skin', { line: 1, shade: shadeOf(body, 3) });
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
/** 턱 양옆에 들어 올린 빨간 글러브 */
const gloves: Layer = (p) => {
  for (const side of [-1, 1]) {
    const arm = strand([21 * side, 60, 6], [29 * side, 76, 6], [32 * side, 98, 6]);
    p.cel(arm, 'skin', { line: 1, shade: shadeOf(arm, 2) });
    const cuff = strand([29 * side, 77, 5.6], [29.5 * side, 80, 5.6]);
    p.cel(cuff, 'cream', { base: 4, line: 1, shade: shadeOf(cuff, 2) });
    const glove = strand([28.5 * side, 58, 7.6], [29 * side, 68, 8]);
    p.cel(glove, 'red', {
      line: 1,
      base: 2,
      shade: shadeOf(glove, 3),
      light: ellipse(CX + 28 * side - 3, 56, 3, 3.4),
    });
    const thumb = strand([22 * side, 60, 2.8], [21.5 * side, 67, 3]);
    p.cel(thumb, 'red', { line: 1, base: 2, shade: shadeOf(thumb) });
  }
};

const patientGown: Layer = (p) => {
  gown(symmetric([8, 50], [19, 53], [27, 60], [30, 76], [30, 98], [10, 100]), [5, 11, 17, 23])(p);
  for (const side of [-1, 1]) stroke(p, tone('cream', 1), [20 * side, 70], [21 * side, 91]);
  p.cel(shape([-8, 49], [8, 49], [4, 56], [0, 62], [-4, 56]), 'skin', { base: 2, line: 1 });
  p.stroke(tone('cream', 1), [CX, 62], [CX, 91]);
  for (const y of [70, 80]) p.fill(box(CX + 2, y, 2, 2), tone('sage', 1));
};
/** 크게 다친 곳은 무릎이라 얼굴에는 경기에서 긁힌 콧등에만 반창고를 붙인다 */
const nosePlaster: Layer = (p) => {
  p.cel(box(CX - 5, 38, 10, 4, 1), 'cream', { base: 4, line: 1 });
  p.fill(box(CX - 1, 39, 2, 2), tone('cream', 2));
};

interface Outfit {
  readonly clothes: readonly Layer[];
  /** 얼굴보다 앞에 오는 것 */
  readonly front: readonly Layer[];
}
const OUTFITS: Readonly<Record<MinguOutfit, Outfit>> = {
  fighter: { clothes: [neck, bareChest], front: [gloves] },
  patient: { clothes: [neck, patientGown], front: [nosePlaster] },
  apron: { clothes: [neck, tshirt, apron, forearms], front: [] },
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
const WIDE_EYES = facing(
  [
    '..KKKKK..',
    '.KcccccK.',
    'KcccccccK',
    'KccKKcccK',
    'KccKKcccK',
    'KcccccccK',
    '.KcccccK.',
    '..KKKKK..',
  ],
  3,
  30,
);
const SWEAT = facing(['..t..', '.twt.', 'twuut', 'tuuut', '.ttt.'], 16, 22);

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
};

export const MINGU_STANDINGS: readonly SpriteSource[] = MINGU_OUTFITS.flatMap((outfit) =>
  MINGU_MOODS.map((mood) => {
    const { clothes, front } = OUTFITS[outfit];
    return drawStanding(`standing-mingu-${outfit}-${mood}`, [
      ...clothes,
      face,
      blush(8, 42),
      scar,
      ...MOODS[mood],
      ...front,
    ]);
  }),
);
