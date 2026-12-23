import {
  MINGU_MOODS,
  MINGU_OUTFITS,
  type MinguMood,
  type MinguOutfit,
} from '../../../src/data/people.ts';
import { box, ellipse, shifted, union, without } from '../../mask.ts';
import type { Layer } from '../../mini.ts';
import { tone } from '../../ramps.ts';
import type { SpriteSource } from '../../sprite.ts';
import {
  FACE_COLORS,
  HEART,
  STANDING,
  drawStanding,
  facing,
  gown,
  mouth,
  openEyes,
  pair,
  shape,
  stroke,
  symmetric,
} from '../../standing.ts';

const CX = STANDING.centerX;

// ── 옷 ──

const neck: Layer = (p) =>
  void p.cel(symmetric([6, 42], [7, 56], [4, 60]), 'skin', { base: 2, line: 1 });

/** 양팔에 감은 흰 붕대 */
const armsDown: Layer = (p) => {
  for (const arm of pair(
    shape([-20, 58], [-29, 64], [-31, 76], [-30, 90], [-29, 96], [-20, 96], [-19, 76]),
  )) {
    p.cel(arm, 'skin', { line: 1 });
  }
  for (const tape of pair(box(CX - 31, 82, 12, 7, 2))) p.cel(tape, 'cream', { base: 4, line: 1 });
};

const tshirt: Layer = (p) => {
  p.cel(
    symmetric([8, 50], [20, 52], [29, 58], [33, 70], [29, 74], [22, 72], [21, 98], [8, 100]),
    'navy',
    { shade: union(box(0, 68, STANDING.width, 8), box(CX + 14, 74, 12, 20)) },
  );
  for (const x of [-22, 21]) stroke(p, tone('navy', 0), [x, 62], [x, 72]);
  p.cel(symmetric([7, 49], [6, 54], [2, 56]), 'skin', { base: 2, line: 1 });
};

const apron: Layer = (p) => {
  for (const strap of pair(box(CX - 13, 50, 5, 14))) p.cel(strap, 'rose', { line: 1 });
  p.cel(symmetric([11, 61], [13, 72], [17, 78], [18, 98], [8, 100]), 'rose', {
    line: 1,
    shade: union(box(CX - 9, 82, 2, 12), box(CX + 1, 84, 2, 12), box(CX + 10, 82, 8, 12)),
  });
  for (let x = -10; x <= 6; x += 4) {
    p.cel(ellipse(CX + x + 2, 61, 2.6, 2.4), 'cream', { base: 4, line: 1 });
  }
  p.cel(box(CX - 16, 75, 32, 4), 'cream', { base: 4, line: 1 });
  p.stamp(HEART, CX - 2, 66, FACE_COLORS);
};

const bareChest: Layer = (p) => {
  p.cel(symmetric([8, 50], [21, 52], [30, 59], [32, 74], [24, 78], [21, 98], [8, 100]), 'skin', {
    line: 1,
  });
  const muscle = tone('skin', 2);
  stroke(p, muscle, [-14, 69], [-9, 71], [-2, 69]);
  stroke(p, muscle, [1, 69], [8, 71], [13, 69]);
  stroke(p, muscle, [-1, 76], [-1, 90]);
  for (const y of [80, 87]) stroke(p, muscle, [-7, y], [6, y]);
};
/** 턱 양옆에 들어 올린 빨간 글러브 */
const gloves: Layer = (p) => {
  for (const cuff of pair(box(CX - 37, 78, 15, 8, 2))) p.cel(cuff, 'cream', { base: 4, line: 1 });
  for (const glove of pair(
    shape([-30, 54], [-38, 58], [-39, 70], [-34, 79], [-24, 79], [-20, 72], [-21, 60]),
  )) {
    p.cel(glove, 'red', {
      shade: box(0, 73, STANDING.width, 10),
      light: ellipse(CX - 32, 62, 4, 3),
    });
  }
  for (const thumb of pair(shape([-20, 60], [-26, 62], [-25, 71], [-20, 72], [-18, 66]))) {
    p.cel(thumb, 'red');
  }
};

