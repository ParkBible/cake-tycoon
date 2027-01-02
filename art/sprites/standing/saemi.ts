import { SAEMI_MOODS, type SaemiMood } from '../../../src/data/people.ts';
import { onBothSides, overDome, shadeOf } from '../../hair.ts';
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
  comb,
  drawLockPair,
  drawStanding,
  facing,
  mouth,
  openEyes,
  pair,
  shape,
  stroke,
  symmetric,
} from '../../standing.ts';
import { SAEMI_BUST, arms, handsOf, type Sleeve } from '../../bust.ts';

const CX = STANDING.centerX;
const HAIR = 'hazel';

// ── 뒷머리. 가닥으로 나누지 않고 한 덩어리로 물결치게 한다. 긴 머리는 가닥마다 선을 두르면 조각나 보인다 ──

const BACK_HAIR = symmetric(
  [12, 8],
  [20, 17],
  [22, 29],
  [23, 40],
  [26, 50],
  [27, 58],
  [27.2, 66],
  [27.8, 73],
  [28.6, 79],
  [28.4, 83.6],
  [26.4, 87],
  [23, 89.6],
  [18, 91],
  [8, 88],
);
/** 목 뒤와 몸 옆의 그늘 */
const BACK_SHADE = symmetric([14, 30], [17, 44], [18, 58], [17, 72], [19, 84], [8, 88]);
const backHair: Layer = (p) => {
  p.cel(BACK_HAIR, HAIR, { base: 2, line: 1 });
  p.fill(both(BACK_HAIR, BACK_SHADE), tone(HAIR, 1));
  // 물결을 따라 흐르는 결은 양쪽에 하나씩만
  for (const side of [-1, 1]) {
    stroke(
      p,
      tone(HAIR, 1),
      [23 * side, 59],
      [21.8 * side, 67],
      [22.6 * side, 75],
      [24.6 * side, 82],
    );
  }
  comb(p, HAIR, {
    dark: onBothSides(
      [
        [25, 56],
        [25.4, 66],
        [26, 75],
      ],
      [
        [20, 70],
        [20.4, 79],
        [22, 87],
      ],
    ),
    light: onBothSides(
      [
        [22, 42],
        [24, 52],
        [24, 63],
        [24.4, 73],
        [26.4, 82],
      ],
      [
        [21, 76],
        [22.6, 83],
      ],
    ),
  });
};

// ── 옷 ──

const dress: Layer = (p) => {
  p.cel(symmetric([3, 44], [3, 52], [2, 55]), 'skin', { base: 2, line: 1 });
  p.cel(
    symmetric([4, 50], [9, 53], [9.2, 61], SAEMI_BUST.waist, SAEMI_BUST.hip, [20, 98], [6, 100]),
    'cream',
    {
      base: 4,
      line: 2,
      shade: union(
        box(CX - 15, 84, 2, 8),
        box(CX - 7, 76, 1, 16),
        box(CX + 1, 78, 2, 14),
        box(CX + 9, 76, 2, 16),
        box(CX + 15, 80, 9, 12),
      ),
    },
  );
  p.cel(shape([-9, 66], [9, 66], [10, 70], [-10, 70]), 'rose', { line: 1 });
};
const cardigan: Layer = (p) => {
  for (const front of pair(shape([3, 51], [9, 52], [11, 60], [11, 73], [7.4, 74], [6.6, 62]))) {
    p.cel(front, 'sage', { base: 2, line: 1 });
  }
};
const SLEEVE: Sleeve = { material: 'sage' };
const HANDS = handsOf(SAEMI_BUST);
const ARMS: Readonly<Record<SaemiMood, readonly Layer[]>> = {
  calm: arms(SAEMI_BUST, SLEEVE, HANDS.down),
  // 두 손을 모으고 웃는다
  laugh: arms(SAEMI_BUST, SLEEVE, [2.4, 69]),
  // 걱정되면 한 손을 가슴에 얹는다
  worried: arms(SAEMI_BUST, SLEEVE, HANDS.down, [1, 62]),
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

/** 살짝 옆으로 넘긴 앞머리. 끝이 둥글게 이어진다 */
const FRINGE = shape(
  [0, 3],
  [9, 4],
  [17, 9],
  [21, 18],
  [22, 30],
  [20.4, 40],
  [18, 36],
  [16.4, 29],
  [13, 30.6],
  [8, 30.2],
  [3, 29],
  [-1, 27],
  [-3.6, 24.6],
  [-6, 27.6],
  [-10, 30],
  [-14, 30.6],
  [-16.4, 29],
  [-18, 36],
  [-20.4, 40],
  [-22, 30],
  [-21, 18],
  [-17, 9],
  [-9, 4],
);
/** 머리를 둥글게 감싸는 윤기. 가르마에서만 끊어진다 */
const DOME = ellipse(CX, 32, 20, 19);
const SHINE = without(without(DOME, shifted(DOME, 0, 3)), box(CX - 5, 0, 3, 40));
/** 가르마가 시작되는 정수리 */
const CROWN = [-1, 7] as const;
const frontHair: Layer = (p) => {
  // 얼굴 옆으로 내려오는 머리. 위는 앞머리에서, 아래는 뒷머리로 이어진다
  drawLockPair(
    p,
    [
      [17.4, 24, 4],
      [18.4, 38, 3.8],
      [17.4, 48, 3.6],
      [19, 57, 3],
      [18.4, 65, 1.8],
      [19.4, 70, 0.6],
    ],
    { hair: HAIR, line: 2, shadeWidth: 1.2 },
  );
  p.cel(FRINGE, HAIR, { line: 2, shade: shadeOf(FRINGE, 1) });
  p.tint(both(FRINGE, SHINE), 1);
  stroke(p, tone(HAIR, 2), [-3, 24], [-3, 17], [0, 9]);
  comb(p, HAIR, {
    dark: [
      ...[-19, -11, 4, 11, 18].map((x) => overDome(CROWN, [x, 31], 0.5)),
      ...[-16, -6, 6, 16].map((x) => overDome(CROWN, [x, 31], 0.25, 0.5)),
      ...onBothSides(
        [
          [16, 32],
          [16.4, 44],
          [16, 53],
          [18, 62],
        ],
        [
          [20, 36],
          [20, 46],
          [19.4, 54],
        ],
      ),
    ],
    light: [
      ...[-16, -8, 7, 14].map((x) => overDome(CROWN, [x, 31], 0.45, 0.84)),
      ...onBothSides([
        [18, 34],
        [18.4, 45],
        [17.6, 55],
      ]),
    ],
  });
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
    ...ARMS[mood],
    collar,
    face,
    blush(8, 40),
    ...MOODS[mood],
  ]),
);
