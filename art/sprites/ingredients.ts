import type { CreamId, SheetId, ToppingId } from '../../src/data/recipes.ts';
import { PixelCanvas } from '../canvas.ts';
import { tone } from '../ramps.ts';
import {
  mirrorRows,
  outlined,
  patchRows,
  recolor,
  type ColorSwap,
  type SpriteSource,
} from '../sprite.ts';
import { CREAM_COLORS, SHEET_COLORS, TOPPING_COLORS } from './flavors.ts';

// 재료 버튼에 붙는 그림. 24×24

const ICON_SIZE = 24;

const SPONGE_ROWS = mirrorRows([
  '............',
  '............',
  '............',
  '............',
  '......WWWWWW',
  '...WWWVVVVVV',
  '..WWVVVVVVVV',
  '.WVVVVVVVVVV',
  '.WVVVVVVvVVV',
  '.VVVVVVVVVVV',
  '.vVVVvVVVVVV',
  '.vvvVVVVVVVV',
  '.vvvvvvVVVVV',
  '.vvvvvvvvvvv',
  '.vvVvvvvvvvv',
  '.vvvvvvVvvxv',
  '.vvvxvvvvvVv',
  '.xvvvVvvvvvv',
  '..xxvvvvxvvv',
  '....xxxvvvvv',
  '.......xxxxx',
  '............',
  '............',
  '............',
]);

// 볼에 담긴 크림. 소복하게 짜 올린 모양만 그리면 초코크림이 엉뚱한 것으로 보여서 그릇에 담았다.
// 그릇은 어느 크림과도 겹치지 않는 민트색이다
const CREAM_BOWL_ROWS = patchRows(
  mirrorRows([
    '............',
    '............',
    '............',
    '..........EE',
    '........EECC',
    '.......ECCCC',
    '......ECCCCC',
    '....EECCCCCC',
    '...ECCCCCCCC',
    '..ECCCCCCCCC',
    '..cCCCCCCCCC',
    '.BMMMMMMMMMM',
    '.MMMMMMMMMMM',
    '..gggggggggg',
    '..BMMMMMMMMM',
    '..mMMMMMMMMM',
    '...mMMMMMMMM',
    '...mmMMMMMMM',
    '....mmMMMMMM',
    '.....kmmmmmm',
    '........kkkk',
    '............',
    '............',
    '............',
  ]),
  [
    // 숟가락으로 저은 자국
    { x: 9, y: 6, pixels: 'cccc' },
    { x: 13, y: 5, pixels: 'cc' },
    { x: 6, y: 9, pixels: 'cc' },
    { x: 8, y: 10, pixels: 'cccccc' },
    { x: 14, y: 9, pixels: 'ccc' },
    { x: 17, y: 8, pixels: 'c' },
    // 그릇 오른쪽의 그늘
    { x: 20, y: 14, pixels: 'mm' },
    { x: 19, y: 15, pixels: 'mmm' },
    { x: 18, y: 16, pixels: 'mmm' },
    { x: 17, y: 17, pixels: 'mmkk' },
    { x: 16, y: 18, pixels: 'mmkk' },
  ],
);
const BOWL_COLORS = {
  B: tone('sage', 4),
  M: tone('sage', 3),
  m: tone('sage', 2),
  k: tone('sage', 1),
  g: tone('gold', 2),
} as const satisfies ColorSwap;

const STRAWBERRY_ROWS = patchRows(
  mirrorRows([
    '............',
    '............',
    '...........f',
    '......F...FF',
    '......FFFFFF',
    '.....RFFFFfF',
    '....RRRFfRFF',
    '...RRRRRRRRf',
    '...RRRRRRRRR',
    '...RRSRRRSRR',
    '...RRRRRRRRR',
    '...RRRRSRRRS',
    '...rRRRRRRRR',
    '....RRSRRSRR',
    '....rRRRRRRR',
    '.....RRRSRRS',
    '.....rRRRRRR',
    '......rRRRRR',
    '.......rRRSR',
    '........rRRR',
    '.........rrr',
    '............',
    '............',
    '............',
  ]),
  [
    { x: 5, y: 7, pixels: 'PP' },
    { x: 4, y: 8, pixels: 'P' },
    // 오른쪽의 그늘
    { x: 19, y: 8, pixels: 'rr' },
    { x: 20, y: 10, pixels: 'r' },
    { x: 19, y: 12, pixels: 'rr' },
    { x: 18, y: 14, pixels: 'rr' },
    { x: 17, y: 16, pixels: 'rr' },
    { x: 15, y: 18, pixels: 'rr' },
  ],
);

const CHERRY_BALL = [
  '..qqqq..',
  '.qqqqqq.',
  'qqPPqqqq',
  'qqPqqqqq',
  'qqqqqqqx',
  'qqqqqqqx',
  '.qqqqxx.',
  '..xxxx..',
];
/** 줄기 y, 잎 F와 f */
const CHERRY_STEMS = [
  '.........yy..FF.',
  '.........yyFFFFF',
  '........yy.yfFFf',
  '.......y.y..fff.',
  '......y...y.....',
  '.....y....y.....',
  '....y......y....',
  '....y......y....',
  '...y.......y....',
];

const BLUEBERRY_BALL = [
  '..uuuuu..',
  '.uUuuuuu.',
  'uUuunuuuu',
  'uuunnnuuu',
  'uuuunuuuu',
  'uuuuuuuun',
  'uuuuuuunn',
  '.uuuuunn.',
  '..nnnnn..',
];

const icon = (name: string, rows: readonly string[], colors: ColorSwap): SpriteSource =>
  outlined(`icon-${name}`, recolor(rows, colors));

export const SHEET_ICONS: Readonly<Record<SheetId, SpriteSource>> = {
  vanilla: icon('sheet-vanilla', SPONGE_ROWS, SHEET_COLORS.vanilla),
  choco: icon('sheet-choco', SPONGE_ROWS, SHEET_COLORS.choco),
  matcha: icon('sheet-matcha', SPONGE_ROWS, SHEET_COLORS.matcha),
};

export const CREAM_ICONS: Readonly<Record<CreamId, SpriteSource>> = {
  fresh: icon('cream-fresh', CREAM_BOWL_ROWS, { ...BOWL_COLORS, ...CREAM_COLORS.fresh }),
  choco: icon('cream-choco', CREAM_BOWL_ROWS, { ...BOWL_COLORS, ...CREAM_COLORS.choco }),
  strawberry: icon('cream-strawberry', CREAM_BOWL_ROWS, {
    ...BOWL_COLORS,
    ...CREAM_COLORS.strawberry,
  }),
};

export const TOPPING_ICONS: Readonly<Record<ToppingId, SpriteSource>> = {
  strawberry: icon('topping-strawberry', STRAWBERRY_ROWS, TOPPING_COLORS.strawberry),
  cherry: icon(
    'topping-cherry',
    new PixelCanvas(ICON_SIZE, ICON_SIZE)
      .stamp(CHERRY_STEMS, 3, 2)
      .stamp(CHERRY_BALL, 2, 11)
      .stamp(CHERRY_BALL, 13, 11)
      .toRows(),
    { ...TOPPING_COLORS.cherry, F: tone('leaf', 2), y: tone('choco', 2) },
  ),
  blueberry: icon(
    'topping-blueberry',
    new PixelCanvas(ICON_SIZE, ICON_SIZE)
      .stamp(BLUEBERRY_BALL, 7, 2)
      .stamp(BLUEBERRY_BALL, 2, 12)
      .stamp(BLUEBERRY_BALL, 12, 12)
      .toRows(),
    TOPPING_COLORS.blueberry,
  ),
};
