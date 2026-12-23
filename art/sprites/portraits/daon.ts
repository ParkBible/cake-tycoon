import {
  DAON_MOODS,
  DAON_OUTFITS,
  type DaonMood,
  type DaonOutfit,
} from '../../../src/data/people.ts';
import type { Part } from '../../part.ts';
import { block, bothSides, centered, portrait, spans } from '../../portrait.ts';
import type { SpriteSource } from '../../sprite.ts';
import { gown } from './gown.ts';

// 다온 얼굴: 정수리에 노란 끈으로 묶은 사과머리, 짙은 갈색 단발, 큰 눈.
// 아이라서 얼굴이 그림 아래쪽에 오고 어깨가 좁다.

// ── 머리 ──

/** 분수처럼 솟은 머리 */
const TUFT: Part = {
  left: 23,
  top: 2,
  rows: [
    '...DD......DD.....',
    '..DDDD..DDDDDD....',
    '.DDDDDDDDDDDDDDD..',
    'DDDDDDDDDDDDDDDDD.',
    'DD.DDDDDDDDDDDDdd.',
    'D...DDDDDDDDDd.dd.',
    '.....DDDDDDDd...d.',
    '......DDDDDd......',
    '......DDDDD.......',
  ],
};
const HAIR_TIE: Part = { left: 28, top: 11, rows: ['VVVVVVVV', 'VVVVVVvv'] };
const BACK_HAIR = centered('D', 13, [
  6,
  11,
  14,
  16,
  18,
  19,
  20,
  21,
  21,
  ...Array<number>(24).fill(22),
  21,
  21,
  20,
  19,
  17,
]);
/** 목 뒤로 보이는 머리카락 안쪽 */
const INNER_HAIR = centered('d', 34, [...Array<number>(14).fill(18), 17, 16, 14]);
const FACE = centered('S', 22, [
  ...Array<number>(13).fill(16),
  17,
  17,
  17,
  17,
  17,
  16,
  16,
  15,
  14,
  13,
  12,
  10,
  8,
  5,
]);
const NECK = centered('s', 47, [5, 5, 5, 5, 5, 4]);
const BANGS: Part = {
  left: 15,
  top: 21,
  rows: [
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
    'DDDDDDdDDDDDDdDDDDDDDdDDDDDdDDDDDD',
    'DDDDDDdDDDDDDdDDDDDDDdDDDDDdDDDDDD',
    'DDDDDDdDDDDDDdDDDDDDDdDDDDDdDDDDDD',
    'DDDDDD.DDDDDD.DDDDDDD.DDDDD.DDDDDD',
    'DDDDD..DDDDD...DDDDD...DDD...DDDDD',
    'DDDD.....................D....DDDD',
    'DDD............................DDD',
    'DDD............................DDD',
    'DD..............................DD',
    'DD..............................DD',
    'DD..............................DD',
    'D................................D',
    'D................................D',
  ],
};
const BANG_SHADE = centered('s', 26, [15, 15, 14]);
const HAIR_SHINE = spans('Y', 18, [
  [18, 28],
  [16, 22],
]);
const BLUSH: Part = { left: 16, top: 42, rows: ['.bbbb.', 'bbbbbb', '.bbbb.'] };

// ── 표정 ──

const EYE: Part = {
  left: 19,
  top: 32,
  rows: [
    '..ddddd.',
    '.ddddddd',
    'ddDDDDDd',
    '.dDDDDDd',
    '.dDDDDDd',
    '.dDDDDDd',
    '.dDDDDDd',
    '..DyyyD.',
    '...yyy..',
  ],
};
/** 빛은 왼쪽 위에서 오니 두 눈 모두 왼쪽에 둔다. 그래서 눈과 따로 그린다 */
const EYE_LIGHTS: readonly Part[] = [21, 39].map((left) => ({
  left,
  top: 34,
  rows: ['CC..', 'CC..', 'C...', '....', '...C'],
}));
const BROW: Part = { left: 20, top: 29, rows: ['.dddd.', 'd.....'] };
const SMALL_SMILE: Part = { left: 28, top: 43, rows: ['O..OO..O', '.OO..OO.'] };

const LAUGHING_EYE: Part = {
  left: 18,
  top: 34,
  rows: ['...ddd...', '..ddddd..', '.dd...dd.', 'dd.....dd'],
};
const BIG_SMILE: Part = {
  left: 26,
  top: 41,
  rows: [
    'qqqqqqqqqqqq',
    'qCCCCCCCCCCq',
    '.qqqqqqqqqq.',
    '.qqOOOOOOqq.',
    '..qqOOOOqq..',
    '....qqqq....',
  ],
};

const MOODS: Readonly<Record<DaonMood, readonly Part[]>> = {
  calm: [...bothSides(EYE), ...EYE_LIGHTS, ...bothSides(BROW), SMALL_SMILE],
  laugh: [...bothSides(LAUGHING_EYE), ...bothSides(BROW), BIG_SMILE],
};

// ── 옷 ──

const SHOULDERS_TOP = 52;
const SHOULDERS = [9, 12, 15, 17, 18, 19, 19, 20, 20, 20, 20, 20];

/** 흰 깃에 분홍 리본을 단 노란 원피스 */
const DRESS: readonly Part[] = [
  centered('V', SHOULDERS_TOP, SHOULDERS),
  spans('v', 56, [
    [48, 50],
    [48, 51],
    [49, 51],
    [49, 52],
    [49, 52],
    [49, 52],
    [49, 52],
    [49, 52],
  ]),
  centered('C', 51, [9, 11, 12, 12, 11, 9]),
  block('c', 31, 52, 2, 2),
  { left: 28, top: 56, rows: ['pp....pp', 'pppPPppp', 'pppPPppp', 'pp....pp'] },
];

const CLOTHES: Readonly<Record<DaonOutfit, readonly Part[]>> = {
  patient: gown({
    top: SHOULDERS_TOP,
    shoulders: SHOULDERS,
    stripeLefts: [14, 19],
    collarBottom: 60,
  }),
  dress: DRESS,
};

export const DAON_PORTRAITS: readonly SpriteSource[] = DAON_OUTFITS.flatMap((outfit) =>
  DAON_MOODS.map((mood) =>
    portrait(`face-daon-${outfit}-${mood}`, 'M', [
      TUFT,
      HAIR_TIE,
      BACK_HAIR,
      INNER_HAIR,
      NECK,
      ...CLOTHES[outfit],
      FACE,
      BANG_SHADE,
      ...bothSides(BLUSH),
      ...MOODS[mood],
      BANGS,
      HAIR_SHINE,
    ]),
  ),
);
