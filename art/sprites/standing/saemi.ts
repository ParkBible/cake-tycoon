import { SAEMI_MOODS, type SaemiMood } from '../../../src/data/people.ts';
import { box, ellipse, shifted, union, without } from '../../mask.ts';
import type { Layer } from '../../mini.ts';
import { tone } from '../../ramps.ts';
import type { SpriteSource } from '../../sprite.ts';
import {
  BOW,
  FACE_COLORS,
  HEART,
  STANDING,
  blush,
  drawStanding,
  facing,
  mouth,
  openEyes,
  pair,
  shape,
  stroke,
  symmetric,
} from '../../standing.ts';

const CX = STANDING.centerX;

/** 등 뒤로 늘어진 물결 머리 */
const backHair: Layer = (p) => {
  p.cel(
    symmetric(
      [9, 6],
      [19, 14],
      [22, 28],
      [22, 42],
      [27, 50],
      [25, 58],
      [29, 66],
      [26, 73],
      [30, 80],
      [25, 86],
      [20, 82],
      [14, 84],
    ),
    'hazel',
    { base: 2 },
  );
  p.fill(box(CX - 15, 44, 30, 36), tone('hazel', 1));
};

const body: Layer = (p) => {
  p.cel(symmetric([3, 44], [3, 54], [2, 56]), 'skin', { base: 2, line: 1 });
  p.cel(symmetric([5, 52], [9, 55], [9, 66], [14, 80], [19, 98], [8, 100]), 'cream', {
    base: 4,
    line: 1,
    shade: union(
      box(CX - 10, 82, 2, 12),
      box(CX - 3, 80, 2, 12),
      box(CX + 5, 80, 2, 12),
      box(CX + 11, 82, 9, 12),
    ),
  });
  for (const hand of pair(ellipse(CX - 13, 79, 3, 3))) p.cel(hand, 'skin', { line: 1 });
  for (const sleeve of pair(
    shape([-5, 52], [-11, 54], [-15, 60], [-17, 68], [-17, 76], [-12, 78], [-8, 76], [-7, 66]),
  )) {
    p.cel(sleeve, 'sage', { shade: box(0, 72, STANDING.width, 10) });
  }
  p.stamp(BOW, CX - 2, 55, FACE_COLORS);
};

const head: Layer = (p) => {
  p.cel(symmetric([12, 14], [18, 24], [19, 33], [15, 42], [6, 47]), 'skin', { line: 1 });
  for (const lock of pair(
    shape(
      [-16, 20],
      [-22, 26],
      [-23, 38],
      [-24, 46],
      [-21, 54],
      [-23, 61],
      [-20, 66],
      [-16, 60],
      [-17, 52],
      [-16, 45],
      [-18, 38],
      [-17, 28],
    ),
  )) {
    p.cel(lock, 'hazel');
  }
  const shine = ellipse(CX, 27, 19, 16);
  p.cel(
    shape(
      [0, 2],
      [9, 4],
      [17, 10],
      [22, 19],
      [23, 30],
      [20, 36],
      [18, 31],
      [17, 25],
      [14, 27],
      [10, 29],
      [6, 28],
      [3, 24],
      [-1, 28],
      [-5, 29],
      [-10, 28],
      [-14, 28],
      [-17, 25],
      [-18, 31],
      [-20, 36],
      [-23, 30],
      [-22, 19],
      [-17, 10],
      [-9, 4],
    ),
    'hazel',
    { light: without(without(shine, shifted(shine, 0, 3)), box(CX + 3, 0, 3, 30)) },
  );
  const strand = tone('hazel', 1);
  stroke(p, strand, [3, 24], [4, 17]);
  stroke(p, strand, [-9, 20], [-9, 27]);
  stroke(p, strand, [11, 21], [12, 27]);
  p.stamp(HEART, CX + 13, 20, FACE_COLORS);
};

/** 눈꼬리가 처진 순한 눈 */
const GENTLE_EYES = openEyes({
  rows: [
    '..KKKK..',
    '.KKKKKK.',
    'KKPPPPKK',
    'K.PPPPPK',
    '.wPPPPP.',
    '.wPPPPP.',
    '.wDDDDD.',
    '.wMMMMM.',
    '..MLLM..',
  ],
  apart: 4,
  top: 30,
  iris: 'caramel',
  shine: [3, 3],
});
const SMILING_EYES = facing(['..KKKK..', '.KK..KK.', 'KK....KK', 'K......K'], 4, 33);
const WORRIED_BROWS = facing(['...KKK', 'KKK...'], 6, 27);

const MOODS: Readonly<Record<SaemiMood, readonly Layer[]>> = {
  calm: [GENTLE_EYES, mouth(['q..q', '.qq.'], 42)],
  laugh: [SMILING_EYES, mouth(['QQQQQQ', 'QRRRRQ', '.QRRQ.', '..QQ..'], 40)],
  worried: [GENTLE_EYES, WORRIED_BROWS, mouth(['.qq.', 'q..q'], 42)],
};

export const SAEMI_STANDINGS: readonly SpriteSource[] = SAEMI_MOODS.map((mood) =>
  drawStanding(`standing-saemi-${mood}`, [backHair, body, head, blush(40), ...MOODS[mood]]),
);
