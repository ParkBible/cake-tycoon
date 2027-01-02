import { GANG_IDS, type GangId } from '../../../src/data/alley/cast.ts';
import { shadeOf } from '../../hair.ts';
import { both, box, ellipse, type Point } from '../../mask.ts';
import type { Layer } from '../../mini.ts';
import { tone } from '../../ramps.ts';
import type { SpriteSource } from '../../sprite.ts';
import {
  FACE_COLORS,
  STANDING,
  SWEAT,
  WIDE_EYES,
  blush,
  drawLock,
  drawLockPair,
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
  BIG_BUST,
  FOLK_BUST,
  armStripe,
  arms,
  handsOf,
  wornOn,
  type Sleeve,
  startled,
} from '../../bust.ts';
import { EARS, NECK, face, folkStandings, type Folk } from './folk.ts';

// 골목 양아치 셋의 큰 그림. 겁을 주려고 애쓰지만 어딘가 엉성해야 한다.

const CX = STANDING.centerX;

/** 볼에 엇갈려 붙인 반창고. 왼쪽 볼에만 있다 */
const CHEEK_PLASTER: Layer = (p) => {
  p.stamp(['.cc.dd.', '..cdd..', '..ddc..', '.dd.cc.'], CX - 13, 40, {
    c: tone('cream', 2),
    d: tone('caramel', 4),
  });
};

const HANDS = handsOf(FOLK_BUST);
const BIG_HANDS = handsOf(BIG_BUST);

// ── 상구: 앞머리를 부풀려 넘긴 두목 ──

const JACKET: Layer = (p) => {
  wornOn(FOLK_BUST, 'lilac', 2)(p);
  // 단추를 세 개나 풀었다
  p.cel(shape([-9, 49], [9, 49], [0, 74]), 'skin', { base: 2, line: 1 });
  stroke(p, tone('skin', 1), [-1, 62], [-1, 69]);
  for (const lapel of pair(shape([1, 77], [9, 49], [16, 53], [13, 62], [10, 64], [11, 67]))) {
    p.cel(lapel, 'lilac', { base: 3, line: 0, shade: shadeOf(lapel, 1.6) });
  }
  for (const y of [82, 91]) p.cel(ellipse(CX + 0.5, y, 1.8), 'gold', { line: 1 });
};
const CHAIN: Layer = (p) => {
  for (const [x, y] of [
    [-8, 53],
    [-7, 57],
    [-5, 60.6],
    [-2, 63],
    [2, 63],
    [5, 60.6],
    [7, 57],
    [8, 53],
  ] as const) {
    p.cel(ellipse(CX + x, y, 2.2, 2), 'gold', { base: 3, line: 1 });
  }
  p.cel(ellipse(CX, 67, 3.6, 3.6), 'gold', { base: 3, line: 0 });
  p.stamp(['.g.', 'ggg', '.g.'], CX - 1, 66, { g: tone('gold', 4) });
};
const POMPADOUR = shape(
  [0, 0.6],
  [12, 0.8],
  [20, 4],
  [23, 11],
  [20, 18],
  [12, 21.6],
  [2, 22],
  [-9, 21],
  [-14, 23],
  [-16, 29],
  [-17.4, 37],
  [-19.4, 31],
  [-20, 20],
  [-17, 10],
  [-10, 3],
);
const pompadour: Layer = (p) => {
  drawLock(
    p,
    [
      [16, 18, 3.4],
      [18, 27, 2.6],
      [16.6, 37, 0.8],
    ],
    { hair: 'red', base: 1 },
  );
  p.cel(POMPADOUR, 'red', { base: 2, line: 0, shade: shadeOf(POMPADOUR, 3) });
  // 앞으로 말려 들어간 결
  const dark = tone('red', 1);
  stroke(p, dark, [-15, 21], [-10, 13], [0, 9], [12, 10], [19, 14]);
  stroke(p, dark, [-10, 20], [-4, 15], [5, 14], [14, 16]);
  stroke(p, dark, [-17, 26], [-15, 17], [-8, 8]);
  const lit = tone('red', 3);
  stroke(p, lit, [-10, 8], [-1, 4], [9, 4], [16, 7]);
  stroke(p, lit, [-13, 15], [-6, 10], [2, 8]);
  // 왁스로 번들거린다
  p.stamp(['.wwww', 'www..'], CX + 6, 5, { w: tone('red', 4) });
  p.stamp(['www'], CX - 3, 6, { w: tone('red', 4) });
};
const SHARP_ROWS = [
  'KK.......',
  'KKKKKK...',
  '.KKKKKKKK',
  '..wKPPKKK',
  '..wwPPwK.',
  '...wmmw..',
  '...rrrr..',
];
const JACKET_SLEEVE: Sleeve = { material: 'lilac', base: 2, cuff: 'gold' };
const SANGGU: Folk = {
  arms: {
    // 허리에 손을 얹고 으스댄다
    calm: arms(FOLK_BUST, JACKET_SLEEVE, HANDS.hip),
    stirred: startled(FOLK_BUST, JACKET_SLEEVE),
  },
  behind: [NECK, JACKET, CHAIN, EARS, face(23), blush(9, 41), CHEEK_PLASTER],
  moods: {
    calm: [
      (p) => {
        const flesh = { r: tone('skin', 2) };
        openEyes({ rows: SHARP_ROWS, apart: 4, top: 31, iris: 'red', shine: [4, 2] })(p);
        for (const left of [CX - 10, CX + 6]) p.stamp(['rrrr'], left, 37, flesh);
      },
      facing(['KK.......', 'KKKKK....', '..KKKKKK.', '....KKKKK'], 3, 26),
      // 한쪽만 올라간 입꼬리
      (p) =>
        void p.stamp(['.......q', '.....qqq', 'qqqqqcq.', '.qqqqq..'], CX - 4, 41, FACE_COLORS),
    ],
    stirred: [
      WIDE_EYES,
      facing(['.....KKKK', '..KKKKK..', 'KKKK.....'], 3, 25),
      mouth(['.qq.qq.', 'qRRqRRq', 'qRTTTRq', '.qqqqq.'], 41),
      SWEAT,
    ],
  },
  front: [pompadour],
};

