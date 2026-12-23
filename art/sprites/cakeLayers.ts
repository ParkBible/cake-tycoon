import type { CreamId, SheetId, ToppingId } from '../../src/data/recipes.ts';
import { mirrorRows, patchRows, recolor, type SpriteSource } from '../sprite.ts';

// 게임 안 케이크는 층별 그림을 같은 자리에 겹쳐서 만든다 (PLAN.md 6-1).
// 세 층 모두 32×19 같은 크기에 자기 줄만 칠해 두고, 시트 → 크림 → 토핑 순서로 겹친다.
// 크림이 시트 위를 덮고, 크림 아래 테두리가 시트 위에 그어져서 층이 나뉘어 보인다.

const SHEET_ROWS = mirrorRows([
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '...VVVVVVVVVVVVV',
  '...vVVVVVVVVVVVV',
  '...vVVVvVVVVVVVV',
  '...vVVVVVVVVvVVV',
  '...vVVVVVvVVVVVV',
  '...vvVVVVVVVVVvV',
  '....vvvvvvvvvvvv',
  '................',
]);

const CREAM_ROWS = mirrorRows([
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '....cCCCCCCCCCCC',
  '...cCCCCCCCCCCCC',
  '...CCCCCCCCCCCCC',
  '...CcCCCCcCCCCcC',
  '...C..C...C....C',
  '......C.........',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
]);

const STRAWBERRY_ROWS = mirrorRows([
  '................',
  '..............FF',
  '.......FF....QQQ',
  '......QQQQ...QQQ',
  '......QQQq...qQQ',
  '......qQQq...qQQ',
  '.......qq....qQQ',
  '..............qq',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
]);

// 딸기와 헷갈리지 않게 동그랗고 어두운 빨강에 긴 꼭지를 달았다
const CHERRY_ROWS = patchRows(
  mirrorRows([
    '................',
    '...............f',
    '.........f.....f',
    '........f.....qq',
    '.......qq....qqq',
    '......qqqq...qqq',
    '......qqqH...Hqq',
    '.......HH.....HH',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ]),
  [
    { x: 7, y: 5, pixels: 'P' },
    { x: 14, y: 4, pixels: 'P' },
    { x: 23, y: 5, pixels: 'P' },
  ],
);

// 알이 작아서 다섯 알을 깔고 그 위에 두 알을 더 얹었다
const BLUEBERRY_ROWS = mirrorRows([
  '................',
  '................',
  '...........uu...',
  '..........uUuu..',
  '.....uu...uunu.u',
  '....uUuu.uuuu.uU',
  '....uunuuUuuu.uu',
  '.....nn..nnn...n',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
]);

const layer = (name: string, rows: readonly string[]): SpriteSource => ({
  name,
  outline: true,
  rows,
});

export const SHEET_LAYERS: Readonly<Record<SheetId, SpriteSource>> = {
  vanilla: layer('cake-sheet-vanilla', SHEET_ROWS),
  choco: layer('cake-sheet-choco', recolor(SHEET_ROWS, { V: 'D', v: 'd' })),
  matcha: layer('cake-sheet-matcha', recolor(SHEET_ROWS, { V: 'F', v: 'f' })),
};

export const CREAM_LAYERS: Readonly<Record<CreamId, SpriteSource>> = {
  fresh: layer('cake-cream-fresh', CREAM_ROWS),
  choco: layer('cake-cream-choco', recolor(CREAM_ROWS, { C: 'Y', c: 'y' })),
  strawberry: layer('cake-cream-strawberry', recolor(CREAM_ROWS, { C: 'p', c: 'O' })),
};

export const TOPPING_LAYERS: Readonly<Record<ToppingId, SpriteSource>> = {
  strawberry: layer('cake-topping-strawberry', STRAWBERRY_ROWS),
  cherry: layer('cake-topping-cherry', CHERRY_ROWS),
  blueberry: layer('cake-topping-blueberry', BLUEBERRY_ROWS),
};

/** 오븐에서 타 버린 시트. 어떤 시트였는지 알 수 없게 새까맣다 */
export const BURNT_SHEET = layer('cake-sheet-burnt', recolor(SHEET_ROWS, { V: 'H', v: 'G' }));
