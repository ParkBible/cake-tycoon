import {
  MINGU_MOODS,
  MINGU_OUTFITS,
  type MinguMood,
  type MinguOutfit,
} from '../../../src/data/people.ts';
import type { Part } from '../../part.ts';
import { block, bothSides, centered, portrait, spans } from '../../portrait.ts';
import type { SpriteSource } from '../../sprite.ts';
import { gown } from './gown.ts';

// 민구 얼굴: 각진 턱, 짧고 삐죽한 머리, 굵은 눈썹, 볼의 흉터. 어깨가 넓어서 그림 밖으로 나간다.

// ── 머리 ──

const NECK = centered('s', 42, [10, 10, 10, 10, 10, 10, 10, 11, 11, 11, 10, 8, 5]);
const EAR: Part = {
  left: 11,
  top: 26,
  rows: ['.SS', 'SSS', 'SsS', 'SsS', 'SsS', 'SSS', '.SS'],
};
const HEAD = centered('S', 14, [...Array<number>(25).fill(18), 17, 17, 16, 15, 14, 12, 9]);
const JAW_SHADE = spans('s', 34, [
  [49, 50],
  [48, 50],
  [48, 50],
  [47, 50],
  [47, 50],
  [46, 49],
  [45, 49],
  [43, 48],
  [41, 47],
  [38, 46],
  [30, 44],
  [23, 41],
]);
const HAIR_SPIKES: Part = {
  left: 20,
  top: 4,
  rows: ['..H....H.....H....H.....', '.HHH..HHH...HHH..HHH.H..'],
};
const HAIR = centered('H', 6, [8, 12, 14, 16, 17, 18, 19, 19, 19, 19]);
const HAIRLINE: Part = {
  left: 13,
  top: 16,
  rows: [
    'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
    'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
    'HHHHHH.HHHH.HHHHHH.HHHHH.HHHHH.HHHHHHH',
    'HHHH....HH...HHHH...HHH...HHH...HHHHHH',
    'HHHH.............................HHHHH',
    'HHH...............................HHHH',
    'HHH................................HHH',
    'HHH................................HHH',
    'HH..................................HH',
    'HH..................................HH',
  ],
};
const HAIR_SHINE = spans('G', 10, [
  [19, 24],
  [17, 21],
  [16, 18],
]);
const NOSE: Part = { left: 31, top: 32, rows: ['..s', '..s', 'sss'] };
/** 꿰맨 자국이 남은 흉터 */
const SCAR: Part = {
  left: 41,
  top: 31,
  rows: ['......O', '.....O.', '..O.O..', '...O...', '..O.O..', '.O.....', 'O......'],
};

// ── 표정 ──

const FIRM_BROW: Part = {
  left: 18,
  top: 23,
  rows: ['.HHHHHHH..', 'HHHHHHHHH.', 'HH...HHHH.'],
};
const NARROW_EYE: Part = { left: 20, top: 28, rows: ['ddddddd', '.dCddd.', '..ddd..'] };
const FIRM_MOUTH: Part = { left: 27, top: 39, rows: ['.KKKKKKKK.', 'K........K'] };

const SAD_BROW: Part = {
  left: 18,
  top: 21,
  rows: ['......HHH.', '...HHHHHH.', 'HHHHHHH...', 'HHHH......'],
};
const SHUT_EYE: Part = { left: 19, top: 29, rows: ['d......d', 'dd....dd', '.dddddd.'] };
const TEARS: Part = {
  left: 20,
  top: 32,
  rows: ['BBBBBB', '.BBBB.', '.BCBB.', '.BCBB.', '.BBBB.', '.BBBB.', '.BCBB.', '.BBBB.', '..BB..'],
};
const WOBBLY_MOUTH: Part = { left: 26, top: 39, rows: ['.KK..KK..KK.', 'K..KK..KK..K'] };

const RAISED_BROW: Part = { left: 18, top: 21, rows: ['..HHHHH...', 'HHHHHHHHH.', 'HH....HHH.'] };
const WIDE_EYE: Part = {
  left: 18,
  top: 26,
  rows: [
    '..CCCC..',
    '.CCCCCC.',
    'CCCCCCCC',
    'CCCddCCC',
    'CCCddCCC',
    'CCCCCCCC',
    '.CCCCCC.',
    '..CCCC..',
  ],
};
const GAPING_MOUTH: Part = {
  left: 28,
  top: 37,
  rows: ['..KKKK..', '.KqqqqK.', 'KqqqqqqK', 'KqqqqqqK', 'KqOOOOqK', '.KKKKKK.'],
};

