import type { CreamId, SheetId, ToppingId } from '../../src/data/recipes.ts';
import {
  mirrorRows,
  outlined,
  patchRows,
  recolor,
  type ColorSwap,
  type SpriteSource,
} from '../sprite.ts';
import { CREAM_COLORS, SHEET_COLORS, TOPPING_COLORS } from './flavors.ts';

// 게임 안 케이크는 층별 그림을 같은 자리에 겹쳐서 만든다 (PLAN.md 6-1).
// 세 층 모두 32×19 같은 크기에 자기 줄만 칠해 두고, 시트 → 크림 → 토핑 순서로 겹친다.
// 크림이 시트 위를 덮고, 크림 아래 테두리가 시트 위에 그어져서 층이 나뉘어 보인다.

const SHEET_ROWS = [
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '...VVVVVVVVVVVVVVVVVVVVVVVVVV...',
  '...WWVVVVVVVVVVVVVVVVVVVVVVvv...',
  '...WVVVvVVVVVVVVVVVVvVVVVVVvv...',
  '...WVVVVVVVVVvVVVVVWVVVVvVVvv...',
  '...WVVVVWvVVVVVVVvVVVVVVVVVvv...',
  '...vVVVVVVVVVVvVVVVVVvVVVVvvx...',
  '....vvvvvvvvvvvvvvvvvvvvvvxx....',
  '................................',
];

const CREAM_ROWS = [
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '....EEEEEEEEEEEEEEEEEEEEEECC....',
  '...EECEEECCCCCCCCCCCCCCCCCCCc...',
  '...ECCCCCCCCCCCCCCCCCCCCCCCcc...',
  '...CcCCCCcCCCCcCCcCCCCcCCCCcc...',
  '...c..C...c....CC....c...C..c...',
  '......c..................c......',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
];

const STRAWBERRY_ROWS = [
  '................................',
  '..............FFFF..............',
  '.......FF....RRFFRr....FF.......',
  '......RRRr...RPRRRr...RRRr......',
  '......RPRr...RPRSRr...RPRr......',
  '......RRRr...RRRRRr...RRRr......',
  '.......Rr....RSRRrr....Rr.......',
  '..............rrrr..............',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
];

// 딸기와 헷갈리지 않게 동그랗고 어두운 빨강에 긴 꼭지를 달았다
const CHERRY_ROWS = [
  '................................',
  '...............ff...............',
  '.........f.....ff.....f.........',
  '........f.....qqqq.....f........',
  '.......qq....qPqqqq....qq.......',
  '......qPqq...qqqqqx...qPqq......',
  '......qqqx...qqqqxx...qqqx......',
  '.......xx.....xxxx.....xx.......',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
];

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

const layer = (name: string, rows: readonly string[], colors: ColorSwap): SpriteSource =>
  outlined(`cake-${name}`, recolor(rows, colors));

export const SHEET_LAYERS: Readonly<Record<SheetId, SpriteSource>> = {
  vanilla: layer('sheet-vanilla', SHEET_ROWS, SHEET_COLORS.vanilla),
  choco: layer('sheet-choco', SHEET_ROWS, SHEET_COLORS.choco),
  matcha: layer('sheet-matcha', SHEET_ROWS, SHEET_COLORS.matcha),
};

export const CREAM_LAYERS: Readonly<Record<CreamId, SpriteSource>> = {
  fresh: layer('cream-fresh', CREAM_ROWS, CREAM_COLORS.fresh),
  choco: layer('cream-choco', CREAM_ROWS, CREAM_COLORS.choco),
  strawberry: layer('cream-strawberry', CREAM_ROWS, CREAM_COLORS.strawberry),
};

export const TOPPING_LAYERS: Readonly<Record<ToppingId, SpriteSource>> = {
  strawberry: layer('topping-strawberry', STRAWBERRY_ROWS, TOPPING_COLORS.strawberry),
  cherry: layer('topping-cherry', CHERRY_ROWS, TOPPING_COLORS.cherry),
  blueberry: layer('topping-blueberry', BLUEBERRY_ROWS, TOPPING_COLORS.blueberry),
};

// 말풍선에서 무엇이든 좋다고 한 층. 손님이 정한 재료만 눈에 띄게 회색으로 흐릿하게 그린다. 흰색이나 베이지색은 생크림과 헷갈린다
const ANY_SHEET_ROWS = patchRows(
  mirrorRows([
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
    '...aaaaaaaaaaaaa',
    '...aAAAAAAAAAAAA',
    '...aAAAAAAAAAAAA',
    '...aAAAAAAAAAAAA',
    '...aAAAAAAAAAAAA',
    '...aAAAAAAAAAAAA',
    '....aaaaaaaaaaaa',
    '................',
  ]),
  // 흘러내린 크림에 가리지 않게 물음표를 낮게 그린다
  [
    { x: 14, y: 13, pixels: 'CCCC' },
    { x: 16, y: 14, pixels: 'CC' },
    { x: 15, y: 16, pixels: 'CC' },
  ],
);

const ANY_CREAM_ROWS = mirrorRows([
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '....aaaaaaaaaaaa',
  '...aAAAAAAAAAAAA',
  '...aAAAAAAAAAAAA',
  '...aAAAAAAAAAAAA',
  '...aaaaaaaaaaaaa',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
]);

const ANY_TOPPING_ROWS = patchRows(
  Array.from({ length: SHEET_ROWS.length }, () => '.'.repeat(32)),
  [
    { x: 14, y: 0, pixels: 'aaaa' },
    { x: 13, y: 1, pixels: 'aa..aa' },
    { x: 16, y: 2, pixels: 'aa' },
    { x: 15, y: 3, pixels: 'aa' },
    { x: 15, y: 5, pixels: 'aa' },
  ],
);

export const ANY_LAYERS: readonly SpriteSource[] = [
  { name: 'cake-sheet-any', outline: false, rows: ANY_SHEET_ROWS },
  { name: 'cake-cream-any', outline: false, rows: ANY_CREAM_ROWS },
  { name: 'cake-topping-any', outline: false, rows: ANY_TOPPING_ROWS },
];

/** 오븐에서 타 버린 시트 */
export const BURNT_SHEET = layer('sheet-burnt', SHEET_ROWS, SHEET_COLORS.burnt);
