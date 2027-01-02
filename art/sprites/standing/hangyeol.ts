import { shadeOf } from '../../hair.ts';
import { box, ellipse } from '../../mask.ts';
import type { Layer } from '../../mini.ts';
import { tone } from '../../ramps.ts';
import type { SpriteSource } from '../../sprite.ts';
import {
  STANDING,
  facing,
  mouth,
  openEyes,
  pair,
  shape,
  stroke,
  symmetric,
} from '../../standing.ts';
import { FOLK_BUST, arms, handsOf, wornOn, type Sleeve } from '../../bust.ts';
import { EARS, NECK, cap, face, folkStandings } from './folk.ts';

// 방긋 케이크 대표 한결의 큰 그림. 민구와 거꾸로다. 얼굴은 다정한데 가까이 있으면 서늘해야 한다.
// 평소에는 눈을 감고 웃고, 속을 드러낼 때만 눈을 뜬다. 그때도 입은 웃고 있다

const CX = STANDING.centerX;

/** 가슴에 단 방긋 케이크 배지. 나눠 주는 명함에도 같은 얼굴이 있다 */
const SMILE_BADGE = [
  '..ooooo..',
  '.oGGgggo.',
  'oGgkgkggo',
  'ogggggggo',
  'ogkgggkgo',
  'oggkkkggo',
  '.ogggggo.',
  '..ooooo..',
];
const SUIT: Layer = (p) => {
  wornOn(FOLK_BUST, 'cream', 4)(p);
  // 라일락색 셔츠와 짙은 넥타이
  p.cel(shape([-8, 49], [8, 49], [5, 62], [0, 74], [-5, 62]), 'lilac', { base: 4, line: 2 });
  for (const wing of pair(shape([0, 57], [-7, 48], [-9, 53], [-5, 60]))) {
    p.cel(wing, 'lilac', { base: 4, line: 1 });
  }
  p.cel(symmetric([3, 56], [2, 60], [3.4, 70], [0.6, 77]), 'berry', {
    base: 2,
    line: 0,
    shade: box(CX + 1, 50, 6, 30),
  });
  for (const lapel of pair(
    shape([0.6, 79], [6, 60], [9, 49], [15, 53], [17.4, 60], [11, 62], [12, 66]),
  )) {
    p.cel(lapel, 'cream', { base: 4, line: 1, shade: shadeOf(lapel, 1.6) });
  }
  stroke(p, tone('cream', 1), [0, 79], [0, 92]);
  for (const y of [84, 91]) p.cel(ellipse(CX + 3, y, 1.6), 'gold', { line: 1 });
  // 가슴 주머니에 반듯하게 꽂은 손수건
  p.rect(CX + 7, 73, 8, 1, tone('cream', 1)).stamp(['..b.', '.bBb', 'bBBb'], CX + 9, 70, {
    b: tone('berry', 2),
    B: tone('berry', 3),
  });
  p.stamp(SMILE_BADGE, CX - 12, 75, {
    o: tone('gold', 0),
    g: tone('gold', 3),
    G: tone('gold', 4),
    k: tone('amber', 0),
  });
};

/** 가르마에서 한쪽으로 매끈하게 넘긴 머리 */
const SWEPT = shape(
  [3, 2.6],
  [12, 4],
  [18.4, 10],
  [20.4, 20],
  [19.4, 30],
  [17, 38],
  [16, 30],
  [15.4, 23],
  [12, 17],
  [8, 11.6],
  [4, 18],
  [-2, 24.6],
  [-9, 28],
  [-14.4, 30.4],
  [-16, 34],
  [-17, 38.6],
  [-19.6, 31],
  [-20.4, 20],
  [-18, 10],
  [-10, 3.6],
);
/** 빗으로 곱게 넘긴 결. 가르마에서 끝까지 이어진다 */
const COMBED: Layer = (p) => {
  const dark = tone('navy', 1);
  stroke(p, dark, [4, 9], [-3, 16], [-9, 21], [-14, 25]);
  stroke(p, dark, [3, 6], [-6, 11], [-13, 18], [-17, 27]);
  stroke(p, dark, [6, 13], [1, 19], [-5, 23]);
  stroke(p, dark, [10, 9], [15, 15], [17, 24]);
  stroke(p, tone('navy', 3), [1, 12], [-5, 17], [-11, 21]);
};
const hair = cap(SWEPT, 'navy', ellipse(CX, 28, 19, 20), [], 2);
/** 가르마 사이로 비치는 이마. 머리카락보다 먼저 칠한다 */
const PARTED_FOREHEAD: Layer = (p) =>
  void p.fill(shape([3, 12], [8, 10], [14, 16], [15, 24], [3, 22]), tone('skin', 2));

/** 초승달처럼 휘어서 감긴 눈 */
const CRESCENT_EYES = facing(['...KKKK..', '.KKKKKKK.', 'KKK...KKK', 'K.......K'], 4, 33);
/** 왼쪽 눈썹은 넘긴 앞머리에 가려서 오른쪽만 그린다 */
const THIN_BROWS: Layer = (p) => {
  const ink = { n: tone('navy', 0) };
  p.stamp(['.nnnn.', 'n....n'], CX + 6, 26, ink);
};
/** 눈꺼풀이 반듯하게 내려온 차가운 눈. 눈동자가 작다 */
const COLD_EYES = openEyes({
  rows: ['KK.......', 'KKKKKKKKK', '..KKKKKKK', '..wwPKPw.', '..wwPKPw.', '...wmmw..'],
  apart: 4,
  top: 31,
  iris: 'sky',
  shine: [3, 2],
});
const LOW_BROWS: Layer = (p) => {
  const ink = { n: tone('navy', 0) };
  p.stamp(['....nn', '.nnn..', 'n.....'], CX + 6, 26, ink);
};
/** 이마부터 눈까지 내려앉은 그늘 */
const SHADOWED: Layer = (p) =>
  void p.recolor(box(CX - 17, 0, 34, 32), tone('skin', 3), tone('skin', 2));

const SUIT_SLEEVE: Sleeve = { material: 'cream', base: 4, cuff: 'lilac' };
const HANDS = handsOf(FOLK_BUST);

export const HANGYEOL_STANDINGS: readonly SpriteSource[] = folkStandings('hangyeol', {
  behind: [NECK, SUIT, EARS, face(20), PARTED_FOREHEAD],
  arms: {
    // 공손하게 한 손을 가슴에 얹는다
    calm: arms(FOLK_BUST, SUIT_SLEEVE, HANDS.down, [3, 76]),
    stirred: arms(FOLK_BUST, SUIT_SLEEVE, HANDS.down),
  },
  moods: {
    calm: [CRESCENT_EYES, THIN_BROWS, mouth(['q........q', '.q......q.', '..qqqqqq..'], 41)],
    stirred: [SHADOWED, COLD_EYES, LOW_BROWS, mouth(['q......q', '.qqqqqq.'], 42)],
  },
  front: [hair, COMBED],
});