// ── 두칠: 말수 적은 덩치 ──

const WIDE_FACE = symmetric([14, 14], [18, 25], [18.6, 36], [16, 44], [9, 48], [2, 49]);
const wideFace: Layer = (p) => {
  for (const ear of pair(ellipse(CX - 19, 33, 3.4, 4.4))) p.cel(ear, 'skin', { line: 1 });
  p.cel(WIDE_FACE, 'skin', { line: 1, shade: box(0, 0, STANDING.width, 18) });
};
const THICK_NECK: Layer = (p) =>
  void p.cel(symmetric([9, 40], [10, 52], [14, 57], [3, 60]), 'skin', { base: 2, line: 1 });
const TRACK_TOP: Layer = (p) => {
  wornOn(BIG_BUST, 'night', 2)(p);
  const collar = shape([-12, 49], [12, 49], [9, 57], [0, 60], [-9, 57]);
  p.cel(collar, 'night', { base: 3, line: 0 });
  p.cel(shape([-7, 48], [7, 48], [0, 56]), 'skin', { base: 2, line: 1 });
  p.rect(CX - 1, 57, 2, 41, tone('cream', 2)).rect(CX - 1, 57, 1, 41, tone('cream', 4));
  p.stamp(['.c.', 'cCc', '.c.', '.c.'], CX - 1, 57, { c: tone('gold', 3), C: tone('gold', 1) });
};
const BUZZ_CUT = symmetric(
  [6, 3],
  [13, 6],
  [18, 14],
  [19, 26],
  [16.6, 21],
  [13, 15],
  [6, 13],
  [0, 12.4],
);
const buzzCut: Layer = (p) => {
  p.cel(BUZZ_CUT, 'night', { base: 3, line: 1, shade: shadeOf(BUZZ_CUT, 2) });
  // 까끌까끌한 결
  for (let y = 5; y < 22; y += 3) {
    for (let x = -18 + (y % 2) * 2; x <= 18; x += 4) {
      p.recolor(box(CX + x, y, 1, 1), tone('night', 3), tone('night', 1));
    }
  }
};
const SLEEPY_EYES = facing(['KKKKKKKK.', '.KKKKKKKK', '..wKKKw..', '...KKK...'], 5, 33);
const HUNGRY_EYES = openEyes({
  rows: [
    '..KKKKK..',
    '.KPPPPPK.',
    'KPPPPPPPK',
    'KPPPPPPPK',
    'KPPmmmPPK',
    'KPmmlmmPK',
    '.KmlllmK.',
    '..KKKKK..',
  ],
  apart: 4,
  top: 30,
  iris: 'choco',
  // 동그란 눈이라 가운데 칸에 맺혀야 두 눈의 빛이 같은 자리에 온다. 어긋나면 사시로 보인다
  shine: [3, 2],
});
const TRACK_SLEEVE: Sleeve = { material: 'night', base: 2 };
/** 소매의 두 줄까지 그린 팔 */
const striped = (left: Point, right = left): readonly Layer[] => [
  ...arms(BIG_BUST, TRACK_SLEEVE, left, right),
  armStripe(BIG_BUST, left, right, tone('night', 2), tone('cream', 3)),
];
const DUCHIL: Folk = {
  // 배고프면 한 손으로 배를 문지른다
  arms: { calm: striped(BIG_HANDS.down), stirred: striped(BIG_HANDS.down, [3, 82]) },
  behind: [THICK_NECK, TRACK_TOP, wideFace, blush(11, 41)],
  moods: {
    calm: [SLEEPY_EYES, facing(['.KKKKKKK', 'KKKKKKKK'], 5, 27), mouth(['qqqqqqq'], 43)],
    stirred: [
      HUNGRY_EYES,
      blush(10, 40),
      facing(['..KKKK..', 'KKKKKKKK'], 5, 24),
      // 군침이 흐르는 입
      mouth(['q.......q', '.qqqqqqq.', '..qRTRq..', '...qqq...'], 41),
      (p) => void p.stamp(['tu', 'tu', 'tw', 'tw', '.t'], CX + 4, 43, FACE_COLORS),
    ],
  },
  front: [buzzCut],
};

