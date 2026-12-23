import { PixelCanvas } from '../canvas.ts';
import { TRANSPARENT, recolor, type SpriteSource } from '../sprite.ts';

// 주문 말풍선과 인내심 하트. 물건이 아니라 알림이라 짙은 테두리를 두르지 않는다.

const BUBBLE_HEIGHT = 38;

const TAIL = ['pCCCCCCp', '.pCCCCp.', '..pCCp..', '...pp...'];

/** 꼬리가 아래로 난 말풍선. 꼬리 첫 줄이 말풍선 아래 테두리를 열어서 둘이 이어진다 */
function drawBubble(name: string, width: number): SpriteSource {
  const rows = new PixelCanvas(width, BUBBLE_HEIGHT + TAIL.length - 1)
    .roundRect(0, 0, width, BUBBLE_HEIGHT, 'p', 2)
    .roundRect(1, 1, width - 2, BUBBLE_HEIGHT - 2, 'C', 2)
    .stamp(TAIL, width / 2 - 4, BUBBLE_HEIGHT - 1)
    .toRows();
  return { name, outline: false, rows };
}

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
  drawBubble('order-bubble', 48),
  // 단체 손님이 시킨 케이크 두 개가 들어간다
  drawBubble('order-bubble-wide', 88),
  { name: 'heart-full', outline: false, rows: FULL_HEART_ROWS },
  {
    name: 'heart-empty',
    outline: false,
    rows: recolor(FULL_HEART_ROWS, { Q: 'c', P: 'c', q: 'c' }),
  },
  ...drawHeartPieces(),
];
