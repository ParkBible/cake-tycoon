import { SAEMI_MOODS, type SaemiMood } from '../../../src/data/people.ts';
import type { StrandPoint } from '../../mask.ts';
import { both, box, ellipse, shifted, union, without } from '../../mask.ts';
import type { Layer } from '../../mini.ts';
import { tone } from '../../ramps.ts';
import type { SpriteSource } from '../../sprite.ts';
import {
  FACE_COLORS,
  HEART_PIN,
  HEART_PIN_COLORS,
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
  shadeOf,
  shape,
  strand,
  symmetric,
} from '../../standing.ts';

const CX = STANDING.centerX;
const HAIR = 'hazel';

// ── 뒷머리. 안쪽은 어둡게, 바깥 가닥은 물결치며 끝이 살짝 말린다 ──

const BACK_LOCKS: readonly (readonly StrandPoint[])[] = [
  [
    [14, 50, 4],
    [17, 62, 4.5],
    [14, 74, 4.5],
    [18, 84, 3.4],
    [16, 91, 1],
  ],
  [
    [18, 30, 4],
    [22, 40, 4.4],
    [22, 50, 4.8],
    [26, 60, 4.8],
    [23, 70, 4.8],
    [27, 80, 4],
    [31, 84, 2.2],
    [33, 81, 0.6],
  ],
  [
    [23, 52, 3],
    [28, 60, 3],
    [29, 66, 2.6],
    [32, 69, 1.4],
    [33, 66, 0.6],
  ],
  [
    [19, 72, 3],
    [21, 82, 3],
    [25, 88, 1.8],
    [27, 90, 0.6],
  ],
];
const backHair: Layer = (p) => {
  p.cel(symmetric([14, 10], [21, 22], [21, 40], [23, 58], [20, 76], [8, 80]), HAIR, {
    base: 1,
    line: 1,
  });
  for (const points of BACK_LOCKS) drawLockPair(p, points, { hair: HAIR, base: 2 });
};

// ── 옷 ──

const dress: Layer = (p) => {
  p.cel(symmetric([3, 44], [3, 52], [2, 55]), 'skin', { base: 2, line: 1 });
  p.cel(symmetric([4, 50], [9, 53], [9, 62], [11, 68], [17, 80], [22, 98], [6, 100]), 'cream', {
    base: 4,
    line: 2,
    shade: union(
      box(CX - 15, 84, 2, 8),
      box(CX - 7, 76, 1, 16),
      box(CX + 1, 78, 2, 14),
      box(CX + 9, 76, 2, 16),
      box(CX + 15, 80, 9, 12),
    ),
  });
  p.cel(shape([-9, 66], [9, 66], [10, 70], [-10, 70]), 'rose', { line: 1 });
};
const cardigan: Layer = (p) => {
  for (const front of pair(shape([4, 51], [11, 52], [14, 60], [12, 74], [8.5, 75], [7.5, 62]))) {
    p.cel(front, 'sage', { base: 2, line: 1 });
  }
  for (const side of [-1, 1]) {
    const sleeve = strand(
      [11 * side, 56.5, 4.4],
      [14.5 * side, 64, 4.8],
      [13 * side, 71, 4.2],
      [8 * side, 75, 3],
    );
    p.cel(sleeve, 'sage', {
      line: 1,
      shade: shadeOf(sleeve, 2),
    });
  }
};
/** 앞에 모은 두 손과 흰 소맷단 */
const hands: Layer = (p) => {
  p.cel(shape([-3.6, 74], [3.6, 74], [4.4, 77.5], [2, 80.4], [-2, 80.4], [-4.4, 77.5]), 'skin', {
    line: 1,
  });
  p.stroke(tone('skin', 1), [CX, 77], [CX, 79]);
  for (const cuff of pair(strand([5.6, 73.4, 2.2], [6.2, 77.4, 2.2]))) {
    p.cel(cuff, 'cream', { base: 4, line: 1 });
  }
};
const collar: Layer = (p) => {
  for (const flap of pair(shape([0, 50], [-7, 50], [-9, 54], [-6, 57], [-2, 55]))) {
    p.cel(flap, 'cream', { base: 4, line: 1 });
  }
  p.stamp(RIBBON, CX - 3, 54, FACE_COLORS);
};