// ── 찬이: 모자를 거꾸로 쓴 막내 ──

const HOODIE: Layer = (p) => {
  wornOn(FOLK_BUST, 'sky', 2)(p);
  for (const side of pair(shape([1, 61], [-6, 50], [-18, 50], [-19, 57], [-9, 63]))) {
    p.cel(side, 'sky', { base: 1, line: 0, shade: shadeOf(side, 2) });
  }
  p.cel(shape([-5, 49], [5, 49], [0, 58]), 'skin', { base: 2, line: 1 });
  for (const side of [-1, 1]) {
    p.cel(strand([4 * side, 60, 1.2], [4.6 * side, 72, 1.2]), 'cream', { base: 4, line: 1 });
  }
  // 가운데에 찍힌 번개무늬
  p.stamp(['..ggg', '.ggg.', 'ggggg', '..gg.', '.gg..', '.g...'], CX - 2, 76, {
    g: tone('gold', 3),
  });
  p.cel(symmetric([9, 86], [13, 98], [4, 100]), 'sky', { base: 1, line: 0 });
};
const CAP_DOME = symmetric([8, 2], [16, 7], [19.6, 17], [19.6, 22], [0, 23]);
const backwardCap: Layer = (p) => {
  // 모자 밑으로 삐져나온 머리
  for (const [x, length] of [
    [-12, 9],
    [-6.6, 11],
    [-1, 9],
    [4.6, 11],
    [10, 9],
  ] as const) {
    drawLock(
      p,
      [
        [x, 21, 3.4],
        [x + 0.6, 21 + length * 0.6, 2.2],
        [x + 2.4, 21 + length, 0.6],
      ],
      { hair: 'choco', base: 2 },
    );
  }
  drawLockPair(
    p,
    [
      [17.4, 21, 2.8],
      [18, 29, 2],
      [16.8, 37, 0.6],
    ],
    { hair: 'choco', base: 2 },
  );
  const strap = shape([-20, 17], [-26, 18], [-28, 22], [-24, 25], [-18, 23]);
  p.cel(strap, 'berry', { base: 1, line: 0 });
  p.cel(CAP_DOME, 'berry', { base: 3, line: 0, shade: shadeOf(CAP_DOME, 3) });
  p.fill(both(CAP_DOME, box(0, 19, STANDING.width, 1)), tone('berry', 1));
  for (const side of [-1, 1])
    stroke(p, tone('berry', 2), [2 * side, 3], [8 * side, 9], [10 * side, 18]);
  p.cel(ellipse(CX, 3, 2.6, 1.6), 'berry', { base: 2, line: 0 });
  // 거꾸로 쓰면 이마에 오는 조임 끈 구멍
  const hole = shape([-6, 23], [-5, 17], [0, 14.6], [5, 17], [6, 23]);
  p.cel(hole, 'choco', { base: 2, line: 1 });
  p.cel(box(CX - 7, 20, 14, 3, 1), 'berry', { base: 2, line: 0 });
};
const CHAN_EYES = openEyes({
  rows: ['K.KKKKK..', 'KKKKKKKK.', '.KwPPPKKK', '..wPPPPK.', '..wPPPPK.', '..wPmmP..', '...mllm..'],
  apart: 4,
  top: 31,
  iris: 'amber',
  shine: [3, 2],
});
const HOODIE_SLEEVE: Sleeve = { material: 'sky', base: 2 };
const CHAN: Folk = {
  arms: {
    // 한 손은 허리에, 다른 손은 덤비라는 듯 주먹을 쥔다
    calm: arms(FOLK_BUST, HOODIE_SLEEVE, HANDS.hip, [24, 62]),
    // 가슴 앞에 두 주먹을 쥐고 버틴다
    stirred: arms(FOLK_BUST, HOODIE_SLEEVE, [8, 64]),
  },
  behind: [NECK, HOODIE, EARS, face(26), blush(9, 41)],
  moods: {
    calm: [
      CHAN_EYES,
      facing(['KK.....', '.KKKK..', '...KKKK'], 4, 27),
      // 덧니를 드러낸 웃음
      mouth(['qqqqqqqqq', 'qcccqcccq', '.qRcRRRq.', '..qqqqq..'], 41),
    ],
    stirred: [
      CHAN_EYES,
      facing(['....KKK', '.KKKK..', 'KK.....'], 4, 26),
      facing(['tuwt', 'tuut', '.tut', '..t.'], 9, 37),
      mouth(['.q.qq.q.', 'q.q..q.q'], 43),
      // 딱밤 맞은 볼까지 빨개졌다
      blush(8, 39),
    ],
  },
  front: [backwardCap],
};

const LOOKS: Readonly<Record<GangId, Folk>> = { sanggu: SANGGU, duchil: DUCHIL, chan: CHAN };

export const GANG_STANDINGS: readonly SpriteSource[] = GANG_IDS.flatMap((id) =>
  folkStandings(id, LOOKS[id]),
);
