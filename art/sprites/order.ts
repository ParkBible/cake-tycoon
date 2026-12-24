import { PixelCanvas } from '../canvas.ts';
import { TRANSPARENT, recolor, type SpriteSource } from '../sprite.ts';

// 주문 말풍선과 인내심 하트, 말썽꾼의 표시. 물건이 아니라 알림이라 짙은 테두리를 두르지 않는다.

const BUBBLE_HEIGHT = 38;

const TAIL = ['pCCCCCCp', '.pCCCCp.', '..pCCp..', '...pp...'];

/** 꼬리가 아래로 난 말풍선. 꼬리 첫 줄이 말풍선 아래 테두리를 열어서 둘이 이어진다 */
function drawBubble(width: number): PixelCanvas {
  return new PixelCanvas(width, BUBBLE_HEIGHT + TAIL.length - 1)
    .roundRect(0, 0, width, BUBBLE_HEIGHT, 'p', 2)
    .roundRect(1, 1, width - 2, BUBBLE_HEIGHT - 2, 'C', 2)
    .stamp(TAIL, width / 2 - 4, BUBBLE_HEIGHT - 1);
}
const bubble = (name: string, width: number): SpriteSource => ({
  name,
  outline: false,
  rows: drawBubble(width).toRows(),
});

const BUBBLE_WIDTH = 48;

// ── 말썽꾼 ──

/** 무서운 손님의 말풍선에 케이크 대신 뜨는 성난 핏줄 */
const VEIN_TOP = [
  '...QQ...QQ...',
  '...QQ...QQ...',
  '..QQQ...QQQ..',
  'QQQQ.....QQQQ',
  'QQQ.......QQQ',
];
const VEIN_ROWS = [...VEIN_TOP, '.............', '.............', ...[...VEIN_TOP].reverse()];
/** 무서운 손님의 기세. 하트와 같은 자리에 같은 너비로 놓는다 */
const FLAME_ROWS = ['...Q...', '.Q.QQ..', '.QQQQQ.', 'QQVQVQQ', 'QVVVVVQ', '.QVCVQ.', '..QQQ..'];

const EXCLAMATION = [
  '.qqqq.',
  'qqqqqq',
  'qqqqqq',
  'qqqqqq',
  'qqqqqq',
  '.qqqq.',
  '.qqqq.',
  '.qqqq.',
  '..qq..',
  '..qq..',
  '......',
  '......',
  '.qqqq.',
  '.qqqq.',
  '.qqqq.',
];
/** 먹튀 손님이 몰래 나갈 때 주문 대신 뜬다. 다른 말풍선 사이에서 바로 눈에 띄게 노랗다 */
const ALERT_ROWS = drawBubble(BUBBLE_WIDTH)
  .toRows()
  .map((row) => row.replaceAll('p', 'q').replaceAll('C', 'V'));

const FULL_HEART_ROWS = ['.QQ.QQ.', 'QPQQQQQ', 'QQQQQQq', '.QQQQq.', '..QQq..', '...q...'];
/** 하트가 깨지는 금. 줄마다 왼쪽 조각에 들어가는 칸 수 */
const HEART_CRACK = [3, 3, 4, 3, 4, 4];

/** 깨진 하트 두 조각. 온전한 하트와 크기가 같아서 같은 자리에 겹쳐 놓으면 하트가 된다 */
function drawHeartPieces(): SpriteSource[] {
  const piece = (name: string, isInside: (x: number, crackX: number) => boolean) => ({
    name,
    outline: false,
    rows: FULL_HEART_ROWS.map((row, y) =>
      [...row].map((pixel, x) => (isInside(x, HEART_CRACK[y] ?? 0) ? pixel : TRANSPARENT)).join(''),
    ),
  });
  return [
    piece('heart-left-piece', (x, crackX) => x < crackX),
    piece('heart-right-piece', (x, crackX) => x >= crackX),
  ];
}

export const ORDER_SPRITES: readonly SpriteSource[] = [
  bubble('order-bubble', BUBBLE_WIDTH),
  // 단체 손님이 시킨 케이크 두 개가 들어간다
  bubble('order-bubble-wide', 88),
  {
    name: 'order-bubble-alert',
    outline: false,
    rows: new PixelCanvas(BUBBLE_WIDTH, ALERT_ROWS.length)
      .stamp(ALERT_ROWS, 0, 0)
      .stamp(EXCLAMATION, BUBBLE_WIDTH / 2 - 3, 11)
      .toRows(),
  },
  { name: 'temper-mark', outline: false, rows: VEIN_ROWS },
  { name: 'temper-full', outline: false, rows: FLAME_ROWS },
  {
    name: 'temper-empty',
    outline: false,
    rows: recolor(FLAME_ROWS, { Q: 'c', V: 'c', C: 'c' }),
  },
  { name: 'heart-full', outline: false, rows: FULL_HEART_ROWS },
  {
    name: 'heart-empty',
    outline: false,
    rows: recolor(FULL_HEART_ROWS, { Q: 'c', P: 'c', q: 'c' }),
  },
  ...drawHeartPieces(),
];