// ── 머리 ──

const FACE = symmetric([12, 18], [16, 28], [16, 36], [13, 42], [7, 46], [1, 48]);
const face: Layer = (p) => {
  // 앞머리가 이마에 드리운 그늘
  p.cel(FACE, 'skin', { line: 1, shade: box(0, 0, STANDING.width, 31) });
};

const FRINGE = shape(
  [0, 3],
  [9, 4],
  [17, 9],
  [21, 18],
  [22, 30],
  [20, 40],
  [17.5, 36],
  [16, 27],
  [14, 31],
  [11, 33.5],
  [8, 30],
  [7, 27],
  [5, 31],
  [1, 34],
  [-1, 30],
  [-3, 24],
  [-6, 30],
  [-11, 33],
  [-14, 31],
  [-16, 27],
  [-17.5, 36],
  [-20, 40],
  [-22, 30],
  [-21, 18],
  [-17, 9],
  [-9, 4],
);
/** 머리를 둥글게 감싸는 윤기. 결을 따라 끊어진다 */
const DOME = ellipse(CX, 32, 20, 19);
const SHINE = without(
  without(DOME, shifted(DOME, 0, 3)),
  union(box(CX - 5, 0, 3, 40), box(CX + 8, 0, 2, 40), box(CX - 14, 0, 1, 40)),
);
const frontHair: Layer = (p) => {
  drawLockPair(
    p,
    [
      [17, 24, 4],
      [18.5, 38, 4],
      [16, 50, 3.6],
      [19, 61, 3.4],
      [16, 70, 2.4],
      [18, 77, 0.6],
    ],
    {
      hair: HAIR,
      isShiny: true,
    },
  );
  drawLockPair(
    p,
    [
      [15, 26, 2.4],
      [15.5, 36, 2.2],
      [13.5, 45, 1.6],
      [14, 51, 0.6],
    ],
    {
      hair: HAIR,
      isShiny: true,
    },
  );
  p.cel(FRINGE, HAIR, { line: 1, shade: union(box(CX + 17, 14, 8, 30), shadeOf(FRINGE, 1)) });
  p.tint(both(FRINGE, SHINE), 1);
  drawParting(p, HAIR, [-3, 25], [-3, 20], [0, 9]);
  drawParting(p, HAIR, [7, 28], [7, 22], [5, 15]);
  drawParting(p, HAIR, [-9, 32], [-10, 25], [-9, 17]);
  drawParting(p, HAIR, [12, 32], [13, 26], [12, 19]);
  p.stamp(HEART_PIN, CX + 11, 18, HEART_PIN_COLORS);
};

// ── 표정 ──

/** 눈꼬리가 처진 순한 눈 */
const GENTLE_EYES = openEyes({
  rows: [
    '...KKKK..',
    '..KKKKKK.',
    '.KKKKKKKK',
    'KK.KPPPPK',
    'K.wKPPPPK',
    '..wKPPPPK',
    '..wKPPPPK',
    '..wmmPmmm',
    '...mllmm.',
    '....LLl..',
  ],
  apart: 4,
  top: 30,
  iris: 'amber',
  shine: [4, 3],
});
const SMILING_EYES = facing(['...KKKK..', '.KKKKKKK.', 'KK.....KK', 'K.......K'], 4, 34);
const WORRIED_BROWS = facing(['....KK', '..KK..', 'KK....'], 5, 26);
const LAUGHING = mouth(['QQQQQQQ', 'QRRRRRQ', '.QTTTQ.', '..QQQ..'], 42);

const MOODS: Readonly<Record<SaemiMood, readonly Layer[]>> = {
  calm: [GENTLE_EYES, mouth(['q..q', '.qq.'], 43), frontHair],
  laugh: [SMILING_EYES, LAUGHING, frontHair],
  worried: [GENTLE_EYES, mouth(['.qq.', 'q..q'], 43), frontHair, WORRIED_BROWS],
};

export const SAEMI_STANDINGS: readonly SpriteSource[] = SAEMI_MOODS.map((mood) =>
  drawStanding(`standing-saemi-${mood}`, [
    backHair,
    dress,
    cardigan,
    hands,
    collar,
    face,
    blush(9, 41),
    ...MOODS[mood],
  ]),
);