const patientGown = gown(symmetric([8, 50], [20, 52], [29, 58], [33, 74], [32, 98], [10, 100]), {
  xs: [6, 14, 22],
  top: 52,
});
/** 앞섶이 벌어져 보이는 목 */
const openCollar: Layer = (p) => {
  p.cel(shape([-8, 49], [8, 49], [0, 61]), 'skin', { base: 2, line: 1 });
};
/** 크게 다친 곳은 무릎이라 얼굴에는 경기에서 긁힌 콧등에만 반창고를 붙인다 */
const nosePlaster: Layer = (p) => {
  p.cel(box(CX - 5, 36, 10, 4, 1), 'cream', { base: 4, line: 1 });
};

interface Outfit {
  readonly clothes: readonly Layer[];
  /** 얼굴보다 앞에 오는 것 */
  readonly front: readonly Layer[];
}
const OUTFITS: Readonly<Record<MinguOutfit, Outfit>> = {
  fighter: { clothes: [neck, bareChest], front: [gloves] },
  patient: { clothes: [neck, patientGown, openCollar], front: [nosePlaster] },
  apron: { clothes: [armsDown, neck, tshirt, apron], front: [] },
};

// ── 얼굴 ──

const head: Layer = (p) => {
  for (const ear of pair(ellipse(CX - 20, 32, 3.5, 4.5))) p.cel(ear, 'skin', { line: 1 });
  p.cel(symmetric([14, 12], [19, 24], [19, 35], [15, 43], [8, 47]), 'skin', { line: 1 });
  // 삐죽삐죽한 짧은 머리
  const shine = ellipse(CX, 28, 18, 18);
  p.cel(
    shape(
      [-19, 27],
      [-21, 18],
      [-19, 10],
      [-15, 7],
      [-14, 4],
      [-9, 5],
      [-6, 1],
      [-1, 4],
      [4, 0],
      [7, 4],
      [13, 3],
      [14, 7],
      [19, 10],
      [21, 18],
      [19, 27],
      [17, 22],
      [14, 18],
      [9, 20],
      [4, 17],
      [-2, 20],
      [-7, 17],
      [-12, 19],
      [-16, 21],
    ),
    'night',
    { base: 2, light: without(shine, shifted(shine, 0, 2)) },
  );
  facing(['rrrr'], 11, 39)(p);
  p.stamp(['...R', '.RR.', 'R.R.', 'R...'], CX + 12, 36, FACE_COLORS);
};

/** 눈매는 매섭지만 눈동자는 순하다 */
const FIRM_EYES = openEyes({
  rows: ['KKKKKKK.', '.KKPPKKK', '..wPPPKK', '..wPPPP.', '..wDDDD.', '...MMM..'],
  apart: 4,
  top: 31,
  iris: 'choco',
  shine: [3, 2],
});
const FIRM_BROWS = facing(['KKKK....', 'KKKKKKK.', '..KKKKKK'], 3, 25);
/** 안쪽이 치켜 올라간 눈썹 */
const SAD_BROWS = facing(['....KKK', '.KKKKKK', 'KKKK...'], 3, 25);
const SHUT_EYES = facing(['K......K', 'KK....KK', '.KKKKKK.'], 4, 32);
const TEARS = facing(['.tt.', '.wT.', '.wT.', '.wT.', '.wT.', '.wT.', '.TT.'], 6, 35);

const RAISED_BROWS = facing(['..KKKK.', '.KKKKKK', 'KK.....'], 3, 22);
const WIDE_EYES = facing(
  ['..KKKK..', '.KccccK.', 'KccccccK', 'KccKKccK', 'KccKKccK', 'KccccccK', '.KccccK.', '..KKKK..'],
  3,
  28,
);
const SWEAT = facing(['.t.', 'twt', 'tTt', '.t.'], 15, 22);

const MOODS: Readonly<Record<MinguMood, readonly Layer[]>> = {
  calm: [FIRM_BROWS, FIRM_EYES, mouth(['QQQQ'], 43)],
  sad: [SAD_BROWS, SHUT_EYES, TEARS, mouth(['.QQ..QQ.', 'Q..QQ..Q'], 42)],
  surprised: [RAISED_BROWS, WIDE_EYES, SWEAT, mouth(['.QQQQ.', 'QqqqqQ', 'QqRRqQ', '.QQQQ.'], 41)],
};

export const MINGU_STANDINGS: readonly SpriteSource[] = MINGU_OUTFITS.flatMap((outfit) =>
  MINGU_MOODS.map((mood) => {
    const { clothes, front } = OUTFITS[outfit];
    return drawStanding(`standing-mingu-${outfit}-${mood}`, [
      ...clothes,
      head,
      ...MOODS[mood],
      ...front,
    ]);
  }),
);
