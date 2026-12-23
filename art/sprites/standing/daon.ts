import {
  DAON_MOODS,
  DAON_OUTFITS,
  type DaonMood,
  type DaonOutfit,
} from '../../../src/data/people.ts';
import { box, ellipse, shifted, union, without } from '../../mask.ts';
import type { Layer } from '../../mini.ts';
import { tone } from '../../ramps.ts';
import type { SpriteSource } from '../../sprite.ts';
import {
  BOW,
  FACE_COLORS,
  STANDING,
  blush,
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

// 키가 작아서 다른 사람보다 낮은 데서 시작한다

const CX = STANDING.centerX;

const backHair: Layer = (p) =>
  void p.cel(symmetric([14, 24], [23, 36], [24, 50], [24, 62], [19, 67], [10, 66]), 'choco', {
    base: 2,
  });
const neck: Layer = (p) =>
  void p.cel(symmetric([3, 60], [3, 70], [2, 72]), 'skin', { base: 2, line: 1 });

/** 흰 깃에 분홍 리본을 단 노란 원피스 */
const dress: Layer = (p) => {
  p.cel(symmetric([5, 68], [10, 71], [10, 78], [17, 98], [6, 100]), 'gold', {
    shade: union(box(CX - 9, 84, 2, 10), box(CX - 1, 86, 2, 10), box(CX + 7, 84, 12, 10)),
  });
  for (const arm of pair(shape([-10, 76], [-15, 78], [-16, 88], [-13, 90], [-10, 86]))) {
    p.cel(arm, 'skin', { line: 1 });
  }
  for (const sleeve of pair(ellipse(CX - 11, 75, 5.5, 5))) p.cel(sleeve, 'gold');
  for (const collar of pair(shape([0, 68], [-8, 68], [-9, 72], [-5, 75], [0, 72]))) {
    p.cel(collar, 'cream', { base: 4, line: 1 });
  }
  p.stamp(BOW, CX - 2, 72, FACE_COLORS);
};
const patientGown = gown(symmetric([5, 68], [12, 71], [17, 80], [18, 98], [6, 100]), {
  xs: [4, 10],
  top: 70,
});

const OUTFITS: Readonly<Record<DaonOutfit, Layer>> = { patient: patientGown, dress };

const head: Layer = (p) => {
  p.cel(symmetric([12, 28], [19, 40], [20, 50], [16, 59], [6, 64]), 'skin', { line: 1 });
  // 새싹처럼 묶은 머리
  p.cel(
    shape(
      [0, 20],
      [-4, 14],
      [-10, 11],
      [-13, 5],
      [-7, 6],
      [-3, 9],
      [0, 3],
      [4, 8],
      [9, 4],
      [13, 6],
      [10, 12],
      [4, 15],
    ),
    'choco',
  );
  const shine = ellipse(CX, 43, 20, 17);
  p.cel(
    shape(
      [0, 17],
      [10, 19],
      [19, 26],
      [24, 36],
      [25, 48],
      [24, 60],
      [20, 62],
      [19, 52],
      [18, 42],
      [14, 44],
      [7, 45],
      [0, 44],
      [-7, 45],
      [-14, 44],
      [-18, 42],
      [-19, 52],
      [-20, 62],
      [-24, 60],
      [-25, 48],
      [-24, 36],
      [-19, 26],
      [-10, 19],
    ),
    'choco',
    { light: without(shine, shifted(shine, 0, 3)) },
  );
  for (const x of [-8, 7]) stroke(p, tone('choco', 1), [x, 37], [x, 43]);
  p.cel(box(CX - 4, 16, 8, 4, 1), 'gold');
};

const ROUND_EYES = openEyes({
  rows: [
    '..KKKK..',
    '.KKKKKK.',
    'KKPPPPKK',
    '.wPPPPPK',
    '.wPPPPP.',
    '.wPPPPP.',
    '.wDDDDD.',
    '.wDMMMD.',
    '..MMMM..',
  ],
  apart: 4,
  top: 46,
  iris: 'choco',
  shine: [3, 3],
});
const SMILING_EYES = facing(['..KKKK..', '.KK..KK.', 'KK....KK', 'K......K'], 4, 49);

const MOODS: Readonly<Record<DaonMood, readonly Layer[]>> = {
  calm: [ROUND_EYES, mouth(['q..q', '.qq.'], 58)],
  laugh: [SMILING_EYES, mouth(['QQQQQQ', 'QRRRRQ', '.QRRQ.', '..QQ..'], 56)],
};

export const DAON_STANDINGS: readonly SpriteSource[] = DAON_OUTFITS.flatMap((outfit) =>
  DAON_MOODS.map((mood) =>
    drawStanding(`standing-daon-${outfit}-${mood}`, [
      backHair,
      neck,
      OUTFITS[outfit],
      head,
      blush(57),
      ...MOODS[mood],
    ]),
  ),
);
