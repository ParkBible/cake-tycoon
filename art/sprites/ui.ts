import { SCREEN_SIZES, type ScreenShape } from '../../src/config.ts';
import { Painter } from '../painter.ts';
import { tone } from '../ramps.ts';
import {
  mirrorRows,
  outlined,
  patchRows,
  recolor,
  type ColorSwap,
  type SpriteSource,
} from '../sprite.ts';
import { drawTiles, drawWallpaper, type WallLayout } from './shopWalls.ts';

// 메뉴와 튜토리얼에 쓰는 조각. 버튼과 대화창처럼 크기가 바뀌는 네모는 src/ui/shapes.ts가 그린다

// ── 별 ──
// 작은 별은 하트처럼 글자 옆의 표시라 테두리가 없고, 정산 화면의 큰 별은 물건처럼 테두리를 두른다

const SMALL_STAR_ROWS = [
  '......VV......',
  '......VV......',
  '.....VVVV.....',
  '....VVVVVV....',
  'VVVVVVVVVVVVVv',
  '.VVVVVVVVVVVv.',
  '..VVVVVVVVVv..',
  '...VVVVVVVv...',
  '...VVVVVVVv...',
  '..VVVVVVVVvv..',
  '..VVVv..vVvv..',
  '..Vv......vv..',
];

const BIG_STAR_ROWS = patchRows(
  mirrorRows([
    '..................',
    '.................V',
    '................VV',
    '................VV',
    '...............VVV',
    '...............VVV',
    '..............VVVV',
    '..............VVVV',
    '.............VVVVV',
    '.............VVVVV',
    '............VVVVVV',
    '.VVVVVVVVVVVVVVVVV',
    '.VVVVVVVVVVVVVVVVV',
    '..VVVVVVVVVVVVVVVV',
    '...VVVVVVVVVVVVVVV',
    '....VVVVVVVVVVVVVV',
    '.....VVVVVVVVVVVVV',
    '......VVVVVVVVVVVV',
    '.......VVVVVVVVVVV',
    '........VVVVVVVVVV',
    '........VVVVVVVVVV',
    '........VVVVVVVVVV',
    '.......VVVVVVVVVVV',
    '.......VVVVVVVVVVV',
    '.......VVVVVVVVVVV',
    '......VVVVVVVVVVVV',
    '......VVVVVVVVVVVV',
    '......VVVVVVVVV...',
    '.....VVVVVVVV.....',
    '.....VVVVVV.......',
    '......VVV.........',
    '..................',
  ]),
  [
    // 왼쪽 위 반짝이는 자리
    { x: 16, y: 5, pixels: 'C' },
    { x: 15, y: 6, pixels: 'CC' },
    { x: 15, y: 7, pixels: 'CC' },
    { x: 14, y: 8, pixels: 'CC' },
    { x: 14, y: 9, pixels: 'CC' },
    { x: 4, y: 12, pixels: 'CCCCCC' },
    // 오른쪽과 아래의 그늘
    { x: 18, y: 2, pixels: 'Vv' },
    { x: 18, y: 3, pixels: 'Vv' },
    { x: 19, y: 4, pixels: 'vv' },
    { x: 19, y: 5, pixels: 'vv' },
    { x: 20, y: 6, pixels: 'vv' },
    { x: 20, y: 7, pixels: 'vv' },
    { x: 21, y: 8, pixels: 'vv' },
    { x: 21, y: 9, pixels: 'vv' },
    { x: 22, y: 10, pixels: 'vv' },
    { x: 32, y: 12, pixels: 'vvv' },
    { x: 30, y: 13, pixels: 'vvvv' },
    { x: 28, y: 14, pixels: 'vvvvv' },
    { x: 27, y: 15, pixels: 'vvvvv' },
    { x: 26, y: 16, pixels: 'vvvvv' },
    { x: 26, y: 17, pixels: 'vvvv' },
    { x: 25, y: 18, pixels: 'vvvv' },
    { x: 25, y: 19, pixels: 'vvv' },
    { x: 25, y: 20, pixels: 'vvv' },
    { x: 25, y: 21, pixels: 'vvv' },
    { x: 26, y: 22, pixels: 'vvv' },
    { x: 26, y: 23, pixels: 'vvv' },
    { x: 26, y: 24, pixels: 'vvv' },
    { x: 26, y: 25, pixels: 'vvvv' },
    { x: 24, y: 26, pixels: 'vvvvvv' },
    { x: 21, y: 27, pixels: 'vvvvvvvvv' },
    { x: 23, y: 28, pixels: 'vvvvvvvv' },
    { x: 25, y: 29, pixels: 'vvvvvv' },
    { x: 27, y: 30, pixels: 'vvv' },
    { x: 9, y: 27, pixels: 'VVVVvv' },
    { x: 8, y: 28, pixels: 'VVVvv' },
    { x: 7, y: 29, pixels: 'VVvv' },
    { x: 6, y: 30, pixels: 'vvv' },
  ],
);