const MOODS: Readonly<Record<MinguMood, readonly Part[]>> = {
  calm: [...bothSides(FIRM_BROW), ...bothSides(NARROW_EYE), FIRM_MOUTH],
  sad: [...bothSides(SAD_BROW), ...bothSides(SHUT_EYE), ...bothSides(TEARS), WOBBLY_MOUTH],
  surprised: [...bothSides(RAISED_BROW), ...bothSides(WIDE_EYE), GAPING_MOUTH],
};

// ── 옷 ──

const SHOULDERS_TOP = 49;
const SHOULDERS = [13, 18, 22, 25, 27, 29, 30, 31, 31, 32, 32, 32, 32, 32, 32];

const FIGHTER_BODY: readonly Part[] = [
  centered('S', SHOULDERS_TOP, SHOULDERS),
  { left: 22, top: 58, rows: ['ssssssssss..', '..........ss'] },
];
/** 양옆에 들어 올린 빨간 글러브. 윤기가 왼쪽 위에 오게 뒤집지 않고 그대로 두 번 놓는다 */
const GLOVE_ROWS = [
  '.....QQQQQQ....',
  '...QQQQQQQQQQ..',
  '..QQCCQQQQQQQQ.',
  '.QQCCQQQQQQQQQ.',
  '.QQCQQQQQQQQQQQ',
  'QQQQQQQQQQQQQQQ',
  'QQQQQQQQQQQQQQq',
  'QQQQQQQQQQQQQQq',
  'QQQQQQQQQQQQQqq',
  'QQQQQQQQQQQQQqq',
  '.QQQQQQQQQQQqq.',
  '.qQQQQQQQQQqqq.',
  '..qqqqqqqqqqq..',
  '...CCCCCCCCC...',
  '...CCCCCCCCc...',
  '...CCCCCCCCc...',
  '...ccccccccc...',
  '...SSSSSSSSs...',
  '...SSSSSSSSs...',
];
const GLOVES: readonly Part[] = [0, 49].map((left) => ({ left, top: 45, rows: GLOVE_ROWS }));

const PATIENT_GOWN = gown({
  top: SHOULDERS_TOP,
  shoulders: SHOULDERS,
  stripeLefts: [4, 10, 16],
  collarBottom: 60,
});
/** 머리에 비스듬히 감은 붕대 */
const BANDAGE: Part = {
  left: 13,
  top: 13,
  rows: [
    'CCCCCCCC..............................',
    'CCCCCCCCCCCCCCCC......................',
    'CCCCCCCCCCCCCCCCCCCCCCCCCCC...........',
    'cccCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC',
    '....ccccccccCCCCCCCCCCCCCCCCCCCCCCCCCC',
    '................ccccccccCCCCCCCCCCCCCC',
    '........................cccccccccccccc',
  ],
};

/** 남색 티셔츠 위에 분홍 프릴 앞치마 */
const APRON: readonly Part[] = [
  centered('N', SHOULDERS_TOP, SHOULDERS),
  spans('n', 53, [
    [56, 59],
    [56, 61],
    [57, 62],
    [57, 63],
    [58, 63],
    [58, 64],
    [58, 64],
    [59, 64],
    [59, 64],
    [59, 64],
    [59, 64],
  ]),
  ...bothSides(block('P', 18, 50, 5, 7)),
  { left: 17, top: 56, rows: ['C.C.C.C.C.C.C.C.C.C.C.C.C.C.C.', 'CCCCCCCCCCCCCCCCCCCCCCCCCCCCCC'] },
  block('P', 17, 58, 30, 6),
];

interface Outfit {
  readonly clothes: readonly Part[];
  /** 얼굴보다 앞에 오는 것 */
  readonly front: readonly Part[];
}

const OUTFITS: Readonly<Record<MinguOutfit, Outfit>> = {
  fighter: { clothes: FIGHTER_BODY, front: GLOVES },
  patient: { clothes: PATIENT_GOWN, front: [BANDAGE] },
  apron: { clothes: APRON, front: [] },
};

export const MINGU_PORTRAITS: readonly SpriteSource[] = MINGU_OUTFITS.flatMap((outfit) =>
  MINGU_MOODS.map((mood) =>
    portrait(`face-mingu-${outfit}-${mood}`, 'B', [
      ...OUTFITS[outfit].clothes,
      NECK,
      ...bothSides(EAR),
      HEAD,
      JAW_SHADE,
      HAIR_SPIKES,
      HAIR,
      HAIRLINE,
      HAIR_SHINE,
      NOSE,
      SCAR,
      ...MOODS[mood],
      ...OUTFITS[outfit].front,
    ]),
  ),
);
