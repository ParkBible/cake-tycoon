import {
  DAON_MOODS,
  DAON_OUTFITS,
  type DaonMood,
  type DaonOutfit,
} from '../../../src/data/people.ts';
import { onBothSides, domeOf, shadeOf } from '../../hair.ts';
import { drawLimb } from '../../limb.ts';
import type { Point, StrandPoint } from '../../mask.ts';
import { both, box, ellipse, shifted, union, without } from '../../mask.ts';
import type { Layer } from '../../mini.ts';
import { tone } from '../../ramps.ts';
import type { SpriteSource } from '../../sprite.ts';
import {
  FACE_COLORS,
  RIBBON,
  STANDING,
  blush,
  comb,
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
  symmetric,
} from '../../standing.ts';
import { DAON_BUST, bareArm, gown, gownArms, handsOf } from '../../bust.ts';

// 키가 작아서 다른 사람보다 낮은 데서 시작한다

const CX = STANDING.centerX;
const HAIR = 'choco';

const backHair: Layer = (p) => {
  p.cel(symmetric([14, 26], [21, 36], [22, 50], [21, 62], [15, 68], [6, 68]), HAIR, {
    base: 1,
    line: 1,
  });
  drawLockPair(
    p,
    [
      [17, 46, 5],
      [19, 58, 5],
      [16, 67, 3],
      [12, 70, 0.6],
    ],
    { hair: HAIR, base: 2 },
  );
};
const neck: Layer = (p) =>
  void p.cel(symmetric([3, 60], [3, 69], [2, 72]), 'skin', { base: 2, line: 1 });

// ── 옷 ──

const HANDS = handsOf(DAON_BUST);
const [shoulderX, shoulderY] = DAON_BUST.shoulder;
const DRESS_HANDS: Readonly<Record<DaonMood, Point>> = { calm: HANDS.down, laugh: [2.4, 82] };
/** 봉긋한 반소매 아래로 짧은 팔이 나온다 */
const dressArms = (mood: DaonMood): readonly Layer[] =>
  ([-1, 1] as const).flatMap((side) => [
    bareArm(DAON_BUST, side, DRESS_HANDS[mood]),
    (p) => {
      const puff = strand(
        [shoulderX * side, shoulderY, 4],
        [(shoulderX + 1.4) * side, shoulderY + 2.6, 4.2],
      );
      const shoulderCap = ellipse(CX + shoulderX * side, shoulderY, 4.6);
      drawLimb(p, puff, shoulderCap, { material: 'gold', base: 3, shadeWidth: 2 });
      p.cel(strand([8 * side, 80.4, 1.3], [14 * side, 79, 1.3]), 'cream', { base: 4, line: 1 });
    },
  ]);
/** 흰 깃에 분홍 리본을 단 노란 원피스 */
const dress: Layer = (p) => {
  const body = symmetric(
    [4, 68],
    [9, 71],
    [9, 78],
    DAON_BUST.waist,
    DAON_BUST.hip,
    [18, 99],
    [6, 100],
  );
  p.cel(body, 'gold', {
    line: 1,
    shade: union(
      shadeOf(body, 2),
      box(CX - 9, 87, 2, 5),
      box(CX - 1, 86, 2, 6),
      box(CX + 7, 87, 2, 5),
    ),
  });
  for (const flap of pair(shape([0, 68], [-7, 68], [-9, 72], [-6, 75], [-2, 73]))) {
    p.cel(flap, 'cream', { base: 4, line: 1 });
  }
  p.stamp(RIBBON, CX - 3, 72, FACE_COLORS);
};
const patientGown: Layer = (p) => {
  gown(DAON_BUST, [3, 8])(p);
  p.cel(shape([-5, 67], [5, 67], [0, 75]), 'skin', { base: 2, line: 1 });
  p.stroke(tone('cream', 1), [CX, 75], [CX, 91]);
};
const OUTFITS: Readonly<Record<DaonOutfit, (mood: DaonMood) => readonly Layer[]>> = {
  patient: () => [patientGown, ...gownArms(DAON_BUST, HANDS.down)],
  dress: (mood) => [dress, ...dressArms(mood)],
};

// ── 머리 ──

const FACE = symmetric([13, 34], [17, 44], [17, 53], [14, 60], [7, 64.5], [1, 66]);
const face: Layer = (p) => {
  p.cel(FACE, 'skin', { line: 1, shade: box(0, 0, STANDING.width, 48) });
};

