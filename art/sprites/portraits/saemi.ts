import { SAEMI_MOODS, type SaemiMood } from '../../../src/data/people.ts';
import type { Part } from '../../part.ts';
import { block, bothSides, centered, portrait, spans } from '../../portrait.ts';
import type { SpriteSource } from '../../sprite.ts';

// 새미 얼굴: 어깨 앞으로 내려오는 밝은 갈색 긴 머리, 바깥으로 살짝 처진 동그란 눈, 하트 머리핀.

// ── 머리와 몸 ──

const BACK_HAIR = centered('Y', 5, [
  7,
  11,
  14,
  16,
  18,
  19,
  20,
  21,
  21,
  22,
  22,
  ...Array<number>(42).fill(23),
  22,
  22,
  22,
  21,
  21,
  20,
]);
/** 목 뒤로 보이는 머리카락 안쪽 */
const INNER_HAIR = block('y', 15, 24, 34, 26);
const CARDIGAN = centered('M', 49, [10, 14, 17, 19, 20, 21, 21, 22, 22, 22, 22, 22, 22, 22, 22]);
const BLOUSE = centered('C', 49, [8, 8, 8, 7, 7, 7, 6, 6, 6, 6, 5, 5, 5, 5, 5]);
const CARDIGAN_EDGE: Part = {
  left: 23,
  top: 51,
  rows: ['m..', 'm..', 'm..', '.m.', '.m.', '.m.', '.m.', '.m.', '..m', '..m', '..m', '..m', '..m'],
};
const NECK = centered('s', 43, [6, 6, 6, 6, 6, 6, 6, 5, 3]);
const FACE = centered('S', 16, [...Array<number>(21).fill(15), 14, 14, 13, 13, 12, 11, 9, 7, 4]);
const BANG_SHADE = centered('s', 22, [14, 13]);
const BLUSH: Part = { left: 18, top: 36, rows: ['.bbb.', 'bbbbb'] };
/** 어깨 앞으로 내려온 머리 한 갈래 */
const SIDE_LOCK: Part = {
  left: 9,
  top: 40,
  rows: [
    'YYYYYYyy',
    'YYYYYYyy',
    'YYYYYYyy',
    'YYYYYYyy',
    'YYYYYYyy',
    'YYYYYYyy',
    'YYYYYYyy',
    'YYYYYYyy',
    'YYYYYYy.',
    'YYYYYYy.',
    'YYYYYYy.',
    'YYYYYYy.',
    'YYYYYYy.',
    '.YYYYYy.',
    '.YYYYYy.',
    '.YYYYy..',
    '.YYYYy..',
    '..YYYy..',
    '..YYy...',
    '..YYy...',
    '...Yy...',
    '...y....',
  ],
};
const BANGS: Part = {
  left: 16,
  top: 13,
  rows: [
    'YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY',
    'YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY',
    'YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY',
    'YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY',
    'YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY',
    'YYYYYYYYYYyYYYYYYYYYyYYYYYYYYYYY',
    'YYYYYyYYYYyYYYYYYYYYyYYYYYyYYYYY',
    'YYYYYyYYYYyYYYYYyYYYyYYYYYyYYYYY',
    'YYYYYyYYYYyYYYYYyYYYyYYYYYyYYYYY',
    'YYYYY.YYYY.YYYYY.YYY.YYYYY.YYYYY',
    'YYYY..YYYY..YYYY.YYY..YYYY..YYYY',
    'YYYY...YYY..YYY...YY..YYY....YYY',
    'YYY.....Y....Y.....Y...Y.....YYY',
    'YYY..........................YYY',
    'YYY..........................YYY',
    'YYY..........................YYY',
    'YY............................YY',
    'YY............................YY',
    'YY............................YY',
    'Y..............................Y',
    'Y..............................Y',
  ],
};
const HAIR_SHINE = spans('L', 10, [
  [18, 42],
  [16, 30],
]);
const HAIRPIN: Part = {
  left: 42,
  top: 16,
  rows: ['.PP.PP.', 'PPPPPPP', 'PPCPPPp', '.PPPPp.', '..PPp..', '...p...'],
};

// ── 표정 ──

const EYE: Part = {
  left: 19,
  top: 27,
  rows: [
    '..ddddd.',
    '.ddddddd',
    'dddDDDdd',
    'd.dDDDDd',
    '..DDDDDd',
    '..DDDDDd',
    '..DyyyD.',
    '...yyy..',
  ],
};
/** 빛은 왼쪽 위에서 오니 두 눈 모두 왼쪽에 둔다. 그래서 눈과 따로 그린다 */
const EYE_LIGHTS = [block('C', 22, 29, 2, 2), block('C', 38, 29, 2, 2)];
const BROW: Part = { left: 20, top: 24, rows: ['..yyy.', 'yy....'] };
const SMILE: Part = { left: 28, top: 38, rows: ['O......O', '.O....O.', '..OOOO..'] };

const LAUGHING_EYE: Part = {
  left: 19,
  top: 29,
  rows: ['..dddd..', '.dd..dd.', 'dd....dd', 'd......d'],
};
const OPEN_MOUTH: Part = {
  left: 27,
  top: 37,
  rows: ['qqqqqqqqqq', 'qCCCCCCCCq', '.qqqqqqqq.', '.qqOOOOqq.', '..qOOOOq..', '...qqqq...'],
};

const LOWERED_EYE: Part = {
  left: 19,
  top: 29,
  rows: ['...dddd.', '.dddddd.', 'dd.DDDd.', '...DyyD.', '....yy..'],
};
const LOWERED_EYE_LIGHTS = [block('C', 23, 31, 1, 1), block('C', 39, 31, 1, 1)];
const WORRIED_BROW: Part = { left: 20, top: 23, rows: ['....yy', '..yy..', 'yy....'] };
const SMALL_FROWN: Part = { left: 29, top: 40, rows: ['.OOOO.', 'O....O'] };

const MOODS: Readonly<Record<SaemiMood, readonly Part[]>> = {
  calm: [...bothSides(EYE), ...EYE_LIGHTS, ...bothSides(BROW), SMILE],
  laugh: [...bothSides(LAUGHING_EYE), ...bothSides(BROW), OPEN_MOUTH],
  worried: [
    ...bothSides(LOWERED_EYE),
    ...LOWERED_EYE_LIGHTS,
    ...bothSides(WORRIED_BROW),
    SMALL_FROWN,
  ],
};

export const SAEMI_PORTRAITS: readonly SpriteSource[] = SAEMI_MOODS.map((mood) =>
  portrait(`face-saemi-${mood}`, 'I', [
    BACK_HAIR,
    INNER_HAIR,
    CARDIGAN,
    BLOUSE,
    ...bothSides(CARDIGAN_EDGE),
    NECK,
    FACE,
    BANG_SHADE,
    ...bothSides(BLUSH),
    ...MOODS[mood],
    ...bothSides(SIDE_LOCK),
    BANGS,
    HAIR_SHINE,
    HAIRPIN,
  ]),
);