const EMPTY_STAR = { V: 'c', C: 'c', v: 'c' } as const;

// ── 동전 ──

const COIN_ROWS = [
  '...vvvvvv...',
  '..vVVVVVVv..',
  '.vVCCVVVVVv.',
  'vVCCVQVQVVVv',
  'vVCVQQQQQVVv',
  'vVVVQQQQQVVv',
  'vVVVVQQQVVVv',
  'vVVVVVQVVVVv',
  'vVVVVVVVVVVv',
  '.vVVVVVVVVv.',
  '..vVVVVVVv..',
  '...vvvvvv...',
];

// ── 소리 크기 버튼의 스피커 ──
// 버튼 글자처럼 읽혀야 해서 테두리 없이 글자색으로 그린다

const SPEAKER_ROWS = [
  '......HH......',
  '.....HHH..H...',
  '....HHHH...H..',
  'HHHHHHHH.H..H.',
  'HHHHHHHH..H.H.',
  'HHHHHHHH..H.H.',
  'HHHHHHHH..H.H.',
  'HHHHHHHH.H..H.',
  '....HHHH...H..',
  '.....HHH..H...',
  '......HH......',
];

/** 소리를 다 껐을 때 */
const SPEAKER_MUTED_ROWS = [
  '......HH......',
  '.....HHH......',
  '....HHHH......',
  'HHHHHHHH.q...q',
  'HHHHHHHH..q.q.',
  'HHHHHHHH...q..',
  'HHHHHHHH..q.q.',
  'HHHHHHHH.q...q',
  '....HHHH......',
  '.....HHH......',
  '......HH......',
];

// ── 짚는 손 ──
// 새미의 손이라 소매가 새미 가디건 색이다. 손가락 끝은 src/scenes/game/TutorialView.ts의 HAND_TIP과 맞춘다

const HAND_ROWS = [
  '......................',
  '.....SSS..............',
  '....SSSSs.............',
  '....SSSSs.............',
  '....SSSSs.............',
  '....SSSSs.............',
  '....SSSSs.............',
  '....SSSSsSSs..........',
  '....SSSSsSSSsSSs......',
  '....SSSSsSSSsSSSsSS...',
  '.SS.SSSSsSSSsSSSsSSs..',
  '.SSSSSSSSSSSsSSSsSSs..',
  '.SSSSSSSSSSSSSSSSSSs..',
  '..SSSSSSSSSSSSSSSSSs..',
  '...SSSSSSSSSSSSSSSSs..',
  '....SSSSSSSSSSSSSSs...',
  '.....SSSSSSSSSSSSss...',
  '.....sSSSSSSSSSsss....',
  '.....CCCCCCCCCCCCc....',
  '.....CCCCCCCCCCCCc....',
  '.....MMMMMMMMMMMMm....',
  '.....MMMMMMMMMMMMm....',
  '......................',
];

const HAND_COLORS = {
  S: tone('skin', 3),
  s: tone('skin', 2),
  C: tone('cream', 4),
  c: tone('cream', 2),
  M: tone('sage', 3),
  m: tone('sage', 2),
} as const satisfies ColorSwap;

// ── 메뉴 화면 뒤에 깔리는 가게 안 ──

/**
 * valanceHeight는 화면 이름과 모은 돈이 들어가는 천장 띠의 높이. src/ui/menuHeader.ts가 여기에 글자를 놓는다.
 * bottom은 벽이 끝나고 바닥이 시작하는 높이
 */
const MENU_WALLS: Readonly<Record<ScreenShape, WallLayout>> = {
  wide: { valanceHeight: 40, wainscotTop: 232, bottom: 272 },
  tall: { valanceHeight: 72, wainscotTop: 440, bottom: 480 },
};

function menuBackdrop(shape: ScreenShape): SpriteSource {
  const { width, height } = SCREEN_SIZES[shape];
  const wall = MENU_WALLS[shape];
  const p = new Painter(width, height);
  drawWallpaper(p, wall);
  drawTiles(p, wall.bottom, height);
  return p.toSprite(`menu-backdrop-${shape}`);
}

export const UI_SPRITES: readonly SpriteSource[] = [
  { name: 'star-full', outline: false, rows: SMALL_STAR_ROWS },
  { name: 'star-empty', outline: false, rows: recolor(SMALL_STAR_ROWS, EMPTY_STAR) },
  outlined('star-big-full', BIG_STAR_ROWS),
  outlined('star-big-empty', recolor(BIG_STAR_ROWS, EMPTY_STAR)),
  { name: 'coin', outline: false, rows: COIN_ROWS },
  { name: 'speaker', outline: false, rows: SPEAKER_ROWS },
  { name: 'speaker-muted', outline: false, rows: SPEAKER_MUTED_ROWS },
  outlined('hand', recolor(HAND_ROWS, HAND_COLORS)),
  menuBackdrop('wide'),
  menuBackdrop('tall'),
];