/** 새싹처럼 묶은 머리 */
const SPROUT: readonly (readonly StrandPoint[])[] = [
  [
    [-1, 20, 2.6],
    [-6, 13, 3.4],
    [-12, 9, 2.4],
    [-16, 10, 0.6],
  ],
  [
    [1, 20, 2.6],
    [6, 13, 3.4],
    [12, 8, 2.4],
    [16, 8, 0.6],
  ],
  [
    [0, 20, 2.6],
    [1, 12, 3.2],
    [-1, 5, 2],
    [2, 1, 0.6],
  ],
];
const FRINGE = shape(
  [0, 19],
  [9, 20],
  [17, 25],
  [22, 34],
  [23, 46],
  [22, 57],
  [18.5, 63],
  [17, 54],
  [16.5, 45],
  [15, 48.5],
  [11, 50],
  [8, 47],
  [5, 50.5],
  [0, 51],
  [-4, 48],
  [-7, 51],
  [-12, 50],
  [-15.5, 48],
  [-16.5, 45],
  [-17, 54],
  [-18.5, 63],
  [-22, 57],
  [-23, 46],
  [-22, 34],
  [-17, 25],
  [-9, 20],
);
const DOME = ellipse(CX, 48, 20.5, 19);
const SHINE = without(
  without(DOME, shifted(DOME, 0, 3)),
  union(box(CX - 9, 0, 2, 60), box(CX + 4, 0, 3, 60), box(CX + 12, 0, 1, 60)),
);
const bangs = domeOf([0, 21], 50);
const frontHair: Layer = (p) => {
  for (const points of SPROUT) {
    drawLock(p, points, { hair: HAIR });
    const spine = points.map(([x, y]): Point => [x, y]);
    comb(p, HAIR, {
      dark: [spine.map(([x, y]): Point => [x + 1, y + 1])],
      light: [spine.map(([x, y]): Point => [x - 1, y - 0.6])],
    });
  }
  p.cel(FRINGE, HAIR, { line: 1, shade: union(shadeOf(FRINGE, 1.4), box(CX + 18, 34, 6, 30)) });
  p.tint(both(FRINGE, SHINE), 1);
  drawParting(p, HAIR, [-4, 47], [-4, 41], [-3, 33]);
  drawParting(p, HAIR, [8, 46], [8, 40], [6, 32]);
  drawParting(p, HAIR, [-12, 49], [-13, 43], [-12, 36]);
  drawParting(p, HAIR, [15, 46], [16, 41], [15, 35]);
  for (const x of [-19, 19]) drawParting(p, HAIR, [x, 60], [x, 52], [x, 44]);
  comb(p, HAIR, {
    dark: [...bangs([-17, 2, 20], 0.5), ...bangs([-18, -12, -4, 5, 15], 0.25, 0.5)],
    light: [
      ...bangs([-15, -8, -1, 5, 12], 0.5, 0.88),
      ...onBothSides([
        [21, 46],
        [21, 54],
        [20, 60],
      ]),
    ],
  });
  p.cel(strand([-3, 20, 2.4], [3, 20, 2.4]), 'gold', { line: 1 });
};

// ── 표정 ──

const ROUND_EYES = openEyes({
  rows: [
    '...KKKK..',
    '.KKKKKKK.',
    'KKKKPPKKK',
    '..KPPPPPK',
    '.wKPPPPPK',
    '.wKPPPPPK',
    '.wKPPPPPK',
    '.wmmPPmmm',
    '..mmllmm.',
    '...LllL..',
  ],
  apart: 4,
  top: 49,
  iris: 'amber',
  shine: [3, 3],
});
const SMILING_EYES = facing(['...KKKK..', '.KKKKKKK.', 'KK.....KK', 'K.......K'], 4, 52);

const MOODS: Readonly<Record<DaonMood, readonly Layer[]>> = {
  calm: [ROUND_EYES, mouth(['q..q', '.qq.'], 61)],
  laugh: [SMILING_EYES, mouth(['QQQQQQQ', 'QRRRRRQ', '.QTTTQ.', '..QQQ..'], 59)],
};

export const DAON_STANDINGS: readonly SpriteSource[] = DAON_OUTFITS.flatMap((outfit) =>
  DAON_MOODS.map((mood) =>
    drawStanding(`standing-daon-${outfit}-${mood}`, [
      backHair,
      neck,
      ...OUTFITS[outfit](mood),
      face,
      blush(10, 58),
      ...MOODS[mood],
      frontHair,
    ]),
  ),
);
