import type { CreamId, SheetId, ToppingId } from '../../src/data/recipes.ts';
import { PixelCanvas } from '../canvas.ts';
import { mirrorRows, patchRows, recolor, type SpriteSource } from '../sprite.ts';

// 재료 버튼에 붙는 그림. 24×24

const ICON_SIZE = 24;

const SPONGE_ROWS = mirrorRows([
  '............',
  '............',
  '............',
  '............',
  '......VVVVVV',
  '...VVVVVVVVV',
  '..VVVVVVVVVV',
  '.VVVVVVVVVVV',
  '.VVVVVVVVVVV',
  '.VVVVVVVVVVV',
  '.vVVVVVVVVVV',
  '.vvvVVVVVVVV',
  '.vvvvvvVVVVV',
  '.vvvvvvvvvvv',
  '.vvVvvvvvvvv',
  '.vvvvvvVvvvv',
  '.vvvvvvvvvVv',
  '.vvvvVvvvvvv',
  '..vvvvvvvvvv',
  '....vvvvvvvv',
  '.......vvvvv',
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
    '..........CC',
    '........CCCC',
    '.......CCCCC',
    '......CCCCCC',
    '....CCCCCCCC',
    '...CCCCCCCCC',
    '..CCCCCCCCCC',
    '..cCCCCCCCCC',
    '.MMMMMMMMMMM',
    '.MMMMMMMMMMM',
    '..mmmmmmmmmm',
    '..MMMMMMMMMM',
    '..mMMMMMMMMM',
    '...mMMMMMMMM',
    '...mmMMMMMMM',
    '....mmMMMMMM',
    '.....mmmmmmm',
    '........mmmm',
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
  ],
);

const STRAWBERRY_ROWS = patchRows(
  mirrorRows([
    '............',
    '............',
    '...........f',
    '......F...FF',
    '......FFFFFF',
    '.....QFFFFfF',
    '....QQQFfQFF',
    '...QQQQQQQQf',
    '...QQQQQQQQQ',
    '...QQVQQQVQQ',
    '...QQQQQQQQQ',
    '...QQQQVQQQV',
    '...qQQQQQQQQ',
    '....QQVQQVQQ',
    '....qQQQQQQQ',
    '.....QQQVQQV',
    '.....qQQQQQQ',
    '......qQQQQQ',
    '.......qQQVQ',
    '........qQQQ',
    '.........qqq',
    '............',
    '............',
    '............',
  ]),
  [
    { x: 5, y: 7, pixels: 'PP' },
    { x: 4, y: 8, pixels: 'P' },
  ],
);

const CHERRY_BALL = [
  '..qqqq..',
  '.qqqqqq.',
  'qqPPqqqq',
  'qqPqqqqq',
  'qqqqqqqH',
  'qqqqqqqH',
  '.qqqqqH.',
  '..HHHH..',
];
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

const icon = (name: string, rows: readonly string[]): SpriteSource => ({
  name,
  outline: true,
  rows,
});

export const SHEET_ICONS: Readonly<Record<SheetId, SpriteSource>> = {
  vanilla: icon('icon-sheet-vanilla', SPONGE_ROWS),
  choco: icon('icon-sheet-choco', recolor(SPONGE_ROWS, { V: 'D', v: 'd' })),
  matcha: icon('icon-sheet-matcha', recolor(SPONGE_ROWS, { V: 'F', v: 'f' })),
};

export const CREAM_ICONS: Readonly<Record<CreamId, SpriteSource>> = {
  fresh: icon('icon-cream-fresh', CREAM_BOWL_ROWS),
  choco: icon('icon-cream-choco', recolor(CREAM_BOWL_ROWS, { C: 'Y', c: 'y' })),
  strawberry: icon('icon-cream-strawberry', recolor(CREAM_BOWL_ROWS, { C: 'p', c: 'O' })),
};

export const TOPPING_ICONS: Readonly<Record<ToppingId, SpriteSource>> = {
  strawberry: icon('icon-topping-strawberry', STRAWBERRY_ROWS),
  cherry: icon(
    'icon-topping-cherry',
    new PixelCanvas(ICON_SIZE, ICON_SIZE)
      .stamp(CHERRY_STEMS, 3, 2)
      .stamp(CHERRY_BALL, 2, 11)
      .stamp(CHERRY_BALL, 13, 11)
      .toRows(),
  ),
  blueberry: icon(
    'icon-topping-blueberry',
    new PixelCanvas(ICON_SIZE, ICON_SIZE)
      .stamp(BLUEBERRY_BALL, 7, 2)
      .stamp(BLUEBERRY_BALL, 2, 12)
      .stamp(BLUEBERRY_BALL, 12, 12)
      .toRows(),
  ),
};
